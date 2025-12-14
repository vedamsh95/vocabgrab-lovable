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
    // Nested Sets
    childSetIds?: string[];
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

// --- REVISED HACKER GRAMMAR SCHEMA (Matching UI) ---

export interface HackerGrammarHook {
    description: string;
    content: string; // The scenario text/dialogue
}

export interface HackerGrammarInductiveExample {
    sentence: string;
    translation: string;
    morphology: { segment: string; color: string; label: string }[];
}

export interface HackerGrammarInductive {
    description: string;
    examples: HackerGrammarInductiveExample[];
}

export interface HackerGrammarDeductive {
    morphology: {
        description: string;
        formula: string;
        exceptions: string[];
    };
    pragmatics: {
        description: string;
        usage_notes: string;
    };
}

export interface HackerGrammarContrastivePitfall {
    incorrect: string;
    correct: string;
    explanation: string;
}

export interface HackerGrammarContrastive {
    description: string;
    common_pitfalls: HackerGrammarContrastivePitfall[];
}

export interface HackerGrammarMorphologyFocusExample {
    word: string;
    translation: string;
    morphology: { segment: string; color: string; label: string }[];
}

export interface HackerGrammarMorphologyFocus {
    description: string;
    examples: HackerGrammarMorphologyFocusExample[];
}

export interface HackerGrammarPedagogy {
    hook: HackerGrammarHook;
    inductive_discovery: HackerGrammarInductive;
    deductive_explanation: HackerGrammarDeductive;
    contrastive_analysis: HackerGrammarContrastive;
    morphology_focus?: HackerGrammarMorphologyFocus;
}

export interface HackerGrammarPracticeExercise {
    type: 'multiple_choice' | 'fill_in_blank' | 'morpheme_builder' | 'sentence_construction';
    question?: string;
    options?: string[];
    correct_answer?: string;
    word?: string; // For morpheme builder
    translation?: string; // For morpheme builder
    segments?: string[]; // For morpheme builder
    hint?: string;
}

export interface HackerGrammarPractice {
    scaffolded_exercises: HackerGrammarPracticeExercise[];
}

export interface HackerGrammarLesson {
    lesson_meta: {
        topic_name: string;
        target_language: string;
        cefr_level: string;
        learning_objective: string;
    };
    pedagogy: HackerGrammarPedagogy;
    practice: HackerGrammarPractice;
}


