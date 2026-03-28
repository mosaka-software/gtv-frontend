import { createClient, SupabaseClient } from '@supabase/supabase-js';

let _supabase: SupabaseClient;

export function initSupabase(url: string, key: string) {
    _supabase = createClient(url, key);
}

export function getSupabase(): SupabaseClient {
    if (!_supabase) throw new Error('Call initSupabase() first');
    return _supabase;
}
