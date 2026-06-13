'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { initSupabase, getSupabase, analyticsService, profileService } from '@guillotine/shared';

// Initialize once — shared across AuthProvider and apiClient (no duplicate instances)
initSupabase(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_KEY!
);

const supabase = getSupabase();

interface AuthContextType {
    userId: string | null;
    isLoading: boolean;
    signIn: (email: string, password: string) => Promise<{ error?: string }>;
    signUp: (email: string, password: string) => Promise<{ error?: string }>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    userId: null,
    isLoading: true,
    signIn: async () => ({}),
    signUp: async () => ({}),
    signOut: async () => {},
});

export function useAuthContext() {
    return useContext(AuthContext);
}

// Derives a default username from the email local-part plus a short slice of the
// user's uuid. The uuid suffix is deterministic per user, so collisions are
// effectively impossible across the user base. Format: `<sanitized>_<6hex>`.
function generateDefaultUsername(email: string, userId: string): string {
    const localPart = (email.split('@')[0] || '').toLowerCase();
    const base = localPart.replace(/[^a-z0-9_]/g, '');
    const safe = base.length >= 2 ? base.slice(0, 20) : 'user';
    const suffix = userId.replace(/-/g, '').slice(0, 6).toLowerCase();
    return `${safe}_${suffix}`;
}

// localStorage flag key — the profile page reads this to surface a "you're using
// an auto-generated handle, pick a real one" prompt. Cleared once the user
// updates the username themselves.
export const usernameIsDefaultKey = (userId: string) => `gtv_username_is_default_${userId}`;

type EnsureProfileUser = { id: string; email: string | null | undefined };

// Coalesces concurrent ensureProfile calls per user. Supabase fires SIGNED_IN
// at the same time signUp resolves, so without this we'd run the create/update
// sequence twice in parallel — wasteful at best, and the second create can
// race-conflict at the backend.
const inFlightEnsureProfile = new Map<string, Promise<void>>();

// Ensures the backend has a profile row for the current user, with a non-null
// username (required by /profiles/by-owner/{id}). Safe to call repeatedly —
// get() returns null only when the row is missing, and we only seed a username
// when one isn't already set.
//
// The user is passed in (not read from supabase.auth.getUser inside) because
// this is called from inside the onAuthStateChange callback, where re-entering
// the supabase.auth API can deadlock the internal lock.
//
// queryClient is used to invalidate cached profile reads once the row is
// guaranteed to exist — without this, pages that already mounted and cached a
// `null` profile would keep showing stale data until staleTime elapses.
async function ensureProfile(user: EnsureProfileUser, queryClient?: QueryClient): Promise<void> {
    const existing = inFlightEnsureProfile.get(user.id);
    if (existing) return existing;

    const work = (async () => {
        try {
            const profile = await profileService.get();
            if (!profile) {
                await profileService.create();
            }

            const needsUsername = !profile?.username && !!user.email;
            if (needsUsername) {
                const username = generateDefaultUsername(user.email!, user.id);
                await profileService.update({ username });
                try {
                    localStorage.setItem(usernameIsDefaultKey(user.id), '1');
                } catch {
                    // localStorage unavailable (e.g. private mode) — the username is
                    // still set on the backend; we just lose the "is default" hint.
                }
            }

            // Refresh any cached profile reads so pages already mounted see the
            // freshly-seeded data. Covers ['profile'] (own profile) and the public
            // by-owner query keyed on the user's id (used by series pages they own).
            if (queryClient) {
                queryClient.invalidateQueries({ queryKey: ['profile'] });
                queryClient.invalidateQueries({ queryKey: ['creator-profile', user.id] });
            }
        } catch (err) {
            // Non-fatal: next SIGNED_IN event will retry. Don't throw into the
            // auth state listener — that can break subsequent callbacks. Do log
            // to analytics so prod failures are visible.
            analyticsService.trackError(
                'ensure_profile_failed',
                err instanceof Error ? err.message : String(err),
                { endpoint: 'profileService.create/update' },
            );
        } finally {
            inFlightEnsureProfile.delete(user.id);
        }
    })();

    inFlightEnsureProfile.set(user.id, work);
    return work;
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [userId, setUserId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const queryClient = useQueryClient();

    useEffect(() => {
        supabase.auth.getSession().then(({ data, error }) => {
            if (error) supabase.auth.signOut();
            setUserId(data.session?.user?.id ?? null);
            setIsLoading(false);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            setUserId(session?.user?.id ?? null);
            // SIGNED_IN fires after sign-up confirmation and after a fresh sign-in.
            // Ensure a profile row exists so downstream queries (e.g. /profiles/by-owner/{id})
            // don't 404. Deferred via setTimeout to break supabase's internal lock —
            // calling supabase.* synchronously inside this callback can deadlock.
            if (event === 'SIGNED_IN' && session?.user) {
                const { id, email } = session.user;
                setTimeout(() => {
                    ensureProfile({ id, email }, queryClient);
                }, 0);
            }
        });

        return () => subscription.unsubscribe();
    }, [queryClient]);

    const signIn = async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (!error) {
            analyticsService.track('user_login', {}, data.user?.id);
        } else {
            analyticsService.trackError('signin_failed', error.message, {
                endpoint: 'supabase.auth.signInWithPassword',
            });
        }
        return error ? { error: error.message } : {};
    };

    const signUp = async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (!error) {
            // user_signup is the legacy event name used by existing reporting;
            // signup_completed matches the new funnel name. Fire both so we
            // don't lose historical continuity OR break new dashboards.
            analyticsService.track('user_signup', {}, data.user?.id);
            analyticsService.track('signup_completed', {}, data.user?.id);

            // If sign-up returned a session (i.e. email confirmation is disabled),
            // seed the profile + default username BEFORE returning. The sign-up
            // page navigates immediately on resolution, so awaiting here is what
            // prevents the next page from racing the profile-row creation. If no
            // session was returned, the SIGNED_IN listener handles it after the
            // user confirms their email.
            if (data.session && data.user) {
                await ensureProfile(
                    { id: data.user.id, email: data.user.email },
                    queryClient,
                );
            }
        } else {
            analyticsService.trackError('signup_failed', error.message, {
                endpoint: 'supabase.auth.signUp',
            });
        }
        return error ? { error: error.message } : {};
    };

    const signOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            // Token already expired/invalid on the server — clear local session anyway
            await supabase.auth.signOut({ scope: 'local' });
        }
    };

    return (
        <AuthContext.Provider value={{ userId, isLoading, signIn, signUp, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}
