import { initSupabase, getSupabase } from '@guillotine/shared';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY!;

// Initialize the shared supabase instance (used by config.ts for auth headers)
initSupabase(SUPABASE_URL, SUPABASE_KEY);

// Re-export the same shared instance so auth state and API calls share one client
export const supabase = getSupabase();
