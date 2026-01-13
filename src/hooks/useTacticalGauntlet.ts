import { useState, useCallback } from 'react';
import {
    type GauntletPhaseType,
    type GauntletState,
    GAUNTLET_PHASES,
    type GauntletTurn,
    type StrategicOption
} from '../types/tactical_gauntlet';
import { SYSTEM_PROMPT_TACTICAL_GAUNTLET } from '../lib/prompts';

// Initial State Definition
const INITIAL_STATE: GauntletState = {
    active: false,
    currentPhase: 'HOOK',
    turns: {
        HOOK: null,
        ASK: null,
        RESISTANCE: null,
        PRESSURE: null,
        CLOSE: null
    },
    history: [],
    score: {
        pragmatic: 50, // Start neutral
        efficiency: 0
    },
    loading: false,
    error: null
};

export const useTacticalGauntlet = (scenarioContext: any, targetLanguage: string) => {
    const [state, setState] = useState<GauntletState>(INITIAL_STATE);

    const generatePhase = useCallback(async (
        phase: GauntletPhaseType,
        history: GauntletTurn[] = [],
        lastChoice?: StrategicOption
    ) => {
        setState(prev => ({ ...prev, loading: true, error: null }));

        // Dynamic Key Retrieval
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('gemini_api_key') || '';

        if (!apiKey) {
            console.error("API Key missing. Checked VITE_GEMINI_API_KEY and localStorage 'gemini_api_key'.");
            setState(prev => ({ ...prev, loading: false, error: "Missing API Key. Please add it in Settings." }));
            return;
        }

        try {
            const prompt = `
                CURRENT TASK:
                Target Language: ${targetLanguage}
                Current Phase: ${phase}
                
                SCENARIO CONTEXT:
                ${JSON.stringify(scenarioContext, null, 2)}

                CONVERSATION HISTORY:
                ${history.map(h => `[Phase: ${h.phase}] AI: "${h.ai_dialogue}" | User Choice: "${h.selected_option_id}"`).join('\n')}

                PREVIOUS USER CHOICE (Trigger for this phase):
                ${lastChoice ? JSON.stringify(lastChoice) : "None (Start of interaction)"}
            `;

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }],
                    systemInstruction: {
                        parts: [{ text: SYSTEM_PROMPT_TACTICAL_GAUNTLET }]
                    },
                    generationConfig: {
                        responseMimeType: "application/json"
                    }
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error?.message || "Gemini API Error");
            }

            const data = await response.json();
            const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!responseText) throw new Error("No content generated");

            // Clean JSON
            const jsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedData = JSON.parse(jsonStr);

            const newTurn: GauntletTurn = {
                phase,
                ai_dialogue: parsedData.ai_dialogue,
                ai_internal_thought: parsedData.ai_internal_thought,
                options: parsedData.options.map((opt: any) => ({
                    ...opt,
                    // Ensure robust ID
                    id: opt.id || `${phase}_OPT_${Math.random().toString(36).substr(2, 9)}`
                }))
            };

            setState(prev => ({
                ...prev,
                loading: false,
                currentPhase: phase,
                turns: {
                    ...prev.turns,
                    [phase]: newTurn
                },
                // If it's a replay/fork, we might need to truncate history, but for now we append
                // Logic for history management happens in specific handlers
            }));

        } catch (err: any) {
            console.error("Gauntlet Generation Error:", err);
            setState(prev => ({ ...prev, loading: false, error: "Failed to generate phase. The Director is silent." }));
        }
    }, [scenarioContext, targetLanguage]);

    const startGauntlet = useCallback(() => {
        setState({ ...INITIAL_STATE, active: true });
        generatePhase('HOOK');
    }, [generatePhase]);

    const handleOptionSelect = useCallback(async (option: StrategicOption) => {
        // 1. Update current turn with selection
        const currentPhase = state.currentPhase;

        // Update Score
        const pragDelta = option.score_impact?.pragmatic || 0;
        const effDelta = option.score_impact?.efficiency || 0;

        // Determine Next Phase
        const phases = Object.keys(GAUNTLET_PHASES) as GauntletPhaseType[];
        const currentIndex = phases.indexOf(currentPhase);
        const nextPhase = phases[currentIndex + 1];

        setState(prev => {
            const currentTurn = prev.turns[currentPhase];
            if (!currentTurn) return prev; // Should not happen

            const updatedTurn = { ...currentTurn, selected_option_id: option.id, outcome_narrative: option.consequence };

            const newHistory = [
                ...prev.history.filter(h => h.phase !== currentPhase), // Replace if existing (scrubber logic)
                updatedTurn
            ];

            return {
                ...prev,
                turns: { ...prev.turns, [currentPhase]: updatedTurn },
                history: newHistory,
                score: {
                    pragmatic: Math.min(100, Math.max(0, prev.score.pragmatic + pragDelta)),
                    efficiency: prev.score.efficiency + effDelta
                }
            };
        });

        // 2. Generate Next Phase content (if not finished)
        if (nextPhase) {
            // Wait a beat for UI feedback? Or simple loading state.
            await generatePhase(nextPhase, state.history, option);
        } else {
            // End of Gauntlet
            // We could trigger a summary report here
        }

    }, [state.currentPhase, state.history, generatePhase]);

    const scrubToPhase = useCallback((phase: GauntletPhaseType) => {
        // "Time Travel" - Reset state back to this phase being active, ready to choose (or re-choose)
        // If we scrub back, we clear future turns? Or just view them?
        // "Tactical Scrubber" implies re-playing.

        setState(prev => {
            // Find index
            // Any phases AFTER this one are essentially "invalidated" if we make a new choice.
            // But for now, just set the view. 
            // If user makes a NEW choice, `handleOptionSelect` will overwrite.

            return {
                ...prev,
                currentPhase: phase
            };
        });
    }, []);

    return {
        state,
        startGauntlet,
        handleOptionSelect,
        scrubToPhase
    };
};
