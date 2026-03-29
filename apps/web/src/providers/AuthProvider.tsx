'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { initSupabase, getSupabase } from '@guillotine/shared';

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
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_KEY;

        if (!supabaseUrl || !supabaseKey) {
            console.warn('Supabase env vars not set');
            setIsLoading(false);
            return;
        }

        initSupabase(supabaseUrl, supabaseKey);
        const supabase = getSupabase();

        supabase.auth.getSession().then(({ data }) => {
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
        const supabase = getSupabase();
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return error ? { error: error.message } : {};
    };

    const signUp = async (email: string, password: string) => {
        const supabase = getSupabase();
        const { error } = await supabase.auth.signUp({ email, password });
        return error ? { error: error.message } : {};
    };

    const signOut = async () => {
        const supabase = getSupabase();
        await supabase.auth.signOut();
    };

    return (
        <AuthContext.Provider value={{ userId, isLoading, signIn, signUp, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}
