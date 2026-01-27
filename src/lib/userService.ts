
import { supabase } from "./auth";

interface UserProfile {
    id?: string;
    nativeLanguage?: string;
    targetLanguage?: string;
    birthDate?: string;
    motivation?: string;
    timeCommitment?: string;
    level?: string;
    preferences?: any;
    onboardingCompleted?: boolean;
}

export const userService = {
    getProfile: async (): Promise<UserProfile | null> => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return null;

        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    // No profile exists yet
                    return null;
                }
                throw error;
            }

            return {
                id: data.id,
                nativeLanguage: data.native_language,
                targetLanguage: data.target_language,
                birthDate: data.birth_date,
                motivation: data.motivation,
                timeCommitment: data.time_commitment,
                level: data.level,
                preferences: data.preferences,
                onboardingCompleted: data.onboarding_completed
            };
        } catch (e) {
            console.error(e);
            return null;
        }
    },

    updateProfile: async (data: UserProfile) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error("Unauthorized");

        const { data: result, error } = await supabase
            .from('profiles')
            .upsert({
                id: session.user.id,
                native_language: data.nativeLanguage,
                target_language: data.targetLanguage,
                birth_date: data.birthDate,
                motivation: data.motivation,
                time_commitment: data.timeCommitment,
                level: data.level || 'beginner',
                preferences: data.preferences || {},
                onboarding_completed: data.onboardingCompleted ?? false,
                updated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw error;
        return result;
    },

    checkOnboardingStatus: async (): Promise<{ completed: boolean; emailVerified: boolean }> => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return { completed: false, emailVerified: false };

        const emailVerified = session.user.email_confirmed_at != null;

        const { data, error } = await supabase
            .from('profiles')
            .select('onboarding_completed')
            .eq('id', session.user.id)
            .single();

        if (error || !data) return { completed: false, emailVerified };
        return { completed: data.onboarding_completed ?? false, emailVerified };
    },

    completeOnboarding: async (): Promise<void> => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error("Unauthorized");

        const { error } = await supabase
            .from('profiles')
            .update({ onboarding_completed: true, updated_at: new Date().toISOString() })
            .eq('id', session.user.id);

        if (error) throw error;
    }
};
