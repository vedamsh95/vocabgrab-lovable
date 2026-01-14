
export type GauntletPhaseType = 'HOOK' | 'ASK' | 'RESISTANCE' | 'PRESSURE' | 'CLOSE';

export const GAUNTLET_PHASES: Record<GauntletPhaseType, { id: GauntletPhaseType; label: string; description: string }> = {
    HOOK: { id: 'HOOK', label: 'The Hook', description: 'Initiate interaction and establish context.' },
    ASK: { id: 'ASK', label: 'The Ask', description: 'State your objective or make your request.' },
    RESISTANCE: { id: 'RESISTANCE', label: 'Resistance', description: 'Handle the initial pushback or obstacle.' },
    PRESSURE: { id: 'PRESSURE', label: 'Pressure', description: 'Navigate increased stakes or emotional intensity.' },
    CLOSE: { id: 'CLOSE', label: 'The Close', description: 'Secure the outcome and exit the interaction.' }
};

export type StrategicCategory = 'AGGRESSIVE' | 'DIPLOMATIC' | 'DIRECT' | 'EVASIVE' | 'ANAL YTICAL';

export interface StrategicOption {
    id: string;
    label: string; // The "Button" text (e.g. "The Empathetic Pivot")
    category: StrategicCategory;
    ammo: string; // The actual line to say in Target Language
    translation: string; // Native language translation
    consequence: string; // Likely result logic
    logic_x_ray: string; // The "Director's Cut" explanation of WHY this works/fails
    score_impact: {
        pragmatic: number; // + / - impact on social success
        efficiency: number; // Speed to resolution
    };
}

export interface GauntletTurn {
    phase: GauntletPhaseType;
    ai_dialogue: string; // What the AI says at start of phase
    ai_dialogue_translation: string; // Native language translation
    ai_internal_thought?: string; // What the AI is thinking (hidden usually)
    options: StrategicOption[];
    selected_option_id?: string;
    outcome_narrative?: string; // Brief result text after selection before next phase
}

export interface GauntletState {
    active: boolean;
    currentPhase: GauntletPhaseType;
    turns: Record<GauntletPhaseType, GauntletTurn | null>; // Map phases to their turn data
    history: GauntletTurn[]; // Linear history for scrubber
    score: {
        pragmatic: number;
        efficiency: number;
    };
    loading: boolean;
    error: string | null;
    turnComplete: boolean;
}
