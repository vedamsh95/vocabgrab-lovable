import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, Zap, AlertTriangle, Brain } from 'lucide-react';
import { clsx } from 'clsx';
import confetti from 'canvas-confetti';

interface SprintItem {
    prompt: string;
    correct_answer: string;
    options?: string[]; // SOTA: Binary Choice
    correct_index?: number;
    reasoning: string;
}

interface DecryptionSprintProps {
    items: SprintItem[];
    onComplete: (score: number) => void;
    timeLimit?: number; // default 30
}

const DecryptionSprint: React.FC<DecryptionSprintProps> = ({ items, onComplete, timeLimit = 30 }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(timeLimit);
    const [isActive, setIsActive] = useState(false);
    const [score, setScore] = useState(0);
    const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

    // Audio/Vibration effects would go here

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 0.1) {
                        handleFinish(score);
                        return 0;
                    }
                    return prev - 0.1;
                });
            }, 100);
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft, score]);

    const handleStart = () => {
        setIsActive(true);
    };

    const handleFinish = (finalScore: number) => {
        setIsActive(false);
        onComplete(finalScore);
        if (finalScore >= items.length * 0.8) {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    };

    const handleChoice = (selectedIndex: number) => {
        const item = items[currentIndex];

        // Determine correctness
        // 1. If correct_index exists, use it.
        // 2. If options exist, check text match against correct_answer.
        // 3. Fallback: If no options, assume button 1 (True) is correct? (Legacy fallback)

        let isCorrect = false;

        if (item.correct_index !== undefined) {
            isCorrect = selectedIndex === item.correct_index;
        } else if (item.options && item.options[selectedIndex]) {
            // Heuristic: Does option match correct_answer?
            isCorrect = item.options[selectedIndex] === item.correct_answer;
        } else {
            // Fallback for boolean choice (0=False, 1=True)
            // This is risky, but assumes "Correct Link" was the second button in old UI.
            isCorrect = selectedIndex === 1;
        }

        if (isCorrect) {
            setScore(s => s + 1);
            setFeedback('correct');
        } else {
            setFeedback('wrong');
            setTimeLeft(t => Math.max(0, t - 2)); // Penalty
        }

        setTimeout(() => {
            setFeedback(null);
            if (currentIndex < items.length - 1) {
                setCurrentIndex(i => i + 1);
            } else {
                handleFinish(score + (isCorrect ? 1 : 0));
            }
        }, 300); // Faster transition for sprint feel
    };

    const formatTime = (t: number) => t.toFixed(1);

    const currentItem = items[currentIndex];

    // Prepare Options
    // If no options provided, generic fallback (shouldn't happen with new prompt)
    const displayOptions = currentItem?.options || ["False Logic", "True Logic"];

    if (!isActive) {
        return (
            <div className="bg-black/40 border border-white/10 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
                <div className="p-4 bg-red-500/10 text-red-500 rounded-full mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                    <Timer size={48} />
                </div>
                <h3 className="text-3xl font-bold text-white mb-2 uppercase tracking-widest font-mono">Decryption Sprint</h3>
                <p className="text-slate-400 mb-8 max-w-md">
                    System requires verification. You have <span className="text-red-400 font-bold">{timeLimit} seconds</span> to decrypt {items.length} logic fragments. Speed is essential.
                </p>
                <button
                    onClick={handleStart}
                    className="group relative px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_40px_rgba(220,38,38,0.6)] uppercase tracking-wider overflow-hidden"
                >
                    <span className="relative z-10 flex items-center gap-2">
                        <Zap size={20} className="fill-white" />
                        Initialize Sprint
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-orange-500 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </button>
            </div>
        );
    }

    return (
        <div className="bg-black/80 border border-red-500/30 rounded-2xl p-6 relative overflow-hidden min-h-[400px] flex flex-col">
            {/* HUD */}
            <div className="flex justify-between items-center mb-6 border-b border-red-500/20 pb-4">
                <div className="flex items-center gap-2 text-red-500 font-mono">
                    <Timer size={20} />
                    <span className="text-2xl font-bold">{formatTime(timeLeft)}s</span>
                </div>
                <div className="flex gap-1">
                    {items.map((_, i) => (
                        <div
                            key={i}
                            className={clsx(
                                "w-2 h-2 rounded-full transition-all duration-300",
                                i < currentIndex ? "bg-emerald-500" : i === currentIndex ? "bg-white animate-pulse scale-125" : "bg-white/10"
                            )}
                        />
                    ))}
                </div>
                <div className="text-xs font-mono text-red-400/70 uppercase">
                    DEFCON 1
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col items-center justify-center relative w-full max-w-2xl mx-auto">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.15 }}
                        className="w-full text-center"
                    >
                        <h4 className="text-emerald-500 text-xs font-mono uppercase mb-4 tracking-widest flex items-center justify-center gap-2">
                            <Brain size={14} />
                            LOGIC FRAGMENT {currentIndex + 1}
                        </h4>

                        {/* The Question / Prompt */}
                        <div className="text-xl md:text-2xl font-medium text-white mb-8 leading-snug min-h-[60px] flex items-center justify-center">
                            {currentItem.prompt.includes('___')
                                ? currentItem.prompt
                                : `"${currentItem.prompt}"`
                            }
                        </div>

                        {/* Binary Options */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                            {displayOptions.map((opt, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleChoice(idx)}
                                    className="p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-emerald-500/50 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)] text-slate-200 transition-all group flex flex-col items-center gap-2 relative overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <span className="text-xs font-mono text-slate-500 mb-1 group-hover:text-emerald-400 transition-colors">OPTION_0{idx + 1}</span>
                                    <span className="text-lg font-bold relative z-10">{opt}</span>
                                </button>
                            ))}
                        </div>

                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Feedback Overlay */}
            <AnimatePresence>
                {feedback && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 flex items-center justify-center bg-black/80 z-20 backdrop-blur-sm"
                    >
                        {feedback === 'correct' ? (
                            <div className="flex flex-col items-center text-emerald-500">
                                <Zap size={80} className="drop-shadow-[0_0_30px_rgba(16,185,129,0.8)] mb-4" strokeWidth={1} />
                                <span className="text-2xl font-bold font-mono tracking-widest uppercase">Decrypted</span>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center text-red-500">
                                <AlertTriangle size={80} className="drop-shadow-[0_0_30px_rgba(220,38,38,0.8)] mb-4" strokeWidth={1} />
                                <span className="text-2xl font-bold font-mono tracking-widest uppercase">Breach</span>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default DecryptionSprint;
