// Hook for generating scenarios via AI based on mode selection

import { useState, useCallback } from 'react';
import {
    type SocialSimArchetypeId
} from '../lib/prompts';
import type { StandardScenario, StressScenario, SocialSimScenario } from '../lib/presetScenarios';
import { aiService } from '../lib/aiService';

export type RoleplayMode = 'standard' | 'stress' | 'social_sim';

export interface GenerateScenarioParams {
    mode: RoleplayMode;
    targetLanguage: string;
    nativeLanguage: string;
    theme?: string;
    intensity: number;
    archetype?: SocialSimArchetypeId; // Only for social_sim
    difficulty?: 'Beginner' | 'Intermediate' | 'Advanced'; // Only for standard
    socialContext?: string; // Only for social_sim
    stakes?: 'Low' | 'Medium' | 'High' | 'Extreme';
}

export interface GenerateScenarioResult {
    scenario: StandardScenario | StressScenario | SocialSimScenario | null;
    loading: boolean;
    error: string | null;
}

export const useScenarioGenerator = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedScenario, setGeneratedScenario] = useState<StandardScenario | StressScenario | SocialSimScenario | null>(null);

    const generateScenario = useCallback(async (params: GenerateScenarioParams) => {
        setLoading(true);
        setError(null);
        setGeneratedScenario(null);

        const { mode, targetLanguage, nativeLanguage, theme, intensity, archetype, difficulty, socialContext, stakes } = params;



        try {
            // Call Edge Function via AI Service
            // This is secure and doesn't expose keys on the client
            const data = await aiService.generateScenario({
                mode,
                targetLanguage,
                nativeLanguage,
                theme,
                intensity,
                archetype,
                difficulty,
                socialContext,
                stakes
            });

            const parsedScenario = data;
            parsedScenario.id = `gen_${mode}_${Date.now()}`;

            setGeneratedScenario(parsedScenario);
            setLoading(false);
            return parsedScenario;

        } catch (err: any) {
            console.error('Scenario generation error:', err);
            setError(err.message || 'Failed to generate scenario');
            setLoading(false);
            return null;
        }
    }, [aiService]);

    const clearScenario = useCallback(() => {
        setGeneratedScenario(null);
        setError(null);
    }, []);

    return {
        generateScenario,
        generatedScenario,
        loading,
        error,
        clearScenario
    };
};

export default useScenarioGenerator;
