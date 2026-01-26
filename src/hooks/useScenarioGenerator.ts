// Hook for generating scenarios via AI based on mode selection

import { useState, useCallback } from 'react';
import {
    SYSTEM_PROMPT_GENERATE_STANDARD_SCENARIO,
    SYSTEM_PROMPT_GENERATE_STRESS_SCENARIO,
    SYSTEM_PROMPT_GENERATE_SOCIAL_SIM_SCENARIO,
    type SocialSimArchetypeId
} from '../lib/prompts';
import { logAIGeneration } from '../lib/analyticsStorage';
import { calculateCost } from '../lib/pricingUtils';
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

        const { mode, targetLanguage, nativeLanguage, theme, intensity, archetype, difficulty, socialContext } = params;

        // Select the appropriate system prompt based on mode
        let systemPrompt: string;
        switch (mode) {
            case 'standard':
                systemPrompt = SYSTEM_PROMPT_GENERATE_STANDARD_SCENARIO;
                break;
            case 'stress':
                systemPrompt = SYSTEM_PROMPT_GENERATE_STRESS_SCENARIO;
                break;
            case 'social_sim':
                systemPrompt = SYSTEM_PROMPT_GENERATE_SOCIAL_SIM_SCENARIO;
                break;
            default:
                setError('Invalid mode selected');
                setLoading(false);
                return null;
        }

        // Build the user prompt with input parameters
        let userPrompt = `
Generate a roleplay scenario with the following parameters:

Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
Intensity: ${intensity}/10
${theme ? `Theme/Topic: ${theme}` : ''}
`;

        if (mode === 'standard') {
            userPrompt += `\nDifficulty: ${difficulty || 'Intermediate'}`;
        }

        if (mode === 'social_sim') {
            userPrompt += `\nArchetype: ${archetype || 'diplomat'}`;
            userPrompt += `\nSocial Context: ${socialContext || 'workplace'}`;
        }

        try {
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
                    socialContext
                });

                // The edge function should return { scenario: ... } or just the JSON
                // Assuming aiService.generateScenario returns the parsed JSON response from the edge function
                // which in turn returns the generation result.

                // Note: The edge function should handle the prompting logic server-side for max security,
                // OR we pass the prompt here. For now, let's assume we pass params and the EF constructs prompts.
                // But looking at aiService.ts, it expects 'type: scenario' and params. 
                // So we need to ensure the Edge Function 'generate-ai' handles 'type: scenario'.

                // If the Edge function returns the raw AI response text/json:
                const parsedScenario = data; // Assuming it comes back parsed

                // Add a unique ID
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
        }, []);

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
