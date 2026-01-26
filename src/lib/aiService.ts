
import { auth } from "./auth";

interface ScenarioParams {
    scenario?: string;
    topic?: string;
    targetLanguage: string;
    nativeLanguage?: string; // Added
    userLevel?: string;
    mode?: string; // Added
    intensity?: number; // Added
    theme?: string; // Added
    socialContext?: string; // Added
    archetype?: string; // Added
    difficulty?: string; // Added
}

export const aiService = {
    generateScenario: async (params: ScenarioParams) => {
        const session = await auth.getSession();
        if (!session) throw new Error("Unauthorized");

        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-ai`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.token}` // Or rely on cookie if using that pattern, but usually Edge Functions need Bearer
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
