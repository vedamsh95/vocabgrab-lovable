
import { supabase } from "./auth";
import { repairJson } from "./jsonRepair";

interface BaseGenerationParams {
    targetLanguage: string;
    nativeLanguage?: string;
    difficulty?: string;
    topic?: string;
    theme?: string;
}

interface ScenarioParams extends BaseGenerationParams {
    mode?: 'standard' | 'stress' | 'social_sim';
    intensity?: number;
    socialContext?: string;
    archetype?: string;
    stakes?: string; // "Low" | "Medium" | "High" | "Extreme"
}

interface ContentParams extends BaseGenerationParams {
    imageData?: string; // Base64 encoded image for multimodal
}

interface InfographicParams extends BaseGenerationParams {
    items: { term: string; definition: string }[];
    title: string;
}

interface TacticalParams extends BaseGenerationParams {
    phase: string; // 'HOOK' | 'ASK' | 'RESISTANCE' | 'PRESSURE' | 'CLOSE'
    scenarioContext: any;
    history: any[];
    lastChoice?: any;
}

type ContentType = 'vocab' | 'reading' | 'cheat_codes' | 'blueprints' | 'scenario' | 'prosody_phrase' | 'prosody_tts' | 'prosody_analysis' | 'infographic' | 'tactical_gauntlet' | 'roleplay_chat' | 'roleplay_analysis' | 'roleplay_forensics';

interface RoleplayParams extends BaseGenerationParams {
    mode: 'standard' | 'stress' | 'social_sim';
    history: any[];
    userMessage: string;
    scenario: any;
    registerLevel?: number;
    stressContext?: any;
    userPersona?: any;
    socialDifficulty?: string;
    interruptMode?: boolean;
}

interface RoleplayAnalysisParams extends BaseGenerationParams {
    history: any[];
    missionContext: any;
}

interface RoleplayForensicsParams extends BaseGenerationParams {
    history: any[];
    missionContext: any;
    userPersona: any;
}

async function callGenerateAI<T extends BaseGenerationParams>(type: ContentType, params: T) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error("Unauthorized");

    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-ai`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
            type,
            ...params
        })
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "AI generation failed");
    }
    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch (e) {
        console.warn("AI Service JSON Parse failed, attempting repair...", e);
        try {
            const repaired = repairJson(text);
            return JSON.parse(repaired);
        } catch (repairErr) {
            throw new Error(`JSON Syntax Error in AI Response: ${(e as Error).message}`);
        }
    }
}

export const aiService = {
    /**
     * Generate a roleplay scenario (standard, stress, or social_sim)
     */
    generateScenario: async (params: ScenarioParams) => {
        return callGenerateAI('scenario', params);
    },

    /**
     * Generate vocabulary content with flashcards and exercises
     */
    generateVocab: async (params: ContentParams) => {
        return callGenerateAI('vocab', params);
    },

    /**
     * Generate a reading passage with grammar analysis
     */
    generateReading: async (params: ContentParams) => {
        return callGenerateAI('reading', params);
    },

    /**
     * Generate "Cheat Codes" - grammar hacks and contrastive analysis
     */
    generateCheatCodes: async (params: ContentParams) => {
        return callGenerateAI('cheat_codes', params);
    },

    /**
     * Generate "Blueprints" - immersive scenario-based lessons
     */
    generateBlueprints: async (params: ContentParams) => {
        return callGenerateAI('blueprints', params);
    },

    /**
     * Generate a Prosody Practice Phrase
     */
    generateProsodyPhrase: async (params: BaseGenerationParams) => {
        return callGenerateAI('prosody_phrase', params);
    },

    /**
     * Generate TTS Audio (Returns { audioContent: base64 })
     */
    generateProsodyTTS: async (params: BaseGenerationParams & { text: string, pace?: string }) => {
        return callGenerateAI('prosody_tts', params);
    },

    /**
     * Analyze Pronunciation (Takes Audio Blob Base64)
     */
    analyzePronunciation: async (params: BaseGenerationParams & { text: string, audioData: string }) => {
        return callGenerateAI('prosody_analysis', params);
    },

    /**
     * Generate Infographic Content
     */
    generateInfographic: async (params: InfographicParams) => {
        return callGenerateAI('infographic', params);
    },

    /**
     * Generate Tactical Gauntlet Phase
     */
    generateTacticalGauntlet: async (params: TacticalParams) => {
        return callGenerateAI('tactical_gauntlet', params);
    },

    /**
     * Roleplay Chat (Backend)
     */
    roleplayChat: async (params: RoleplayParams) => {
        return callGenerateAI('roleplay_chat', params);
    },

    /**
     * Roleplay Analysis (Backend)
     */
    analyzeRoleplay: async (params: RoleplayAnalysisParams) => {
        return callGenerateAI('roleplay_analysis', params);
    },

    /**
     * Roleplay Forensics (Backend)
     */
    generateForensics: async (params: RoleplayForensicsParams) => {
        return callGenerateAI('roleplay_forensics', params);
    }
};
