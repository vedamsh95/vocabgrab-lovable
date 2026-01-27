
import { supabase } from "./auth";

interface ScenarioParams {
    scenario?: string;
    topic?: string;
    targetLanguage: string;
    nativeLanguage?: string;
    userLevel?: string;
    mode?: string;
    intensity?: number;
    theme?: string;
    socialContext?: string;
    archetype?: string;
    difficulty?: string;
}

export const aiService = {
    generateScenario: async (params: ScenarioParams) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) throw new Error("Unauthorized");

        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-ai`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`
            },
            body: JSON.stringify({
                type: 'scenario',
                ...params
            })
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error || "AI generation failed");
        }
        return await response.json();
    }
};
