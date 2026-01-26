
import { auth } from "./auth";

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
        const session = await auth.getSession();
        if (!session) return null;

        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/user-profile`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // Pass session token if needed, usually browser cookie handles it for same-domain or auth header
                    // 'Authorization': \`Bearer \${session.token}\` 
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
        const session = await auth.getSession();
        if (!session) throw new Error("Unauthorized");

        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/user-profile`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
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
