import { getSupabase } from './supabaseClient';

export type FeatureFlagKey = 'signup_nudge_enabled';

export const FEATURE_FLAG_DEFAULTS: Record<FeatureFlagKey, boolean> = {
    signup_nudge_enabled: false,
};

export async function getFeatureFlag(key: FeatureFlagKey): Promise<boolean> {
    try {
        const { data, error } = await getSupabase()
            .from('site_config')
            .select('value')
            .eq('key', key)
            .maybeSingle();
        if (error || !data) return FEATURE_FLAG_DEFAULTS[key];
        return data.value === true || data.value === 'true';
    } catch {
        return FEATURE_FLAG_DEFAULTS[key];
    }
}

export async function setFeatureFlag(key: FeatureFlagKey, value: boolean): Promise<void> {
    const { error } = await getSupabase()
        .from('site_config')
        .upsert(
            { key, value, updated_at: new Date().toISOString() },
            { onConflict: 'key' },
        );
    if (error) throw new Error(error.message);
}
