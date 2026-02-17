import { create } from 'zustand';
import { supabase } from '../lib/auth';

export interface UserUsage {
    user_id: string;
    tier: 'free' | 'pro';
    ai_generations: number;
    roleplay_turns: number;
    roleplay_scenarios: number;
    forensic_reports: number;
    prosody_generations: number;
    prosody_analysis: number;
    last_reset_date: string;
}

interface UsageStore {
    usage: UserUsage | null;
    isLoading: boolean;
    error: string | null;

    fetchUsage: () => Promise<void>;

    // Limits
    getLimit: (feature: keyof UserUsage) => number;
    isLimitReached: (feature: keyof UserUsage) => boolean;
    getRemaining: (feature: keyof UserUsage) => number;
    incrementUsage: (feature: keyof UserUsage, amount?: number) => Promise<void>;
}

// Limits Configuration
const LIMITS = {
    free: {
        ai_generations: 20,
        roleplay_turns: 30,
        roleplay_scenarios: 5,
        forensic_reports: 5,
        prosody_generations: 5,
        prosody_analysis: 5,
    },
    pro: {
        ai_generations: 200,
        roleplay_turns: 300,
        roleplay_scenarios: 50,
        forensic_reports: 50,
        prosody_generations: 50,
        prosody_analysis: 50,
    }
};

export const useUsageStore = create<UsageStore>((set, get) => ({
    usage: null,
    isLoading: false,
    error: null,

    fetchUsage: async () => {
        set({ isLoading: true, error: null });
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // RPC ensures creation if missing
            await supabase.rpc('get_or_create_usage');

            const { data, error } = await supabase
                .from('user_usage')
                .select('*')
                .eq('user_id', user.id)
                .single();

            if (error) throw error;
            set({ usage: data as UserUsage, isLoading: false });
        } catch (err: any) {
            console.error('Failed to fetch usage:', err);
            set({ error: err.message, isLoading: false });
        }
    },

    getLimit: (feature: keyof UserUsage) => {
        const { usage } = get();
        if (!usage) return 0; // Default to 0 if not loaded
        // @ts-ignore - dynamic key access
        return LIMITS[usage.tier][feature] || 0;
    },

    isLimitReached: (feature: keyof UserUsage) => {
        const { usage, getLimit } = get();
        if (!usage) return false;

        // @ts-ignore
        const current = usage[feature] as number;
        const limit = getLimit(feature);

        return current >= limit;
    },

    getRemaining: (feature: keyof UserUsage) => {
        const { usage, getLimit } = get();
        if (!usage) return 0;

        // @ts-ignore
        const current = usage[feature] as number;
        const limit = getLimit(feature);

        return Math.max(0, limit - current);
    },

    incrementUsage: async (feature: keyof UserUsage, amount: number = 1) => {
        // Optimistic update
        const { usage } = get();
        if (usage) {
            const updated = { ...usage, [feature]: (usage[feature] as number) + amount };
            set({ usage: updated });
        }

        // Call RPC
        try {
            // Updated to use check_and_increment_usage with explicit amount if store uses that, 
            // OR assuming increment_usage wrapper exists. 
            // Based on migration, the function is check_and_increment_usage. 
            // I will switch to check_and_increment_usage to be safe and explicit.
            const { error } = await supabase.rpc('check_and_increment_usage', {
                feature_name: feature,
                increment_amount: amount
            });
            if (error) throw error;
        } catch (err: any) {
            console.error("Failed to update usage", err);
            // Revert? For now just log.
        }
    }
}));
