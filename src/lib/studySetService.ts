
import { supabase } from "./auth";
import type { StudySet } from "../types/schema";

export const studySetService = {
    getUserSets: async (): Promise<StudySet[]> => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return [];

        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/study-sets`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
            });
            if (!response.ok) throw new Error("Failed to fetch sets");
            return await response.json();
        } catch (e) {
            console.error(e);
            return [];
        }
    },

    createSet: async (set: Partial<StudySet>): Promise<StudySet> => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error("Unauthorized");

        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/study-sets`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`
            },
            body: JSON.stringify(set)
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error || "Failed to create set");
        }
        return await response.json();
    }
};
