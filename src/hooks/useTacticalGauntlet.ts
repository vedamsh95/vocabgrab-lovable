import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { GAUNTLET_PHASES } from '../types/tactical_gauntlet';
import type {
  GauntletPhaseType,
  GauntletState,
  GauntletTurn,
  StrategicOption,
} from '../types/tactical_gauntlet';
import type { RoleplayMission, TacticalGauntletData } from '../types/schema';
import { SYSTEM_PROMPT_TACTICAL_GAUNTLET } from '../lib/prompts';
import { aiService } from '../lib/aiService';

// Initial State Definition
const INITIAL_STATE: GauntletState = {
  active: false,
  currentPhase: 'HOOK',
  history: [],
  score: {
    pragmatic: 0,
    efficiency: 0,
  },
  turns: {
    HOOK: null,
    ASK: null,
    RESISTANCE: null,
    PRESSURE: null,
    CLOSE: null,
  },
  loading: false,
  error: null,
  turnComplete: false,
};

export const useTacticalGauntlet = (
  scenarioContext: RoleplayMission,
  targetLanguage: string,
  nativeLanguage: string = 'English',
  offlineData?: TacticalGauntletData,
) => {
  const [state, setState] = useState<GauntletState>(INITIAL_STATE);

  const phasesList: GauntletPhaseType[] = ['HOOK', 'ASK', 'RESISTANCE', 'PRESSURE', 'CLOSE'];

  const loadPhaseFromData = useCallback(
    (phase: GauntletPhaseType): void => {
      let phaseData: any = null;

      // Ensure we have offline data
      if (!offlineData) {
        console.warn('No offline data provided.');
        return;
      }

      // V1: Array of phases
      if (offlineData.phases && Array.isArray(offlineData.phases)) {
        const phaseIndex: number = phasesList.indexOf(phase);
        phaseData = offlineData.phases.find(
          (p: { phase_index: number }) =>
            p.phase_index === phaseIndex || p.phase_index === phaseIndex + 1,
        );
      }
      // V2: Single Gauntlet Hook object
      else if (offlineData.phase) {
        // The gauntlet_hook only provides Phase 1 (HOOK)
        if (phase === 'HOOK') {
          phaseData = offlineData.phase;
        } else {
          console.warn(
            `V2 offline data (gauntlet_hook) only provides HOOK. Need to generate ${phase}.`,
          );
          return; // Allow generatePhase to handle the API call
        }
      } else {
        console.error("Offline data is missing 'phases' or 'phase'.", offlineData);
        return;
      }

      if (!phaseData || !phaseData.tactical_options) {
        console.error(`Phase ${phase} data is missing or invalid in offline data.`);
        return;
      }

      const newTurn: GauntletTurn = {
        phase,
        ai_dialogue: phaseData.ai_dialogue,
        ai_dialogue_translation:
          (phaseData as any).ai_dialogue_translation || 'Translation unavailable offline',
        ai_internal_thought: 'Pre-determined scenario node.', // Offline data might not have thought, or we can add it to schema later
        options: phaseData.tactical_options.map((opt: any) => ({
          id: uuidv4(),
          label: opt.label,
          category:
            opt.archetype === 'Diplomat'
              ? 'DIPLOMATIC'
              : opt.archetype === 'Aggressor'
                ? 'AGGRESSIVE'
                : 'DIRECT', // Mapping for UI colors
          ammo: opt.text,
          translation: opt.translation || 'Translation unavailable',
          consequence: opt.consequence,
          logic_x_ray: opt.x_ray,
          score_impact: {
            pragmatic:
              typeof opt.score_impact === 'object'
                ? opt.score_impact?.pragmatic || 0
                : opt.score_impact || 0,
            efficiency: 0,
          },
        })),
        selected_option_id: undefined,
      };

      setState((prev) => ({
        ...prev,
        active: true, // Ensure Gauntlet is active
        loading: false,
        currentPhase: phase,
        turns: {
          ...prev.turns,
          [phase]: newTurn,
        },
      }));
    },
    [offlineData, phasesList],
  ); // Added phasesList to dependencies

  const generatePhase = useCallback(
    async (
      phase: GauntletPhaseType,
      history: GauntletTurn[] = [],
      lastChoice?: StrategicOption,
    ) => {
      // OFFLINE MODE INTERCEPT (If we have data for this phase)
      if (offlineData) {
        // Check if we actually have data for this phase.
        // V1 has all phases. V2 (gauntlet_hook) only has 'HOOK'.
        const isV1HasPhase =
          offlineData.phases && Array.isArray(offlineData.phases) && offlineData.phases.length > 0;
        const isV2Hook = !offlineData.phases && offlineData.phase && phase === 'HOOK';

        if (isV1HasPhase || isV2Hook) {
          loadPhaseFromData(phase);
          return;
        }
      }

      setState((prev) => ({ ...prev, loading: true, error: null }));

      // Dual Mode Logic
      const customKey = localStorage.getItem('gemini_api_key');
      // If Custom Key exists, use Direct Client Fetch. Otherwise use Edge Function (Server).

      try {
        let phaseData;

        if (customKey) {
          // --- CUSTOM KEY MODE (Direct Gemini API) ---
          const prompt = `
                    CURRENT TASK:
                    Target Language: ${targetLanguage}
                    Native Language: ${nativeLanguage}
                    Current Phase: ${phase}
                    
                    SCENARIO CONTEXT:
                    ${JSON.stringify(scenarioContext, null, 2)}
    
                    CONVERSATION HISTORY:
                    ${history
                      .map((h: GauntletTurn) => {
                        const selected = h.options.find((o) => o.id === h.selected_option_id);
                        return `[Phase: ${h.phase}] AI: "${h.ai_dialogue}" | User Choice: "${selected?.ammo || 'No choice'}"`;
                      })
                      .join('\n')}
    
                    PREVIOUS USER CHOICE (Trigger for this phase):
                    ${lastChoice ? `"${lastChoice.ammo}" (${lastChoice.label})` : 'None (Start of interaction)'}
                `;

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${customKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [{ text: prompt }],
                  },
                ],
                systemInstruction: {
                  parts: [{ text: SYSTEM_PROMPT_TACTICAL_GAUNTLET }],
                },
                generationConfig: {
                  responseMimeType: 'application/json',
                },
              }),
            },
          );

          if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || 'Gemini API Error');
          }

          const data = await response.json();
          const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!textResponse) throw new Error('Empty response from AI');
          phaseData = JSON.parse(textResponse);
        } else {
          // --- SERVER MODE (Edge Function) ---
          console.log('Gauntlet: Using Edge Function');
          phaseData = await aiService.generateTacticalGauntlet({
            targetLanguage,
            nativeLanguage,
            phase,
            scenarioContext,
            history,
            lastChoice,
          });
        }

        // Normalizing Data (Edge returns object, Custom parsed to object)
        // Ensure phaseData is valid
        if (!phaseData || !phaseData.options) throw new Error('Invalid format from AI');

        const turn: GauntletTurn = {
          phase,
          ai_dialogue: phaseData.ai_dialogue,
          ai_dialogue_translation: phaseData.ai_dialogue_translation || 'Translation unavailable',
          ai_internal_thought: phaseData.ai_internal_thought,
          options: phaseData.options.map((opt: any) => ({
            id: uuidv4(),
            label: opt.label,
            category: opt.category,
            ammo: opt.ammo,
            translation: opt.translation || 'Translation unavailable',
            consequence: opt.consequence,
            logic_x_ray: opt.logic_x_ray || opt.x_ray,
            score_impact: opt.score_impact,
          })),
          selected_option_id: undefined,
        };

        setState((prev: GauntletState) => ({
          ...prev,
          loading: false,
          currentPhase: phase,
          turns: {
            ...prev.turns,
            [phase]: turn,
          },
        }));
      } catch (err: any) {
        console.error('Gauntlet Generation Error:', err);
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.message || 'Failed to generate phase.',
        }));
      }
    },
    [scenarioContext, targetLanguage, offlineData, loadPhaseFromData],
  );

  const startGauntlet = useCallback(() => {
    setState({ ...INITIAL_STATE, active: true });
    generatePhase('HOOK');
  }, [generatePhase]);

  const handleOptionSelect = useCallback(
    (option: StrategicOption) => {
      // 1. Update current turn with selection and STOP (Paused for X-Ray)
      const currentPhase = state.currentPhase;

      // Update Score (Cumulative 0-10 scale)
      // Each turn is max 2 points. 5 phases = 10 points.
      const pragDelta = option.score_impact?.pragmatic || 0; // Should be 0, 1, or 2 from prompt
      const effDelta = option.score_impact?.efficiency || 0;

      setState((prev) => {
        const currentTurn = prev.turns[currentPhase];
        if (!currentTurn) return prev;

        const updatedTurn = {
          ...currentTurn,
          selected_option_id: option.id,
          outcome_narrative: option.consequence,
        };

        // Logic: Start at 0, add up to 2 per phase.
        // But we initialized at 5. Let's reset to 0 based on user request "Track cumulative score".
        // Implementation: We will just ADD delta to prag score.
        // If initialized at 5, new score = 5 + delta? No, should replace.
        // Let's assume we start at 0? The INITIAL_STATE has 5. I should change that to 0 if we want pure 0-10 accumulation.
        // Prompt says: "Total max score is 10." (2 * 5).
        // So I will change initial score to 0 in next edit.
        // Here: prev.score.pragmatic + pragDelta.

        return {
          ...prev,
          turns: { ...prev.turns, [currentPhase]: updatedTurn },
          // update history on advance?? No, update history now so UI can show it if needed?
          // actually wait, if we pause, we are still IN this phase.
          score: {
            pragmatic: Math.min(10, prev.score.pragmatic + pragDelta),
            efficiency: prev.score.efficiency + effDelta,
          },
          turnComplete: true,
        };
      });
    },
    [state.currentPhase],
  );

  const advanceToNextPhase = useCallback(async () => {
    const currentPhase = state.currentPhase;
    const phases = Object.keys(GAUNTLET_PHASES) as GauntletPhaseType[];
    const currentIndex = phases.indexOf(currentPhase);
    const nextPhase = phases[currentIndex + 1];

    // Archive current turn to history
    setState((prev) => {
      const currentTurn = prev.turns[currentPhase];
      if (!currentTurn) return prev;

      const newHistory = [...prev.history.filter((h) => h.phase !== currentPhase), currentTurn];

      return {
        ...prev,
        history: newHistory,
        turnComplete: false, // Reset for next phase
        // If nextPhase exists, update currentPhase
        ...(nextPhase ? { currentPhase: nextPhase } : {}),
      };
    });

    if (nextPhase) {
      // We pass current history (which is updated inside generatePhase anyway usually, or we pass it)
      // The state update above is async, so we use the 'prev' logic or pass the Turn explicitly?
      // generatePhase uses state.history? No, it accepts history arg.
      // We need the UPDATED history including the just-finished turn.
      // Let's reconstruct it.
      const currentTurn = state.turns[currentPhase];
      const newHistory = currentTurn ? [...state.history, currentTurn] : state.history;
      await generatePhase(nextPhase, newHistory);
    } else {
      // End of Gauntlet logic if needed
    }
  }, [state.currentPhase, state.turns, state.history, generatePhase]);

  const scrubToPhase = useCallback((phase: GauntletPhaseType) => {
    // "Time Travel" - Reset state back to this phase being active
    setState((prev) => {
      return {
        ...prev,
        currentPhase: phase,
        turnComplete: false, // Reset turn complete so they can re-choose
      };
    });
  }, []);

  return {
    state,
    startGauntlet,
    handleOptionSelect,
    advanceToNextPhase,
    scrubToPhase,
  };
};
