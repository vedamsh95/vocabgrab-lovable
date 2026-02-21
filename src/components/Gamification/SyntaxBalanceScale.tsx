import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2Off, Scale, CheckCircle, ArrowRight, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import type { SyntaxBalanceScalePhase } from '../../types/schema';

interface SyntaxBalanceScaleProps {
    data: SyntaxBalanceScalePhase;
    onComplete?: () => void;
}

export const SyntaxBalanceScale: React.FC<SyntaxBalanceScaleProps> = ({ data, onComplete }) => {
    const [stage, setStage] = useState<'intro' | 'exercises'>('intro');
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
    const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);

    const currentExercise = data.exercises?.[currentExerciseIndex];
    const currentSentence = currentExercise?.sentences?.[currentSentenceIndex];

    const correctOrder = useMemo(() => {
        if (!currentSentence) return [];
        return currentSentence.chunks.map((c, i) => ({ ...c, correctIndex: i }));
    }, [currentSentence]);

    const [pool, setPool] = useState<typeof correctOrder>([]);
    const [slots, setSlots] = useState<(typeof correctOrder[0] | null)[]>([]);
    const [status, setStatus] = useState<'IDLE' | 'SUCCESS'>('IDLE');

    useEffect(() => {
        if (currentSentence) resetGame();
    }, [currentExerciseIndex, currentSentenceIndex, currentSentence]);

    const resetGame = () => {
        if (!currentSentence) return;
        setSlots(new Array(currentSentence.chunks.length).fill(null));
        setPool([...correctOrder].sort(() => Math.random() - 0.5));
        setStatus('IDLE');
    };

    const handleSlotClick = (index: number) => {
        if (status === 'SUCCESS') return;
        const chunk = slots[index];
        if (!chunk) return;

        const newSlots = [...slots];
        newSlots[index] = null;
        setSlots(newSlots);
        setPool((prev) => [...prev, chunk]);
    };

    const handlePoolClick = (chunk: typeof correctOrder[0]) => {
        if (status === 'SUCCESS') return;
        const firstEmptyIndex = slots.findIndex((s) => s === null);
        if (firstEmptyIndex === -1) return;

        const newSlots = [...slots];
        newSlots[firstEmptyIndex] = chunk;
        setSlots(newSlots);
        setPool((prev) => prev.filter((c) => c.id !== chunk.id));

        if (newSlots.every((s) => s !== null)) {
            checkSolution(newSlots as typeof correctOrder);
        }
    };

    const checkSolution = (completedSlots: typeof correctOrder) => {
        const isCorrect = completedSlots.every((chunk, i) => chunk.correctIndex === i);
        if (isCorrect) {
            setStatus('SUCCESS');
        }
    };

    const handleReveal = () => {
        setSlots([...correctOrder]);
        setPool([]);
        setStatus('SUCCESS');
    };

    const isBoardFull = slots.length > 0 && slots.every(s => s !== null);

    if (stage === 'intro') {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl mx-auto flex flex-col space-y-6"
            >
                <div className="bg-slate-900/50 dark:bg-slate-800/50 rounded-2xl p-8 border border-cyan-500/20 shadow-lg relative overflow-hidden text-center">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    <div className="flex justify-center mb-6">
                        <div className="p-4 bg-cyan-500/20 rounded-2xl text-cyan-400">
                            <Scale className="w-10 h-10" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Phase 2: Syntax Balance Scale</h2>
                    <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
                        {data.introduction}
                    </p>
                    <button
                        onClick={() => setStage('exercises')}
                        className="inline-flex items-center gap-2 px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
                    >
                        <span>Start Assembly ({data.exercises?.length || 0} stages)</span>
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>
            </motion.div>
        );
    }

    if (!currentExercise) return null;

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
            {/* Progress Indicator */}
            <div className="flex justify-between items-center text-sm font-bold text-slate-400 uppercase tracking-wider px-2">
                <span>Mission {currentExerciseIndex + 1} of {data.exercises?.length} </span>
                <span className="text-cyan-400">Variant {currentSentenceIndex + 1} of {currentExercise.sentences?.length}</span>
            </div>

            {/* Header / Intro */}
            <div className="bg-slate-900/50 dark:bg-slate-800/50 rounded-2xl p-6 border border-cyan-500/20 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">
                            <Scale className="w-5 h-5" />
                        </div>
                        <h3 className="text-sm font-bold tracking-widest text-cyan-400 uppercase">Target Meaning</h3>
                    </div>
                    <div className="text-xs font-mono px-2 py-1 bg-slate-800 rounded text-slate-300 border border-slate-700">
                        {currentExercise.pattern_name}
                    </div>
                </div>
                <p className="text-xl md:text-2xl font-medium text-slate-800 dark:text-slate-100 leading-snug">
                    {currentSentence?.translation}
                </p>
                {status === 'SUCCESS' && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-emerald-400 mt-3 font-medium flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" /> Syntactic balance achieved: "{currentSentence?.target_sentence}"
                    </motion.p>
                )}
            </div>

            {/* The Timeline / Slots */}
            <div className="relative w-full p-4 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex justify-between items-center">
                    <span>Assembly Line</span>
                    {status === 'SUCCESS' && <span className="text-emerald-500 flex items-center gap-1"><CheckCircle className="w-4 h-4" /> Balanced</span>}
                </div>

                <div className="flex flex-wrap gap-2 min-h-[60px]">
                    <AnimatePresence>
                        {slots.map((slot, index) => {
                            const isErrorState = isBoardFull && status !== 'SUCCESS';
                            const isWrongPosition = isErrorState && slot && slot.correctIndex !== index;

                            let hasBrokenLink = false;
                            if (isErrorState && slot && slot.dependency_link_id) {
                                hasBrokenLink = true;
                            }

                            return (
                                <motion.div
                                    key={`slot-${index}`}
                                    layout
                                    onClick={() => handleSlotClick(index)}
                                    className={clsx(
                                        "h-12 flex items-center justify-center rounded-lg px-4 text-sm md:text-base font-medium transition-all",
                                        !slot ? "border-2 border-dashed border-slate-300 dark:border-slate-700 bg-transparent flex-1 min-w-[80px]" : "cursor-pointer shadow-sm border",
                                        slot && !isWrongPosition && status !== 'SUCCESS' ? "bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200" : "",
                                        slot && isWrongPosition ? "bg-rose-50 dark:bg-rose-900/30 border-rose-400 text-rose-700 dark:text-rose-300 animate-pulse" : "",
                                        status === 'SUCCESS' && slot ? "bg-emerald-500 border-emerald-600 text-white shadow-emerald-500/20 shadow-lg" : ""
                                    )}
                                >
                                    {slot ? (
                                        <div className="flex items-center gap-2">
                                            {hasBrokenLink && <Link2Off className="w-4 h-4 text-rose-500" />}
                                            {slot.text}
                                        </div>
                                    ) : (
                                        <span className="text-slate-400/80 dark:text-slate-500/80 text-[10px] md:text-xs font-bold uppercase tracking-widest text-center">
                                            {correctOrder[index]?.grammatical_role || `Space ${index + 1}`}
                                        </span>
                                    )}
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            </div>

            {/* Error Feedback */}
            <AnimatePresence>
                {isBoardFull && status !== 'SUCCESS' && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-sm text-rose-500 font-medium text-center"
                    >
                        Magnetic links severed. Syntactic weight is unbalanced. Try again.
                    </motion.div>
                )}
            </AnimatePresence>

            {/* The Pool */}
            <div className="w-full">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex justify-between items-center">
                    <span>Available Fragments</span>
                    {status !== 'SUCCESS' && (
                        <button onClick={handleReveal} className="text-cyan-500 hover:text-cyan-400 flex items-center gap-1 transition-colors">
                            <Zap className="w-4 h-4" /> Reveal Balance
                        </button>
                    )}
                </div>
                <div className="flex flex-wrap gap-3">
                    <AnimatePresence>
                        {pool.map((chunk) => (
                            <motion.button
                                layout
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                key={chunk.id}
                                onClick={() => handlePoolClick(chunk)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-5 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-cyan-400/50 hover:shadow-cyan-500/10 text-slate-800 dark:text-slate-200 font-medium text-sm md:text-base flex flex-col items-center"
                            >
                                <span>{chunk.text}</span>
                                <span className="text-[10px] uppercase tracking-widest text-slate-400 mt-1">{chunk.grammatical_role}</span>
                            </motion.button>
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            {/* Next / Explanation */}
            <AnimatePresence>
                {status === 'SUCCESS' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex flex-col gap-4 pt-4"
                    >
                        {currentSentence?.explanation && (
                            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4 text-cyan-700 dark:text-cyan-300 text-sm md:text-base">
                                <span className="font-bold block mb-1 uppercase tracking-wider text-xs">Architect's Note</span>
                                {currentSentence.explanation}
                            </div>
                        )}
                        <div className="flex justify-end">
                            <button
                                onClick={() => {
                                    if (currentSentenceIndex < (currentExercise.sentences?.length || 0) - 1) {
                                        setCurrentSentenceIndex(prev => prev + 1);
                                    } else if (currentExerciseIndex < (data.exercises?.length || 0) - 1) {
                                        setCurrentExerciseIndex(prev => prev + 1);
                                        setCurrentSentenceIndex(0);
                                    } else if (onComplete) {
                                        onComplete();
                                    }
                                }}
                                className="inline-flex items-center gap-2 px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-cyan-500/20"
                            >
                                <span>
                                    {currentSentenceIndex < (currentExercise.sentences?.length || 0) - 1 ? 'Next Variant' :
                                        (currentExerciseIndex < (data.exercises?.length || 0) - 1 ? 'Next Mission' : 'Complete Phase')}
                                </span>
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SyntaxBalanceScale;
