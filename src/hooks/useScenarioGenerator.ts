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
            // Get API key
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('gemini_api_key') || '';

            if (!apiKey) {
                throw new Error('Missing API Key. Please add it in Settings.');
            }

            const modelToUse = 'models/gemini-2.5-flash';

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${modelToUse}:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: userPrompt }] }],
                    systemInstruction: { parts: [{ text: systemPrompt }] },
                    generationConfig: { responseMimeType: "application/json" }
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error?.message || 'Failed to generate scenario');
            }

            const data = await response.json();
            const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

            if (!textResponse) {
                throw new Error('Empty response from AI');
            }

            // Parse the generated scenario
            const parsedScenario = JSON.parse(textResponse);

            // Add a unique ID
            parsedScenario.id = `gen_${mode}_${Date.now()}`;

            // Log analytics
            const usageMetadata = data.usageMetadata;
            if (usageMetadata) {
                const promptTokens = usageMetadata.promptTokenCount || 0;
                const candidatesTokens = usageMetadata.candidatesTokenCount || 0;
                const totalTokens = usageMetadata.totalTokenCount || 0;
                const cost = calculateCost(modelToUse, promptTokens, candidatesTokens);

                logAIGeneration({
                    module: 'roleplay_arena',
                    action: `generate_${mode}_scenario`,
                    model: modelToUse,
                    promptTokens,
                    candidatesTokens,
                    totalTokens,
                    estimatedCostUSD: cost
                });
            }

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
