import { create } from 'zustand';
import { supabase } from '../lib/auth';
import type { RealtimeChannel } from '@supabase/supabase-js';

export interface UserUsage {
  user_id: string;
  tier: 'free' | 'pro';
  ai_generations: number;
  roleplay_turns: number;
  roleplay_scenarios: number;
  forensic_reports: number;
  prosody_generations: number;
  prosody_analysis: number;
  blueprint_archetype: number;
  blueprint_questions: number;
  blueprint_replace: number;
  limit_ai_generations?: number | null;
  limit_roleplay_turns?: number | null;
  limit_roleplay_scenarios?: number | null;
  limit_forensic_reports?: number | null;
  limit_prosody_generations?: number | null;
  limit_prosody_analysis?: number | null;
  limit_blueprint_archetype?: number | null;
  limit_blueprint_questions?: number | null;
  limit_blueprint_replace?: number | null;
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

let usageRealtimeChannel: RealtimeChannel | null = null;
let subscribedUserId: string | null = null;

const teardownUsageRealtime = async () => {
  if (!usageRealtimeChannel) return;
  try {
    await supabase.removeChannel(usageRealtimeChannel);
  } catch (err) {
    console.warn('Failed to remove usage realtime channel', err);
  }
  usageRealtimeChannel = null;
  subscribedUserId = null;
};

const ensureUsageRealtime = async (
  userId: string,
  onUsageUpdate: (next: UserUsage | null) => void,
) => {
  if (usageRealtimeChannel && subscribedUserId === userId) return;

  await teardownUsageRealtime();

  usageRealtimeChannel = supabase
    .channel(`user-usage-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_usage',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        if (payload.eventType === 'DELETE') {
          onUsageUpdate(null);
          return;
        }
        onUsageUpdate(payload.new as UserUsage);
      },
    )
    .subscribe();

  subscribedUserId = userId;
};

// Limits Configuration
const LIMITS = {
  free: {
    ai_generations: 20,
    roleplay_turns: 30,
    roleplay_scenarios: 5,
    forensic_reports: 5,
    prosody_generations: 5,
    prosody_analysis: 5,
    blueprint_archetype: 6,
    blueprint_questions: 20,
    blueprint_replace: 4,
  },
  pro: {
    ai_generations: 200,
    roleplay_turns: 300,
    roleplay_scenarios: 50,
    forensic_reports: 50,
    prosody_generations: 50,
    prosody_analysis: 50,
    blueprint_archetype: 30,
    blueprint_questions: 100,
    blueprint_replace: 20,
  },
};

const LIMIT_FEATURE_KEYS = new Set<keyof UserUsage>([
  'ai_generations',
  'roleplay_turns',
  'roleplay_scenarios',
  'forensic_reports',
  'prosody_generations',
  'prosody_analysis',
  'blueprint_archetype',
  'blueprint_questions',
  'blueprint_replace',
]);

const getCustomLimit = (usage: UserUsage, feature: keyof UserUsage): number | null => {
  if (!LIMIT_FEATURE_KEYS.has(feature)) return null;
  const limitKey = `limit_${feature}` as keyof UserUsage;
  const value = usage[limitKey];
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  return null;
};

export const useUsageStore = create<UsageStore>((set, get) => ({
  usage: null,
  isLoading: false,
  error: null,

  fetchUsage: async () => {
    set({ isLoading: true, error: null });
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        await teardownUsageRealtime();
        set({ usage: null, isLoading: false });
        return;
      }

      // RPC ensures creation if missing
      await supabase.rpc('get_or_create_usage');

      const { data, error } = await supabase
        .from('user_usage')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      set({ usage: data as UserUsage, isLoading: false });

      await ensureUsageRealtime(user.id, (next) => {
        set({ usage: next });
      });
    } catch (err: any) {
      console.error('Failed to fetch usage:', err);
      set({ error: err.message, isLoading: false });
    }
  },

  getLimit: (feature: keyof UserUsage) => {
    const { usage } = get();
    if (!usage) return 0; // Default to 0 if not loaded

    const custom = getCustomLimit(usage, feature);
    if (custom !== null) return custom;

    return (LIMITS[usage.tier] as Record<string, number>)[feature as string] || 0;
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
        increment_amount: amount,
      });
      if (error) throw error;
    } catch (err: any) {
      console.error('Failed to update usage', err);
      // Revert? For now just log.
    }
  },
}));
