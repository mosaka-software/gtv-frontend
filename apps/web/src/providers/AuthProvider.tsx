'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { initSupabase, getSupabase, analyticsService } from '@guillotine/shared';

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

export function AuthProvider({ children }: { children: ReactNode }) {
    const [userId, setUserId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data, error }) => {
            if (error) supabase.auth.signOut();
            setUserId(data.session?.user?.id ?? null);
            setIsLoading(false);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUserId(session?.user?.id ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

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
