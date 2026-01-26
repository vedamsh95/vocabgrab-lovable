import React, { useState } from 'react';
import { HelpCircle, X, Key, Mic, Sparkles, BookOpen, Layers, Dumbbell, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export type HelpFeature =
    | 'dashboard'
    | 'vocab'
    | 'flashcards'
    | 'practice'
    | 'roleplay'
    | 'prosody'
    | 'library'
    | 'import'
    | 'reading'
    | 'grammar'
    | 'studio';

interface HelpContent {
    title: string;
    icon: React.ElementType;
    steps: { title: string; description: string; warning?: string }[];
    tips?: string[];
}

const HELP_DATA: Record<HelpFeature, HelpContent> = {
    dashboard: {
        title: 'Dashboard Guide',
        icon: Sparkles,
        steps: [
            { title: 'Smart Focus', description: 'The large central tile is your "Next Step". It intelligently suggests the best activity based on your recent progress.' },
            { title: 'Track Progress', description: 'Swipe the stats slider at the top to view your daily Streak, total XP, and Words Learned.' },
            { title: 'Quick Navigation', description: 'Use the "Quick Actions" carousel to jump directly to specific modes like Flashcards or Roleplay.' }
        ],
        tips: ['Click the settings icon on the Quick Actions tile to customize which shortcuts appear first.']
    },
    vocab: {
        title: 'Vocabulary Manager',
        icon: BookOpen,
        steps: [
            { title: 'Browse Words', description: 'View all words in your current study set. Click the speaker icon to hear pronunciation.' },
            { title: 'Detailed View', description: 'Click on any row to expand it. You will see example sentences, grammar tips, and morphological breakdowns.' },
            { title: 'Search', description: 'Use the search bar to find specific words by their target language or translation.' }
        ],
        tips: ['Use the "Import" page to add more vocabulary sets using AI or JSON.']
    },
    flashcards: {
        title: 'Flashcards Guide',
        icon: Layers,
        steps: [
            { title: 'Study Mode', description: 'Test your memory! Click the card to flip it and reveal the answer.' },
            { title: 'Self-Rating', description: 'After flipping, rate your knowledge (Incorrect/Correct). This schedules the card for future review.' },
            { title: 'Audio Support', description: 'Click the speaker icon on either side of the card to hear the word spoken.' }
        ],
        tips: ['Use keyboard shortcuts: SPACE to flip, 1 for Incorrect, 2 for Correct.']
    },
    practice: {
        title: 'Practice Arena',
        icon: Dumbbell,
        steps: [
            { title: 'Select Exercise', description: 'Choose between "Fill in Blanks", "Multiple Choice", or "Speed Match" from the tabs.' },
            { title: 'Complete Questions', description: 'Answer the questions to earn XP. The system adapts to your skill level.' },
            { title: 'Smart Feedback', description: 'If you get an answer wrong, the AI provides a detailed explanation of why.' }
        ],
        tips: ['Try "Sentence Builder" mode to practice word order and grammar structure.']
    },
    roleplay: {
        title: 'AI Roleplay Arena',
        icon: Mic,
        steps: [
            { title: 'Choose Scenario', description: 'Select a real-world scenario (e.g., "Ordering Coffee") and a social tone (Formal/Casual).' },
            { title: 'Start Chat', description: 'Type your message or use the Microphone to speak. The AI will reply in character.' },
            { title: 'Voice Mode', description: 'Toggle the Speaker icon to enable "Hands-Free" mode. The AI will speak its replies automatically.' }
        ],
        tips: [
            'REQUIRED: You must add a Groq API Key in Settings to use the Microphone (Speech-to-Text).',
            'The AI adapts its vocabulary to your level. Ask it to "simplify" if it gets too hard.'
        ]
    },
    prosody: {
        title: 'Prosody Lab',
        icon: Mic,
        steps: [
            { title: 'Listen & Repeat', description: 'Listen to the target sentence, then tap the Mic button to record yourself.' },
            { title: 'Vibe Check', description: 'The AI analyzes your rhythm and flow, giving you a match score (0-100%).' },
            { title: 'Magic Mirror', description: 'Playback your own recording to compare it with the native speaker.' }
        ],
        tips: [
            'REQUIRED: A Groq API Key is needed for the high-accuracy Whisper transcription.',
            'Focus on matching the speed and intonation of the speaker.'
        ]
    },
    library: {
        title: 'Library Management',
        icon: Layers,
        steps: [
            { title: 'Tabs', description: 'Switch between "Study Sets" (Individual) and "Grouped Study Sets" (Collections) using the tabs at the top.' },
            { title: 'Create Collection', description: 'In "Study Sets" mode, select multiple sets using the checkboxes. A blue "Grouped Study Sets" button will appear. Click it to create a new merged set.' },
            { title: 'Active Set', description: 'Click on any set to make it "Active". All practice modes (Cards, Roleplay, etc.) will focus on this content.' }
        ],
        tips: ['Groups are perfect for combining "Week 1" and "Week 2" content into a "Midterm Review".', 'You can export your collections just like regular sets!']
    },
    import: {
        title: 'Import Studio',
        icon: Upload,
        steps: [
            { title: 'AI Generator', description: 'The easiest way to start. Enter a topic (e.g., "German Food") and your Gemini API Key.' },
            { title: 'JSON Import', description: 'For advanced users. Paste JSON content generated by ChatGPT or other tools.' },
            { title: 'Save to Library', description: 'Review the generated content and click "Import" to save it to your library.' }
        ],
        tips: ['Get a free Gemini API Key from Google AI Studio to use the generator unlimited times.']
    },
    reading: {
        title: 'Reading Lounge',
        icon: BookOpen,
        steps: [
            { title: 'Interactive Reading', description: 'Read stories or conversations. Click the "Listen" button to hear native audio.' },
            { title: 'Instant Translation', description: 'Click ANY word to see its translation and grammatical role.' },
            { title: 'X-Ray Mode', description: 'Toggle "X-Ray" to color-code the sentence structure (Subject=Blue, Verb=Red, etc.).' }
        ],
        tips: ['Use "Sentence Mode" to focus on one phrase at a time, or "Word Mode" to explore individual vocabulary.']
    },
    grammar: {
        title: 'Grammar Lab',
        icon: BookOpen,
        steps: [
            { title: 'Learn by Example', description: 'We show you examples first (Inductive Learning) so you can spot the pattern yourself.' },
            { title: 'The Rules', description: 'Check the "Rules" tab for clear explanations of the grammar logic.' },
            { title: 'Interactive Practice', description: 'Use the "Practice" tab to test your understanding with quizzes.' }
        ],
        tips: ['Look out for the "Common Pitfalls" section to avoid mistakes that other learners often make.']
    },
    studio: {
        title: 'Vocabulary Studio',
        icon: Layers,
        steps: [
            { title: 'Unified Learning', description: 'Access Lexicon, Flashcards, and Practice Arena all in one place using the tabs.' },
            { title: 'Lexicon', description: 'Browse and Manage your words. Click any row for deep details.' },
            { title: 'Flashcards & Arena', description: 'Internalize words with Spaced Repetition cards, then master them with Arena drills.' }
        ],
        tips: ['The studio remembers which tab you were on, so you can pick up where you left off.']
    }
};

interface HelpButtonProps {
    feature: HelpFeature;
    className?: string;
}

const HelpButton: React.FC<HelpButtonProps> = ({ feature, className = '' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const content = HELP_DATA[feature];

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className={`p-2 rounded-full bg-bg-elevated hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors ${className}`}
                title="How to use this feature"
            >
                <HelpCircle size={20} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-bg-overlay backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 0 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 0 }}
                            className="w-full max-w-lg bg-bg-elevated border border-border-default rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-border-subtle flex items-center justify-between bg-bg-surface">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-primary-muted text-primary">
                                        {/* @ts-ignore */}
                                        <content.icon size={20} />
                                    </div>
                                    <h2 className="text-xl font-bold text-text-primary">{content.title}</h2>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 rounded-lg hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                                <div className="space-y-4">
                                    {content.steps.map((step, index) => (
                                        <div key={index} className="flex gap-4">
                                            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-muted text-primary flex items-center justify-center text-xs font-bold mt-0.5">
                                                {index + 1}
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-bold text-text-primary mb-1">{step.title}</h3>
                                                <p className="text-sm text-text-muted leading-relaxed">
                                                    {step.description}
                                                </p>
                                                {step.warning && (
                                                    <div className="mt-2 p-2 rounded bg-error-muted border border-error-border text-xs text-error flex items-start gap-2">
                                                        <Key size={12} className="mt-0.5 shrink-0" />
                                                        {step.warning}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {content.tips && (
                                    <div className="p-4 rounded-xl bg-info-muted border border-info-border">
                                        <h4 className="text-xs font-bold text-info uppercase tracking-wider mb-2 flex items-center gap-2">
                                            <Sparkles size={12} /> Pro Tips
                                        </h4>
                                        <ul className="space-y-2">
                                            {content.tips.map((tip, i) => (
                                                <li key={i} className="text-xs text-info flex items-start gap-2">
                                                    <span className="w-1 h-1 rounded-full bg-info mt-1.5 shrink-0" />
                                                    {tip}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-4 border-t border-border-subtle bg-bg-base flex justify-end">
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="btn-secondary px-4 py-2 text-sm"
                                >
                                    Got it
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default HelpButton;
