import { getSupabase } from '../lib/supabaseClient';

export async function checkAuthStatus(): Promise<boolean> {
    const supabase = getSupabase();
    const { data } = await supabase.auth.getSession();
    return !!data.session;
}
