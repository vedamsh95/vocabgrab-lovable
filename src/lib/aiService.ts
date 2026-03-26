import { supabase } from './auth';
import { repairJson } from './jsonRepair';

interface BaseGenerationParams {
  targetLanguage: string;
  nativeLanguage?: string;
  difficulty?: string;
  cefrLevel?: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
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
  cefrLevel?: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  genre?: string; // Reading mode only (e.g., 'mystery', 'comedy')
  readingTheme?: string; // Reading mode only (e.g., 'travel', 'food')
  readingMode?: 'Story' | 'Conversation' | 'News';
  learningObjective?: string;
  excludedWordsText?: string;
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

type ContentType =
  | 'vocab'
  | 'reading'
  | 'cheat_codes'
  | 'cheat_codes_phase1'
  | 'cheat_codes_phase2'
  | 'cheat_codes_phase2_drills'
  | 'cheat_codes_phase3'
  | 'cheat_codes_phase4'
  | 'cheatcode_grade'
  | 'blueprints'
  | 'blueprint_init'
  | 'blueprint_archetype'
  | 'blueprint_swap'
  | 'blueprint_question'
  | 'scenario'
  | 'prosody_phrase'
  | 'prosody_tts'
  | 'prosody_analysis'
  | 'infographic'
  | 'tactical_gauntlet'
  | 'roleplay_chat'
  | 'roleplay_analysis'
  | 'roleplay_forensics'
  | 'find_related_sets';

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

interface FindRelatedParams extends BaseGenerationParams {
  topic: string;
  existingSets: { id: string; title: string }[];
}

interface RoleplayForensicsParams extends BaseGenerationParams {
  history: any[];
  missionContext: any;
  userPersona: any;
}

async function callGenerateAI<T extends BaseGenerationParams>(type: ContentType, params: T) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error('Unauthorized');

  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-ai`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      type,
      ...params,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'AI generation failed');
  }
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    console.warn('AI Service JSON Parse failed, attempting repair...', e);
    try {
      const repaired = repairJson(text);
      return JSON.parse(repaired);
    } catch {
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
   * Pre-check to find related study sets for deduplication
   */
  findRelatedSets: async (params: FindRelatedParams) => {
    return callGenerateAI('find_related_sets', params);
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

  // Phase 1: Blueprint Constructor (Lab 01)
  generateCheatCodesPhase1: async (params: ContentParams) => {
    return callGenerateAI('cheat_codes_phase1', params);
  },

  // Phase 2: Concept Breakdown / Logic Switchboard — Concepts (Lab 02)
  generateCheatCodesPhase2: async (
    params: ContentParams & { blueprints: any[]; reusedVocabulary?: string[] },
  ) => {
    return callGenerateAI('cheat_codes_phase2', params);
  },

  // Phase 2: Concept Breakdown / Logic Switchboard — Drills (Lab 02)
  generateCheatCodesPhase2Drills: async (
    params: ContentParams & { blueprints: any[]; reusedVocabulary?: string[] },
  ) => {
    return callGenerateAI('cheat_codes_phase2_drills', params);
  },

  // Phase 3: Syntax Assembly (Lab 03)
  generateCheatCodesPhase3: async (
    params: ContentParams & { blueprints: any[]; reusedVocabulary?: string[] },
  ) => {
    return callGenerateAI('cheat_codes_phase3', params);
  },

  // Phase 4: Real World Production (Lab 04)
  generateCheatCodesPhase4: async (
    params: ContentParams & { blueprints: any[]; reusedVocabulary?: string[] },
  ) => {
    return callGenerateAI('cheat_codes_phase4', params);
  },

  /**
   * Grade a "Cheat Code" Micro-Simulation attempt
   */
  gradeCheatCodeMicroSim: async (
    params: BaseGenerationParams & {
      context: string;
      grammarTool: string;
      expectedPhrase: string;
      userAttempt: string;
      attemptNumber: number;
    },
  ) => {
    return callGenerateAI('cheatcode_grade', params);
  },

  /**
   * Blueprint V2: Stage 1 - Generate initial blueprint (eavesdrop + archetype previews)
   */
  generateBlueprintInit: async (params: ContentParams) => {
    return callGenerateAI('blueprint_init', params);
  },

  /**
   * Blueprint V2: Stage 2 - Generate full phases for selected archetype
   */
  generateBlueprintArchetype: async (
    params: ContentParams & {
      archetypeId: string;
      archetypeContext: any;
      situationDescription?: string;
      reusedVocabulary?: string[];
    },
  ) => {
    return callGenerateAI('blueprint_archetype', params);
  },

  /**
   * Blueprint V2: Swap/re-roll an archetype (or generate custom)
   */
  swapArchetype: async (
    params: ContentParams & { situationDescription?: string; customDescription?: string },
  ) => {
    return callGenerateAI('blueprint_swap', params);
  },

  /**
   * Blueprint V2: Dynamic question handler (Ask Director, Micro-Situation, Recall, Wildcard)
   */
  blueprintQuestion: async (
    params: ContentParams & {
      subType: 'ask_director' | 'micro_situation' | 'recall_eval' | 'wildcard';
      userAttempt?: string;
      scenarioContext?: string;
      archetypeContext?: any;
      situationDescription?: string;
      expectedPhrase?: string;
    },
  ) => {
    return callGenerateAI('blueprint_question', params);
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
  generateProsodyTTS: async (params: BaseGenerationParams & { text: string; pace?: string }) => {
    return callGenerateAI('prosody_tts', params);
  },

  /**
   * Analyze Pronunciation (Takes Audio Blob Base64)
   */
  analyzePronunciation: async (
    params: BaseGenerationParams & { text: string; audioData: string; audioMimeType?: string },
  ) => {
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
  },
};
