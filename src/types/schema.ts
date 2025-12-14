export interface VocabItem {
    word: string;
    translation: string;
    exampleSentence?: string;
    grammarTip?: string;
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
    answer: string;   // "apple"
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

export interface GrammarSegment {
    segment: string;
    color: 'blue' | 'red' | 'green' | 'yellow' | 'gray';
    label?: string;
}

export interface AnalyzedSentence {
    id: string;
    speaker?: string;
    sentence: string;
    translation: string;
    formationNote: string;
    smartLesson: SmartLesson;
    grammarTags: string[];
    grammarAnalysis?: GrammarSegment[];
}

export interface ReadingContent {
    id: string;
    title: string;
    targetLanguage: string;
    mode: 'Conversation' | 'Story' | 'News';
    content: AnalyzedSentence[];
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
        scaffolded_exercises: ({
            type: "multiple_choice" | "gap_fill" | "sentence_reorder";
            question: string;
            options?: string[];
            correct_answer: string;
            hint?: string;
        } | {
            type: "morpheme_builder";
            word: string;
            translation: string;
            segments: { text: string; type: 'root' | 'prefix' | 'suffix' | 'infix'; meaning: string }[];
            hint?: string;
        })[];
    };
}

export interface StudySet {
    id: string;
    title: string;
    targetLanguage: string;
    difficulty?: string;
    vocabulary: VocabItem[];
    flashcards: Flashcard[];
    exercises: {
        fillInBlanks: FillInBlankExercise[];
        multipleChoice: MultipleChoiceExercise[];
    };
    readingSections?: ReadingContent[];
    grammarLessons?: GrammarLesson[];
    createdAt: string;
    lastUsed?: string;
    // New Module: Lessons
    lessons?: LessonModule[];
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

export interface LessonGrammarPoint {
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

export interface Deconstruction {
    vocabulary: LessonVocabulary[];
    grammarHacks?: GrammarHack[];
}

export interface LessonModule {
    title: string;
    duration: string;
    objectives: string[];

    // Phase 1: Immersion
    immersion?: Immersion;

    // Phase 2: Deconstruction
    deconstruction?: Deconstruction;

    // Legacy / Flat Accessors (maintained for compatibility where possible)
    dialogue?: DialogueLine[];
    vocabulary: LessonVocabulary[];

    grammarPoints: LessonGrammarPoint[];
    culturalInsight?: string;
    practicalTask?: string;
    quiz: LessonQuiz[];
}

export interface AppState {
    studySets: StudySet[];
    activeSetId: string | null;
}

// ==========================================
// NEW HACKER GRAMMAR MODULE SCHEMA
// ==========================================

export interface HackerGrammarScenario {
    actor: string;
    line: string;
    reaction: string;
    analysis: string;
}

export interface HackerGrammarHook {
    description: string;
    scenarios: HackerGrammarScenario[];
}

export interface HackerGrammarInductiveExample {
    context: string;
    sentence: string;
    translation: string;
    logic_tag: string;
}

export interface HackerGrammarInductive {
    description: string;
    examples: HackerGrammarInductiveExample[];
}

export interface HackerGrammarTool {
    name: string;
    structure_formula: string;
    usage_scenario: string;
    example: string;
}

export interface HackerGrammarToolbox {
    description: string;
    tool_1: HackerGrammarTool;
    tool_2: HackerGrammarTool;
    tool_3?: HackerGrammarTool;
    tool_4?: HackerGrammarTool;
    tool_5?: HackerGrammarTool;
}

export interface HackerGrammarMorphologyExample {
    word: string;
    translation: string;
    morphology_breakdown: string; // Or breakdown array if implied, but prompt says "break them down"
    insight: string;
}

export interface HackerGrammarMorphology {
    description: string;
    examples: HackerGrammarMorphologyExample[];
}

export interface HackerGrammarContrastive {
    description: string;
    pitfall_explanation: string;
    correction_strategy: string;
}

export interface HackerGrammarPracticeItem {
    prompt: string;
    correct_answer: string;
    reasoning: string;
}

export interface HackerGrammarPractice {
    type: string;
    instruction: string;
    items: HackerGrammarPracticeItem[];
}

export interface HackerGrammarPedagogy {
    hook: HackerGrammarHook;
    inductive_discovery: HackerGrammarInductive;
    the_toolbox: HackerGrammarToolbox;
    morphology_focus: HackerGrammarMorphology;
    contrastive_analysis: HackerGrammarContrastive;
    interactive_practice: HackerGrammarPractice;
}

export interface HackerGrammarLesson {
    topic_id: string;
    title: string;
    target_language: string;
    difficulty: string;
    pedagogy: HackerGrammarPedagogy;
}
