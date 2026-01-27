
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
}

export const userService = {
    getProfile: async (): Promise<UserProfile | null> => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return null;

        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/user-profile`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
            });
            if (!response.ok) throw new Error("Failed to fetch profile");
            return await response.json();
        } catch (e) {
            console.error(e);
            return null;
        }
    },

    updateProfile: async (data: UserProfile) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error("Unauthorized");

        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/user-profile`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error || "Failed to update profile");
        }
        return await response.json();
    }
};
