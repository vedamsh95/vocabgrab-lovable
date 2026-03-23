export interface VocabItem {
  word: string;
  translation: string;
  exampleSentence?: string;
  grammarTip?: string;
  pronunciation?: string;
  etymology?: string;
  mnemonic?: string;
  contextNotes?: string;
  morphology?: MorphologySegment[];
}

export interface MorphologySegment {
  segment: string;
  gloss: string; // e.g., "have", "SBJV.PST.1SG"
  type: 'root' | 'prefix' | 'suffix' | 'infix';
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface FillInBlankExercise {
  id: string;
  question: string; // "The ___ is red."
  answer: string; // "apple"
}

export interface MultipleChoiceExercise {
  id: string;
  question: string;
  answer: string;
  options: string[];
}

export interface SmartLesson {
  construction: string;
  constructionNote?: string;
  situation: string;
}

export interface CheatCodeSegment {
  segment: string;
  color: 'blue' | 'red' | 'green' | 'yellow' | 'gray';
  label?: string;
}

export interface AnalyzedSentence {
  id: string;
  speaker?: string;
  sentence: string;
  translation: string;
  literalTranslation?: string; // New: For Perspective Shift
  nuanceNote?: string; // New: Editor's Note
  focusPoints?: string[]; // New: Predictive Hints
  formationNote: string;
  smartLesson: SmartLesson;
  grammarTags: string[];
}

export interface ReadingContent {
  id: string;
  title: string;
  targetLanguage: string;
  mode: 'Conversation' | 'Story' | 'News';
  content: AnalyzedSentence[];

  // NEW: Enhanced metadata (v2.0)
  metadata?: {
    cefrLevel?: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
    cefrCanDo?: string;
    genre?: string;
    theme?: string;
    subThemes?: string[];
    wordCount?: number;
    estimatedMinutes?: number;
    uniqueVocabulary?: number;
    vocabularyDensity?: number;
    difficulty?: {
      vocabularyComplexity?: 'basic' | 'intermediate' | 'advanced';
      grammarComplexity?: 'low' | 'medium' | 'high';
      sentenceStructureVariety?: 'simple' | 'varied' | 'complex';
      culturalDepth?: 'surface' | 'moderate' | 'deep';
    };
    learningObjectives?: string[];
    prerequisites?: string[];
    connectsToNext?: string;
    seriesName?: string;
  };

  // NEW: Conversation Context for AI Chat (cost optimization)
  conversationContext?: {
    characters?: ConversationCharacter[];
    summary?: string;
    summaryDetailed?: string;
    keyVocabulary?: { word: string; translation: string; context: string }[];
    grammarPatterns?: string[];
    commonQuestions?: { question: string; answer: string }[];
    conversationStarters?: ConversationStarter[];
    opinionPrompts?: { question: string; culturalNote: string }[];
    plotPoints?: { id: number; event: string; keyVocabulary: string[] }[];
  };

  // NEW: SRS Data
  srsData?: SRSData;

  // NEW: Cultural Notes
  culturalNotes?: CulturalNote[];

  // NEW: Assessment Data
  comprehensionQuestions?: ComprehensionQuestion[];
  readingProgress?: {
    overallScore?: number;
    completionDate?: string;
    questionScores?: {
      questionId: string;
      understandingScore: number;
      grammarScore: number;
      attempts: number;
    }[];
  }[];
  inProgressQuiz?: Record<string, any>; // maps questionId -> ChatState stringified or object

  // NEW: Related Content
  relatedContent?: {
    vocabularySet?: string;
    grammarModule?: string;
    nextStory?: string;
    practiceExercises?: string[];
  };
}

export interface ConversationCharacter {
  id: string;
  name: string;
  personality: string;
  role: 'protagonist' | 'secondary' | 'narrator';
  background?: string;
  speechStyle?: string;
  catchphrase?: string;
}

export interface ConversationStarter {
  prompt: string;
  level: string;
  vocabularyHint?: string[];
}

export interface SRSData {
  newVocabulary?: { word: string; tier: number; interval: number }[];
  reviewVocabulary?: { word: string; tier: number; interval: number }[];
  bestClozeSentences?: string[];
  grammarConcepts?: { concept: string; strength: string }[];
}

export interface CulturalNote {
  topic: string;
  description: string;
  realWorldApplication?: string;
}

export interface ComprehensionQuestion {
  id: string;
  question: string;
  type: 'factual' | 'inferential' | 'linguistic' | 'predictive' | 'personal';
  questionLevel: 'story' | 'sentence';
  context?: string; // The sentence/paragraph context for AI evaluation
  correctAnswer: string;
  options?: string[];
  grammarFocus?: string;
}

export interface GrammarLesson {
  lesson_meta: {
    topic_id: string;
    target_language: string;
    topic_name: string;
    cefr_level: string;
    learning_objective: string;
  };
  pedagogy: {
    hook: {
      description: string;
      content: string;
      audio_script?: string;
    };
    inductive_discovery: {
      description: string;
      examples: {
        sentence: string;
        translation: string;
        highlight_indices: number[];
        morphology?: MorphologySegment[];
      }[];
    };
    deductive_explanation: {
      morphology: {
        description: string;
        formula: string;
        exceptions: string[];
      };
      pragmatics: {
        description: string;
        usage_notes: string;
      };
    };
    contrastive_analysis: {
      description: string;
      common_pitfalls: {
        incorrect: string;
        correct: string;
        explanation: string;
      }[];
    };
    morphology_focus?: {
      description: string;
      examples: {
        word: string;
        translation: string;
        morphology: MorphologySegment[];
      }[];
    };
  };
  practice: {
    scaffolded_exercises: (
      | {
          type: 'multiple_choice' | 'gap_fill' | 'sentence_reorder';
          question: string;
          options?: string[];
          correct_answer: string;
          hint?: string;
        }
      | {
          type: 'morpheme_builder';
          word: string;
          translation: string;
          segments: {
            text: string;
            type: 'root' | 'prefix' | 'suffix' | 'infix';
            meaning: string;
          }[];
          hint?: string;
        }
    )[];
  };
}

export interface StudySet {
  id: string;
  userId?: string; // Owner ID for namespacing
  isSynced?: boolean; // Cloud sync status
  lastModified?: string; // ISO Date for conflict resolution
  title: string;
  targetLanguage: string;
  difficulty?: string;
  cefrLevel?: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  vocabulary: VocabItem[];
  flashcards: Flashcard[];
  exercises: {
    fillInBlanks: FillInBlankExercise[];
    multipleChoice: MultipleChoiceExercise[];
  };
  readingSections?: ReadingContent[];
  grammarLessons?: CheatCodeLesson[]; // Rebranded from GrammarLesson
  createdAt: string;
  lastUsed?: string;
  // Legacy mapping (migrated to blueprints)
  lessons?: any[];
  // Nested Sets
  childSetIds?: string[];
  // New Module: Blueprints (formerly Lessons)
  blueprints?: BlueprintLesson[];
  courseInfo?: {
    overview: string;
    proficiencyLevel: string;
    learningStyle?: string;
  };
}

export interface DialogueLine {
  speaker: string;
  nativeText: string;
  translation: string;
  toneNote?: string;
  decision?: {
    prompt: string;
    options: {
      id: string;
      text: string;
      label?: string; // e.g. "Formal", "Aggressive"
      feedback: string; // "Good choice! This fits the formal context."
    }[];
  };
}

export interface LessonVocabulary {
  term: string;
  pronunciation: string;
  translation: string;
  etymology?: string;
  mnemonic?: string;
  contextNotes: string;
  exampleSentence: string;
  exampleTranslation: string;
}

export interface BlueprintGrammarPoint {
  concept: string;
  explanation: string;
  structure: string;
  commonMistakes: string;
  examples: string[];
}

export interface LessonQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Immersion {
  settingDescription: string;
  culturalContext?: string;
  dialogueScript: DialogueLine[];
}

export interface GrammarHack {
  ruleName: string;
  explanation: string;
  nativeShortcut: string;
  example?: string;
}

export interface NativeHackLogic {
  connected_speech: {
    phonetic_slur: string;
    rhythm_pattern: string;
  };
  pragmatic_intensity: {
    scale_1_to_10: number;
    social_consequence: string;
  };
  the_unspoken_rule: string;
  neuro_linguistic_anchor?: string;
}

export interface NativePhrase {
  phrase: string;
  translation: string;
  logic: NativeHackLogic;
}

export interface Deconstruction {
  nativePhrases: NativePhrase[]; // Replaces vocabulary
  grammarHacks?: GrammarHack[];
}

export interface RoleplayMission {
  mission_id: string;
  scenario_name: string;
  difficulty: string; // e.g. "Elite (Pragmatic Focus)"
  context: {
    location: string;
    the_conflict: string;
    objective: string;
    future_pacing_trigger?: string;
  };
  ai_persona: {
    name: string;
    disposition: string; // e.g. "Harried, defensive"
    trigger_phrases: string[]; // Lines the AI uses to raise heat
  };
  success_criteria: {
    metric: string;
    requirement: string;
  }[];
}

// ==========================================
// TACTICAL GAUNTLET (OFFLINE PHASES)
// ==========================================

export interface TacticalGauntletPhase {
  phase_index: number;
  name: string; // e.g. "The Hook"
  ai_dialogue: string; // The opening line for this phase
  ai_dialogue_translation: string; // TE-layer: Native translation
  tactical_options: {
    label: string;
    text: string;
    translation: string; // Native language translation of the text
    is_best?: boolean;
    consequence: string;
    x_ray: string; // Renamed from logic_x_ray to match user's UI desire ("Logic X-Ray")
    score_impact?: number;
  }[];
}

export interface TacticalGauntletData {
  gauntlet_id: string;
  title: string;
  phases?: TacticalGauntletPhase[]; // V1: Pre-generated array
  phase?: TacticalGauntletPhase; // V2: Single gauntlet_hook phase
}

export interface BlueprintLesson {
  title: string;
  duration: string;
  objectives: string[];

  // ------------------------------------------
  // BLUEPRINT V2 — Modular, CEFR-aware
  // ------------------------------------------
  init_data?: BlueprintInitData;
  archetype_phases?: Record<string, BlueprintArchetypeData>; // keyed by archetype_id
  sessions?: BlueprintSessionData[];
  swap_count?: number; // 0-2

  // ------------------------------------------
  // THE CONVERSATIONAL SPECIALIST (V1 BLUEPRINT FLOW)
  // ------------------------------------------
  situation_description?: string;
  specialist_paths?: BlueprintPath[];

  // ------------------------------------------
  // LEGACY PHASE DATA
  // ------------------------------------------
  // Phase 1: Immersion
  immersion?: Immersion;

  // Phase 2: Deconstruction
  deconstruction?: Deconstruction;

  // Phase 3: Tactical Gauntlet (New Offline Schema)
  tacticalGauntlet?: TacticalGauntletData;

  // Legacy / Flat Accessors (maintained for compatibility where possible)
  dialogue?: DialogueLine[];
  vocabulary: LessonVocabulary[];

  grammarPoints?: BlueprintGrammarPoint[];
  culturalInsight?: string;
  practicalTask?: string; // Legacy support
  roleplayScenario?: RoleplayMission; // Updated from legacy structure
  quiz?: LessonQuiz[];
}

export interface BlueprintPath {
  archetype: {
    id: string;
    name: string;
    trait: string;
    opening_statement: string;
    failure_stakes: string;
  };
  cultural_dilemma: {
    question: string;
    options: string[];
    correct_answer: string;
    unspoken_rule: string;
  };
  tactical_arsenal: TacticalSituation[];
  tactical_gauntlet: TacticalGauntletData;
  curveballs: BlueprintCurveball[];
}

export interface TacticalSituation {
  step_name: string; // e.g. "Ordering", "Paying"
  trigger_statement: string;
  trigger_translation: string;
  tactics: BlueprintTactic[];
}

export interface BlueprintTactic {
  approach_name: string; // e.g. "Hyper-Formal", "Casual Direct"
  prompt_statement: string; // "When they ask what you want..."
  target_phrase: string;
  literal_translation: string;
  phonetic: string;
  native_perception: string; // e.g. "Makes you sound like a 19th-century aristocrat."
  grammar_hack: string;
  intensity: number; // 1-10
}

export interface BlueprintCurveball {
  situation: string;
  options: BlueprintCurveballOption[];
}

export interface BlueprintCurveballOption {
  text: string;
  translation: string;
  is_correct: boolean;
  feedback: string;
}

// ==========================================
// BLUEPRINT V2 — Modular Data Model
// ==========================================

// --- Stage 1: Initial Blueprint Data ---

export interface EavesdropLine {
  speaker: string;
  nativeText: string;
  translation: string;
  cultural_insight?: string;
}

export interface ArchetypePreview {
  id: string;
  name: string;
  trait: string;
  opening_statement: string;
  failure_stakes: string;
  is_custom?: boolean; // true if user wrote/swapped this
}

export interface BlueprintInitData {
  courseTitle: string;
  overview: string;
  situation_description: string;
  social_scenario?: string; // Phase 1 immersive story
  eavesdrop_dialogue: EavesdropLine[];
  archetype_previews: ArchetypePreview[];
}

// --- Stage 2: Per-Archetype Phase Data ---

export interface SurvivalTactic {
  approach_name: string;
  target_phrase: string;
  literal_translation: string;
  native_perception: string;
  grammar_hack: string;
  intensity: number; // 1-10
}

export interface SurvivalSituation {
  step_name: string;
  trigger_statement: string;
  trigger_translation: string;
  tactics: SurvivalTactic[];
}

export interface MicroSituationPrompt {
  scenario_description: string;
  instruction: string;
}

export interface RecallPrompt {
  situation: string;
  expected_phrase: string;
}

export interface BlueprintArchetypeData {
  archetype_id: string;
  survival_kit: SurvivalSituation[];
  micro_situations: MicroSituationPrompt[];
  gauntlet_hook: TacticalGauntletPhase; // reuse existing type
  recall_prompts: RecallPrompt[];

  // --- Progression Tracking (Per-Set Limits) ---
  ask_director_results?: AskDirectorResult[]; // Max 5 total per archetype
  micro_situation_results?: MicroSituationResult[]; // Max 2 per prompt_index
  gauntlet_attempts?: TacticalGauntletResult[]; // Max 2 total
  recall_results?: RecallResult[]; // Max 2 per prompt_index
}

// Result structure for Gauntlet Review Mode
export interface TacticalGauntletResult {
  final_score: number;
  remaining_hp: number;
  passed: boolean;
  history: {
    speaker: 'ai' | 'player';
    text: string;
    translation?: string;
    score_impact?: number;
    feedback?: string;
  }[];
}

// --- Dynamic Interaction Results ---

export interface AskDirectorResult {
  question: string;
  micro_situations: {
    trigger_statement?: string;
    trigger_translation?: string;
    scenario_setup: string;
    way_to_respond: string;
    tactics: {
      approach_name: string;
      target_phrase: string;
      literal_translation: string;
      native_perception: string;
      grammar_hack: string;
      intensity: number;
    }[];
  }[];
}

export interface MicroSituationResult {
  prompt_index: number;
  user_attempt: string;
  is_correct: boolean;
  score: 'perfect' | 'close' | 'needs_work';
  feedback: string;
  corrected_phrase: string;
  native_hack: string;
  native_hack_explanation: string;
  grammar_hack?: string;
}

export interface RecallResult {
  prompt_index: number;
  user_attempt: string;
  score: 'perfect' | 'close' | 'wrong';
  feedback: string;
  correct_answer: string;
}

export interface WildcardResult {
  scenario_twist: string;
  instruction: string;
  user_attempt?: string;
  language_score?: 'good' | 'adequate' | 'poor';
  language_feedback?: string;
  strategy_score?: 'good' | 'adequate' | 'poor';
  strategy_feedback?: string;
  directors_cut?: string;
  directors_cut_phrase?: string;
}

// --- Session Tracking ---

export interface BlueprintSessionData {
  session_number: number; // 1 or 2
  archetype_id: string;
  ask_director_results: AskDirectorResult[];
  micro_situation_results: MicroSituationResult[];
  gauntlet_phases: TacticalGauntletPhase[]; // accumulated (hook + dynamic)
  recall_results: RecallResult[];
  wildcard_result?: WildcardResult;
}

export interface AppState {
  studySets: StudySet[];
  activeSetId: string | null;
}

// ==========================================
// NEW CHEAT CODE MODULE SCHEMA
// ==========================================

export interface CheatCodeScenario {
  actor: string;
  line: string;
  reaction: string;
  analysis: string;
}

export interface CheatCodeHook {
  description: string;
  emotional_stakes?: string;
  scenarios: CheatCodeScenario[];
}

export interface CheatCodeInductiveExample {
  context: string;
  sentence: string;
  translation: string;
  logic_tag: string;
  pattern_indices?: number[]; // indices of words that form the pattern
  interrogation: CheatCodeInductiveInterrogation; // SOTA: Question specific to this example
}

export interface CheatCodeInductiveInterrogation {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CheatCodeInductive {
  description: string;
  pattern_hint?: string; // Hint for the pattern detective game
  cognitive_bridge?: string;
  examples: CheatCodeInductiveExample[];
}

export interface CheatCodeTool {
  name: string;
  frequency_level?: number;
  frequency_label?: string;
  structure_formula: string;
  spatial_metaphor?: string;
  usage_scenario: string;
  example: string;
  interactive_examples?: any;
}

export interface CheatCodeToolbox {
  description: string;
  tool_1: CheatCodeTool;
  tool_2: CheatCodeTool;
  tool_3?: CheatCodeTool;
  tool_4?: CheatCodeTool;
  tool_5?: CheatCodeTool;
}

export interface ConceptMechanic {
  target_blueprint_id?: string; // New relational link
  pattern_name: string; // Matches prompt 'pattern_name'
  structure_formula: string; // Renamed from rule_formula to match prompt mapping
  mental_model: string;
  usage_scenario: string; // Restored
  practice_examples: ConceptPracticeExample[];
}

export interface ConceptPracticeExample {
  base_phrase: string;
  base_translation: string;
  dynamic_transformations: ConceptTransformation[];
}

export interface ConceptTransformation {
  transformation_type: string;
  transformed_phrase: string;
  transformed_translation: string;
  grammatical_impact_explanation: string;
}

export interface ConceptBreakdownPhase {
  topic_introduction: string;
  mechanics: ConceptMechanic[];
}

export interface CheatCodeSyntaxBlock {
  token: string;
  label: string;
  color: string;
  insight: string;
}

export interface CheatCodeSyntaxExample {
  linked_tool: string;
  pattern_name: string;
  target_sentence: string;
  translation: string;
  explanation: string;
  blocks: CheatCodeSyntaxBlock[];
}

export interface CheatCodeSyntax {
  description: string;
  examples?: CheatCodeSyntaxExample[];

  // Legacy v2 (Master Sentence) - Marked optional for backward compatibility
  target_sentence?: string;
  translation?: string;
  blocks?: CheatCodeSyntaxBlock[];
}

export interface CheatCodeMorphologyExample {
  word: string;
  translation: string;
  morphology_breakdown: string;
  insight: string;
}

export interface CheatCodeMorphology {
  description: string;
  examples: CheatCodeMorphologyExample[];
}

export interface ConceptSorterCategory {
  id: string;
  label: string;
  description: string;
}

export interface ConceptSorterItem {
  id: string; // Matches prompt
  scenario: string; // Renamed from sentence
  category: string; // Renamed from target_category_id
  distractor_category: string; // Added from prompt
  mental_model_link: string; // Renamed from explanation
}

export interface ConceptSorterPhase {
  introduction: string;
  categories: ConceptSorterCategory[];
  categorized_scenarios: ConceptSorterItem[]; // Renamed from items to match prompt
}

export interface CheatCodePracticeItem {
  prompt: string;
  correct_answer: string;
  options?: string[]; // SOTA: Binary Choice [Trap, Correct]
  correct_index?: number; // 0 or 1
  reasoning: string;
}

export interface CheatCodePractice {
  type: string;
  instruction: string;
  sprint_mode?: boolean; // SOTA: Decryption Sprint Trigger
  time_limit?: number; // default 30s
  items: CheatCodePracticeItem[];
}

// --- MASTER BUILDER (NEW 4-PHASE FLOW) ---

export interface BlueprintConstructorBlueprint {
  id: string;
  name: string; // e.g., "Defensive Approach", "Textbook Apology"
  structure_formula: string;
  is_correct: boolean;
  explanation_xray: string;
  example_sentence: string;
  translation?: string;
}

export interface BlueprintConstructorExercise {
  scenario_goal: string;
  blueprints: BlueprintConstructorBlueprint[];
}

export interface BlueprintConstructorPhase {
  introduction: string;
  exercises: BlueprintConstructorExercise[];
  blueprints?: BlueprintConstructorBlueprint[]; // Flat list for easy ID resolution
}

export interface SyntaxBalanceChunk {
  id: string;
  text: string;
  grammatical_role: string;
  dependency_link_id?: string;
}

export interface SyntaxBalanceSentence {
  target_sentence: string;
  translation: string;
  explanation?: string;
  chunks: SyntaxBalanceChunk[];
}

export interface SyntaxBalanceExercise {
  target_blueprint_id?: string; // New relational link
  pattern_name: string;
  structure_formula: string;
  sentences: SyntaxBalanceSentence[];
}

export interface SyntaxBalanceScalePhase {
  introduction: string;
  exercises: SyntaxBalanceExercise[];
}

// Replaced by ConceptBreakdownPhase

export interface RealWorldSituation {
  context: string;
  target_sentence: string;
  translation: string;
  grammar_tool_used: string;
  explanation?: string;
}

export interface RealWorldPracticePhase {
  introduction: string;
  scenario_context: string;
  situations: RealWorldSituation[];
}

export interface CheatCodePedagogy {
  // New Master Builder Flow (Optional for backward compat)
  grammar_constructor?: BlueprintConstructorPhase;
  syntax_balance_scale?: SyntaxBalanceScalePhase;

  // Shared Phases (Updated for Master Builder)
  the_toolbox?: CheatCodeToolbox; // Legacy Flow
  concept_breakdown?: ConceptBreakdownPhase; // New SOTA Phase 2
  concept_sorter?: ConceptSorterPhase; // New SOTA Phase 3
  interactive_practice?: CheatCodePractice;
  real_world_practice?: RealWorldPracticePhase;

  // Legacy Flow Only
  hook?: CheatCodeHook;
  inductive_discovery?: CheatCodeInductive;
  syntax_demystification?: CheatCodeSyntax;
  morphology_focus?: CheatCodeMorphology;
}

// Phase 4: Transformation Challenge Results
export interface CheatCodeTransformationResult {
  mechanic_name: string;
  base_phrase: string;
  transformation_type: string;
  user_answer: string;
  correct_answer: string;
  is_correct: boolean;
  timestamp: string;
}

// Phase 4: Recall Prompt Results
export interface CheatCodeRecallResult {
  situation: string;
  user_answer: string;
  expected_formula: string;
  score: 'perfect' | 'close' | 'wrong';
  feedback: string;
  timestamp: string;
}

// Phase 5: Micro-Simulation Results
export interface CheatCodeMicroSimResult {
  prompt: string;
  grammar_tool: string;
  user_attempt: string;
  is_correct: boolean;
  score: 'perfect' | 'close' | 'needs_work';
  feedback: string;
  corrected_phrase: string | null;
  grammar_note?: string;
  attempt_number: number; // 1 or 2
  timestamp: string;
}

export interface CheatCodeProgress {
  last_reviewed?: string; // ISO Date
  strength?: number; // 0-100 (Decay metric)
  transformation_results?: CheatCodeTransformationResult[];
  recall_results?: CheatCodeRecallResult[];
  micro_sim_results?: CheatCodeMicroSimResult[];
  completed_phases?: number[]; // e.g., [1, 2, 3]
}

export interface CheatCodeLesson {
  topic_id: string;
  title: string;
  target_language: string;
  difficulty: string;
  cefr_level?: string;
  pedagogy: CheatCodePedagogy;
  // SRS Progress Tracking
  progress?: CheatCodeProgress;
}

// AI Cost Analytics
export type AIModule = 'ai_generator' | 'prosody_lab' | 'roleplay_arena' | 'reading' | 'library';

export interface AIGenerationLog {
  id: string;
  timestamp: string;
  module: AIModule;
  action: string; // e.g., 'generate_blueprint', 'roleplay_chat', 'analyze_pronunciation'
  model: string; // e.g., 'gemini-1.5-pro'
  promptTokens: number;
  candidatesTokens: number;
  totalTokens: number;
  estimatedCostUSD: number;
}

// ==========================================
// BLOOMSCROLL MICRO-LEARNING CARDS
// ==========================================

export type BloomCardType =
  | 'quick_recall' // Vocabulary flashcard
  | 'fill_gap' // Fill in the blank
  | 'battle_words' // Two options, pick correct
  | 'pro_tip' // Grammar hack
  | 'false_friend' // Common mistake alert
  | 'spot_pattern' // Inductive examples
  | 'dialogue_slice' // Conversation snippet
  | 'culture_drop' // Cultural insight
  | 'word_surgery' // Morphology breakdown
  | 'say_it_right'; // Pronunciation drill

export type BloomInteraction = 'tap_reveal' | 'swipe' | 'multi_choice' | 'speech';

export interface BloomCardFront {
  icon: string; // Emoji
  title: string; // e.g., "QUICK RECALL"
  content: string; // Main text
  subtext?: string; // Hint or translation
}

export interface BloomCardBack {
  content: string; // Answer/explanation
  tip?: string; // Memory hack
  audioText?: string; // Text for TTS
}

export interface BloomCard {
  id: string;
  type: BloomCardType;
  front: BloomCardFront;
  back: BloomCardBack;
  interaction: BloomInteraction;
  options?: string[]; // For multi_choice
  correctIndex?: number; // For multi_choice
  tags?: string[];
  language?: string;

  // Source tracking
  sourceSetId?: string;
  sourceType?: string; // e.g., 'vocabulary', 'grammarLesson'

  // SRS fields
  srsId?: string;
  difficulty?: number; // 0-1 scale
  lastSeen?: string; // ISO timestamp
  stability?: number; // Days for retention to drop to 90%
}

export interface BloomPack {
  id: string;
  name: string;
  language: string;
  level?: string; // CEFR level
  topic?: string;
  cards: BloomCard[];
  createdAt: string;
}
