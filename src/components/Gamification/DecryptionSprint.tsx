import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, Zap, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { clsx } from 'clsx';
import confetti from 'canvas-confetti';

interface SprintItem {
    prompt: string;
    correct_answer: string;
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
    const [score, setScore] = useState(0); // Simple correct count for now, or speed bonus?
    const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

    // Parsing the item: The prompts usually have a blank or an error.
    // Ideally, for sprint mode, we want a simple choice or tap.
    // For now, let's assume valid "Fill in the blank" or "Correction" style.
    // If prompt has "___", it's fill in blank.
    // If prompt is a full sentence, maybe it's "Spot the Error"? 
    // Let's keep it simple: Show Prompt, Show Correct Answer + Distractor?
    // Actually, schema `items` just has prompt/correct/reasoning. 
    // We'll treat it as a "Recall" or "Type" exercise?
    // OR: "True/False" if we had that data.
    // Given current data structure, let's make it a "Speed Read":
    // "Is this Correct?" (But we need distraction data).
    // Fallback: Just show the prompt and reveal the answer? No, that's not a game.
    // Let's assume we can generate a distractor on the fly or just use "Recall" mode where they tap "I Know It".
    // BETTER: If it's "Decryption Sprint", let's make it "Spot the Error".
    // We display the prompt. They have to click the ERROR. 
    // BUT we don't have error indices.
    // FALLBACK SCHEME: Multi-choice if we have options (we don't in basic schema).
    // Let's use the `correct_answer` as a "Key". 
    // We will show the Prompt. The user has to TYPE the answer? Too slow.
    // We will show the Prompt (with a gap). The User has 3 options (1 correct, 2 dummies).
    // We need dummies. 
    // STRATEGY: Mixed Mode.
    // If prompt has "___", it's a gap fill. We need distractors.
    // Since we don't have distractors in the schema, we will strictly rely on `items` structure.
    // If we only have `correct_answer`, we might need to fake distractors or just asking for "Mental Verification".
    // REVISION: The schema has `items: { prompt, correct_answer }`.
    // Let's make it a "Rapid Typing" or "Flashcard" style if no distractors.
    // OR: Just verification. "True/False". 
    // Let's stick to "Flash Reveal" for MVP of Sprint if data is thin.
    // WAIT, SOTA Plan said: "Click the Error".
    // I will implementation a "Mock Distractor" system if needed, 
    // OR better: The "Prompt" IS the broken sentence. The "Correct Answer" IS the fix.
    // User clicks "Fix". 
    // Let's implementation a simple "Review" card for speed.
    // "Reading..." -> "Fixed!"

    // ACTUALLY, BEST APPROACH for MVP given data: 
    // Show Prompt. User must click "Hack" button. 
    // Then show Reasoning. User rates "I knew it" (Green) or "Missed" (Red).
    // Speed SRS.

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

    const handleChoice = (isCorrect: boolean) => {
        if (isCorrect) {
            setScore(s => s + 1);
            setFeedback('correct');
            // Bonus time?
            // setTimeLeft(t => t + 1); 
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
        }, 500);
    };

    const formatTime = (t: number) => t.toFixed(1);

    const currentItem = items[currentIndex];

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
            <div className="flex justify-between items-center mb-8 border-b border-red-500/20 pb-4">
                <div className="flex items-center gap-2 text-red-500 font-mono">
                    <Timer size={20} />
                    <span className="text-2xl font-bold">{formatTime(timeLeft)}s</span>
                </div>
                <div className="flex gap-1">
                    {items.map((_, i) => (
                        <div
                            key={i}
                            className={clsx(
                                "w-2 h-2 rounded-full",
                                i < currentIndex ? "bg-red-500" : i === currentIndex ? "bg-white animate-pulse" : "bg-white/10"
                            )}
                        />
                    ))}
                </div>
                <div className="text-xs font-mono text-red-400/70 uppercase">
                    DEFCON 1
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col items-center justify-center relative">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        className="w-full text-center"
                    >
                        <h4 className="text-slate-400 text-xs font-mono uppercase mb-4 tracking-widest">
                            LOGIC FRAGMENT {currentIndex + 1}
                        </h4>
                        <div className="text-2xl md:text-3xl font-bold text-white mb-8 leading-snug">
                            {currentItem.prompt.replace(currentItem.correct_answer, '___')}
                        </div>

                        {/* Speed Options - Since we lack distractors, we do a Recall Check */}
                        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                            {/* Fake options for visual - in a real app we'd generate weak distractors */}
                            {/* For now, let's just show the ANSWER concealed? No, that's not fun. */}
                            {/* Let's show the Answer and a 'Wrong' option (randomly generated or hardcoded 'False Logic')? */}
                            {/* We don't have false logic. */}
                            {/* OK, fallback: Simple "Self-Verify" Card. */}
                            {/* Show "Reveal". User taps "I knew it" or "Failed". */}

                            <button
                                onClick={() => handleChoice(false)}
                                className="p-4 rounded-xl border border-red-500/30 hover:bg-red-500/10 text-red-400 flex flex-col items-center gap-2 transition-all"
                            >
                                <XCircle size={24} />
                                <span className="text-xs font-mono uppercase">Unclear</span>
                            </button>
                            <button
                                onClick={() => handleChoice(true)}
                                className="p-4 rounded-xl border border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-400 flex flex-col items-center gap-2 transition-all"
                            >
                                <CheckCircle size={24} />
                                <span className="text-xs font-mono uppercase">Correct Link</span>
                            </button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Feedback Overlay */}
            <AnimatePresence>
                {feedback && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex items-center justify-center bg-black/80 z-20 backdrop-blur-sm"
                    >
                        {feedback === 'correct' ? (
                            <Zap size={80} className="text-emerald-500 drop-shadow-[0_0_30px_rgba(16,185,129,0.8)]" strokeWidth={1} />
                        ) : (
                            <AlertTriangle size={80} className="text-red-500 drop-shadow-[0_0_30px_rgba(220,38,38,0.8)]" strokeWidth={1} />
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default DecryptionSprint;
