// Social Simulator - Behavioral Forensics Types
// Defines persona, turn tracking, and report schemas

// ==========================================
// ALTER-EGO PERSONAS
// ==========================================

export type AlterEgoId = 'diplomat' | 'crusader' | 'local' | 'custom';
export type SocialSimDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Elite';

export interface AlterEgo {
    id: AlterEgoId;
    name: string;
    description: string;
    icon: string;  // Emoji
    behavior_profile: {
        politeness_level: number;     // 1-10
        directness: number;           // 1-10
        uses_native_hacks: boolean;
        example_phrases: string[];
    };
    // For 'local' persona - language-specific variants
    language_variant?: string;  // e.g., "Parisian French", "Québécois"
    // For 'custom' persona
    is_custom?: boolean;
    custom_instructions?: string;
}

// Preset personas (language-agnostic base definitions)
export const PRESET_PERSONAS: Omit<AlterEgo, 'language_variant'>[] = [
    {
        id: 'diplomat',
        name: 'The Diplomat',
        description: 'High politeness, indirect logic, aims for win-win outcomes.',
        icon: '🎩',
        behavior_profile: {
            politeness_level: 9,
            directness: 3,
            uses_native_hacks: true,
            example_phrases: [
                'Would it be possible to...',
                'I was wondering if perhaps...',
                'With all due respect...'
            ]
        }
    },
    {
        id: 'crusader',
        name: 'The Crusader',
        description: 'Blunt, direct logic, high-pressure negotiation style.',
        icon: '⚔️',
        behavior_profile: {
            politeness_level: 4,
            directness: 9,
            uses_native_hacks: false,
            example_phrases: [
                'I need this done now.',
                'This is unacceptable.',
                'Let me be clear...'
            ]
        }
    },
    {
        id: 'local',
        name: 'The Local',
        description: 'Uses slang, "swallowed" sounds, and high-frequency native hacks.',
        icon: '🏠',
        behavior_profile: {
            politeness_level: 6,
            directness: 7,
            uses_native_hacks: true,
            example_phrases: [
                'Bah, en fait...', // French
                'Pues mira...', // Spanish
                'Also, weißt du...' // German
            ]
        }
    }
];

// Language-specific "Local" variants
export const LOCAL_VARIANTS: Record<string, { name: string; phrases: string[] }> = {
    'French': { name: 'Parisian Local', phrases: ['Bah, en fait...', 'C\'est pas grave', 'Ouais, non mais...'] },
    'Spanish': { name: 'Madrileño Local', phrases: ['Pues mira...', 'Tío, es que...', 'Mola mucho'] },
    'German': { name: 'Berliner Local', phrases: ['Also, weißt du...', 'Na ja...', 'Echt jetzt?'] },
    'Japanese': { name: 'Tokyo Native', phrases: ['まあね...', 'てか...', 'なんか...'] },
    'Chinese': { name: 'Beijing Local', phrases: ['那个...', '就是说...', '没事儿'] },
    'English': { name: 'Casual American', phrases: ['So like...', 'I mean...', 'You know what I mean?'] }
};

// ==========================================
// TURN-BY-TURN ANALYSIS
// ==========================================

export type PersonaFailureType = 'english_logic' | 'register_mismatch' | 'cultural_faux_pas' | 'persona_break';

export interface InternalMonologue {
    emotional_state: string;
    patience_level: number;       // 0-10
    logic_trigger: string;
    persona_evaluation: string;
    tipping_point_probability: string;
}

export interface TurnAnalysis {
    turn_number: number;
    user_message: string;
    ai_response: string;

    // AI State Tracking
    ai_aggression_intensity: number; // 0-10, 10 is hostile
    persona_sync_score: number; // 0-100% match with intended persona
    detected_user_archetype?: string; // Classification of user: "Diplomat", "Crusader", "Tourist", etc.
    completed_objectives?: number[]; // Indices of objectives completed in this turn (0-based)
    persona_failure_type?: PersonaFailureType;
    persona_failure_reason?: string;
    suggested_correction?: string;    // Better phrasing for the user's specific mistake

    // Influence Tracking
    cheat_code_used?: string;
    influence_delta: number;          // -10 to +10

    // Internal Monologue (Hidden Layer)
    internal_monologue?: {
        emotional_state: string;
        patience_level: number;       // 0-10
        logic_trigger: string;
        persona_evaluation: string;
        tipping_point_probability: string;
    };

    // Tactical Options (REMOVED - User wants corrections, not future choices)
    // tactical_options?: TacticalOption[];

    // NEW: Better Response (3 Distinct Corrections for the PREVIOUS turn)
    better_response?: BetterResponseOption[];
    user_message_corrections?: BetterResponseOption[]; // Renamed for clarity in Social Sim

    // NEW: Next Turn Guidance (Single Hint)
    next_turn_hint?: NextTurnHint;
}

export interface BetterResponseOption {
    label: string;              // e.g. "The Diplomat", "The Crusader"
    message: string;            // The actual phrasing
    explanation: string;        // Why this works
    risk_level: 'safe' | 'medium' | 'risky';
}

export interface NextTurnHint {
    target_word: string;
    grammar_tip: string;
    motivation: string;
}

// ==========================================
// TACTICAL OPTIONS (Per-Turn Suggestions)
// ==========================================

export type IntensityLevel = 'low' | 'medium' | 'high';
export type RiskLevel = 'safe' | 'medium' | 'risky';

// Defines structure for per-turn strategic choices
export interface TacticalOption {
    ego_type: AlterEgoId;
    label: string;                     // e.g., "The Diplomat Move"
    suggested_message: string;
    intensity_level: IntensityLevel;
    risk_level: RiskLevel;
    description: string;
    strategy_hint?: string;           // NEW: Strategic goal (e.g., "Use Conditional")
    key_vocabulary?: string[];        // NEW: Suggested keywords
    expected_ai_reaction?: string;
    linguistic_analysis?: string; // Grammar tip / Why this works
}

// ==========================================
// BEHAVIORAL FORENSIC REPORT
// ==========================================

export type MissionOutcome = 'success' | 'stalled' | 'failure';

export interface BehavioralForensicReport {
    session_id: string;
    generated_at: string;  // ISO timestamp

    // A. Persona Sync Analysis
    persona_sync: {
        selected_ego: AlterEgo;
        authenticity_score: number;      // 0-100%
        mask_failure_points: number[];   // Turn numbers where persona cracked
        failure_patterns: string[];      // e.g., "Reverted to English logic under stress"
        consistency_trend: 'stable' | 'declining' | 'improved';
        detected_archetype?: string;     // The archetype the AI detected the user playing
    };

    // B. Psychological Arc (REMOVED)
    // psychological_arc: { ... }

    // C. Forensic Deep-Dive (Key Failure Moments)
    forensic_analysis: Array<{
        turn_number: number;
        user_message: string;
        behavioral_flaw: string;         // e.g., "Transactional Aggression"
        cultural_mismatch: string;       // Explanation
        logic_repair: string;            // Suggested fix with cheat code
        better_option_message?: string;  // Gold Standard phrase
        internal_thought?: string;       // "Why" the AI reacted this way
        severity: 'minor' | 'moderate' | 'critical';
    }>;

    // D. Influence Index (What Worked)
    influence_index: Array<{
        cheat_code: string;
        turn_used: number;
        impact_score: number;            // 1-10
        ai_reaction: string;             // e.g., "Bypassed Negative Barrier"
        was_effective: boolean;
    }>;

    // E. Real-Life Transfer
    real_life_transfer: {
        key_takeaway: string;
        actionable_drill: string;        // Link to specific module
        recommended_study_time_minutes: number;
        related_cheat_codes: string[];
    };

    // F. Overall Grade
    grade: {
        letter: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
        score: number;                   // 0-100
        title: string;                   // e.g., "Master Diplomat", "Rookie Negotiator"
    };

    // G. Linguistic Diagnostics (Grammar Analysis)
    grammar_analysis?: {
        overall_quality: string;        // e.g. "A-", "B+"
        common_errors: string[];        // e.g. ["Repeatedly missed Subjunctive"]
        tips: Array<{
            error: string;
            correction: string;
            reason: string;
        }>;
    };
}

// ==========================================
// CUSTOM PERSONA CREATION
// ==========================================

export interface CustomPersonaInput {
    name: string;
    description: string;
    icon: string;
    politeness_level: number;
    directness: number;
    uses_native_hacks: boolean;
    custom_instructions: string;
    example_phrases: string[];
}

export function createCustomPersona(input: CustomPersonaInput): AlterEgo {
    return {
        id: 'custom',
        name: input.name,
        description: input.description,
        icon: input.icon,
        behavior_profile: {
            politeness_level: input.politeness_level,
            directness: input.directness,
            uses_native_hacks: input.uses_native_hacks,
            example_phrases: input.example_phrases
        },
        is_custom: true,
        custom_instructions: input.custom_instructions
    };
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

export function getLocalPersonaForLanguage(language: string): AlterEgo {
    const variant = LOCAL_VARIANTS[language] || LOCAL_VARIANTS['English'];
    const baseLocal = PRESET_PERSONAS.find(p => p.id === 'local')!;

    return {
        ...baseLocal,
        name: variant.name,
        language_variant: language,
        behavior_profile: {
            ...baseLocal.behavior_profile,
            example_phrases: variant.phrases
        }
    };
}

export function getPersonasForLanguage(language: string): AlterEgo[] {
    const diplomat = PRESET_PERSONAS.find(p => p.id === 'diplomat')! as AlterEgo;
    const crusader = PRESET_PERSONAS.find(p => p.id === 'crusader')! as AlterEgo;
    const local = getLocalPersonaForLanguage(language);

    return [diplomat, crusader, local];
}

export function calculateGrade(score: number): BehavioralForensicReport['grade'] {
    if (score >= 95) return { letter: 'S', score, title: 'Social Engineering Master' };
    if (score >= 85) return { letter: 'A', score, title: 'Skilled Negotiator' };
    if (score >= 70) return { letter: 'B', score, title: 'Competent Communicator' };
    if (score >= 55) return { letter: 'C', score, title: 'Learning Diplomat' };
    if (score >= 40) return { letter: 'D', score, title: 'Struggling Rookie' };
    return { letter: 'F', score, title: 'Mission Failed' };
}
