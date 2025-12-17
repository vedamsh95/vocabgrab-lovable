import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { ArrowRight, Shuffle, CheckCircle2, XCircle } from 'lucide-react';
import { useProgressStore } from '../../store/useProgressStore';
import type { VocabItem } from '../../types/schema';

interface SynthesizerGameProps {
    vocabulary: VocabItem[];
}

interface GameRound {
    originalSentence: string;
    maskedSentence: string[]; // Split by space, target replaced by null
    targetWord: string;
    options: string[]; // 1 correct + 3 disctractors
}

const SynthesizerGame: React.FC<SynthesizerGameProps> = ({ vocabulary }) => {
    const [round, setRound] = useState<GameRound | null>(null);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [status, setStatus] = useState<'playing' | 'correct' | 'incorrect'>('playing');
    const addXP = useProgressStore(state => state.addXP);

    const generateRound = () => {
        // 1. Find candidates (must have example sentence containing the word itself)
        const candidates = vocabulary.filter(v =>
            v.exampleSentence &&
            v.exampleSentence.length > 10 &&
            v.exampleSentence.toLowerCase().includes(v.word.toLowerCase())
        );

        if (candidates.length < 4) return; // Need at least 4 words for distractors

        // 2. Pick target
        const targetItem = candidates[Math.floor(Math.random() * candidates.length)];
        const targetWord = targetItem.word;
        const sentence = targetItem.exampleSentence!;

        // 3. Create Masked Sentence (Simple string replacement for now, robust enough for "games")
        // Note: Regex handles case insensitivity and boundaries to avoid partial matches on substrings
        const parts = sentence.split(new RegExp(`\\b${targetWord}\\b`, 'i'));

        let maskedParts: string[] = [];
        if (parts.length >= 2) {
            maskedParts = [parts[0], '___', parts.slice(1).join(targetWord)];
        } else {
            // Fallback for tricky punctuation or declensions not caught by simple regex
            // Just replace the first occurrence
            const idx = sentence.toLowerCase().indexOf(targetWord.toLowerCase());
            if (idx !== -1) {
                maskedParts = [
                    sentence.substring(0, idx),
                    '___',
                    sentence.substring(idx + targetWord.length)
                ];
            } else {
                return generateRound(); // Retry
            }
        }

        // 4. Pick Distractors
        const distractors = vocabulary
            .filter(v => v.word !== targetWord)
            .sort(() => 0.5 - Math.random())
            .slice(0, 3)
            .map(v => v.word);

        // 5. Build Options
        const options = [targetWord, ...distractors].sort(() => 0.5 - Math.random());

        setRound({
            originalSentence: sentence,
            maskedSentence: maskedParts,
            targetWord: targetWord,
            options: options
        });
        setSelectedOption(null);
        setStatus('playing');
    };

    useEffect(() => {
        generateRound();
    }, [vocabulary]);

    const handleOptionClick = (opt: string) => {
        if (status !== 'playing') return;

        setSelectedOption(opt);

        if (opt.toLowerCase() === round?.targetWord.toLowerCase()) {
            setStatus('correct');
            addXP(15);
        } else {
            setStatus('incorrect');
        }
    };

    if (!round) return <div className="p-10 text-center text-slate-500">Not enough vocabulary data to synthesize.</div>;

    return (
        <div className="max-w-2xl mx-auto flex flex-col items-center">

            {/* The Synthesizer Header */}
            <div className="mb-8 flex items-center gap-2 text-purple-400 opacity-80">
                <Shuffle size={18} />
                <span className="text-xs font-mono uppercase tracking-widest">Context Engine Active</span>
            </div>

            {/* Sentence Display */}
            <div className="w-full glass-card p-8 md:p-12 mb-8 text-center relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 opacity-50" />

                <h3 className="text-2xl md:text-3xl font-medium text-slate-200 leading-relaxed">
                    {round.maskedSentence[0]}
                    <span className={clsx(
                        "inline-block min-w-[100px] border-b-2 px-2 transition-all duration-300 mx-1 font-bold",
                        selectedOption
                            ? status === 'correct'
                                ? "text-emerald-400 border-emerald-500 scale-110"
                                : "text-red-400 border-red-500"
                            : "text-transparent border-purple-500/50 animate-pulse"
                    )}>
                        {selectedOption || round.targetWord}
                    </span>
                    {round.maskedSentence[2]}
                </h3>

                {/* Status Indicator */}
                <div className="absolute bottom-4 left-0 w-full flex justify-center">
                    <AnimatePresence>
                        {status === 'correct' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-emerald-400 font-bold bg-emerald-500/10 px-4 py-1 rounded-full border border-emerald-500/20">
                                <CheckCircle2 size={16} /> Perfect Fit
                            </motion.div>
                        )}
                        {status === 'incorrect' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-red-400 font-bold bg-red-500/10 px-4 py-1 rounded-full border border-red-500/20">
                                <XCircle size={16} /> Syntax Error
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-2 gap-4 w-full">
                {round.options.map((opt, i) => (
                    <button
                        key={i}
                        onClick={() => handleOptionClick(opt)}
                        disabled={status !== 'playing'}
                        className={clsx(
                            "p-4 rounded-xl border text-lg font-medium transition-all transform hover:scale-[1.02] active:scale-95",
                            selectedOption === opt
                                ? status === 'correct'
                                    ? "bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/25"
                                    : "bg-red-500 text-white border-red-500"
                                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-purple-500/50 hover:text-white"
                        )}
                    >
                        {opt}
                    </button>
                ))}
            </div>

            {/* Next Button */}
            <AnimatePresence>
                {status !== 'playing' && (
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={generateRound}
                        className="mt-8 btn-primary px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-2 shadow-lg shadow-purple-500/20"
                    >
                        Next Synthesis <ArrowRight size={18} />
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SynthesizerGame;
