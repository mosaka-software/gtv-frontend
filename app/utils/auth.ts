import { supabase } from '@/lib/supabaseClient';

export async function checkAuthStatus(): Promise<boolean> {
    const { data } = await supabase.auth.getSession();
    return !!data.session;
}
