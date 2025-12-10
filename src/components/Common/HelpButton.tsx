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
    | 'grammar';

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
            { title: 'Listen & Repeat', description: 'Listen to the native audio, then hold the Mic button to record yourself repeating it.' },
            { title: 'Visual Feedback', description: 'The app visualizes your pitch and rhythm (Ghost Trace) on top of the native speaker\'s wave.' },
            { title: 'Score', description: 'You get a match score (0-100%) based on how close your intonation was.' }
        ],
        tips: [
            'REQUIRED: A Groq API Key is needed for the high-accuracy Whisper transcription.',
            'Try to match the "shape" of the wave, not just the words.'
        ]
    },
    library: {
        title: 'Library Management',
        icon: Layers,
        steps: [
            { title: 'Active Set', description: 'Click on a study set to make it "Active". All practice modes will use this set.' },
            { title: 'Organize', description: 'Use the "Smart Sort" dropdown to find your most relevant content.' },
            { title: 'Backup Data', description: 'IMPORTANT: Your data is stored in the browser. Use "Export All" frequently to save a backup file to your computer.' }
        ],
        tips: ['You can restore your data on any device by using the "Restore" button and selecting your backup file.']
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
                className={`p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors ${className}`}
                title="How to use this feature"
            >
                <HelpCircle size={20} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="w-full max-w-lg bg-[#0f172a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                                        <content.icon size={20} />
                                    </div>
                                    <h2 className="text-xl font-bold text-white">{content.title}</h2>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                                <div className="space-y-4">
                                    {content.steps.map((step, index) => (
                                        <div key={index} className="flex gap-4">
                                            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold mt-0.5">
                                                {index + 1}
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-bold text-white mb-1">{step.title}</h3>
                                                <p className="text-sm text-slate-400 leading-relaxed">
                                                    {step.description}
                                                </p>
                                                {step.warning && (
                                                    <div className="mt-2 p-2 rounded bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-start gap-2">
                                                        <Key size={12} className="mt-0.5 shrink-0" />
                                                        {step.warning}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {content.tips && (
                                    <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                                            <Sparkles size={12} /> Pro Tips
                                        </h4>
                                        <ul className="space-y-2">
                                            {content.tips.map((tip, i) => (
                                                <li key={i} className="text-xs text-blue-200 flex items-start gap-2">
                                                    <span className="w-1 h-1 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                                                    {tip}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-4 border-t border-white/10 bg-black/20 flex justify-end">
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors"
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
