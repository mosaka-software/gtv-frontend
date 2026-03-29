import { useEffect, useState } from 'react';
import { getSupabase } from '../lib/supabaseClient';

export function useAuth() {
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const supabase = getSupabase();

        supabase.auth.getSession().then(({ data }) => {
            setUserId(data.session?.user?.id ?? null);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUserId(session?.user?.id ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    return { userId };
}
