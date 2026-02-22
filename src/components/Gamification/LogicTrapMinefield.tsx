import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Crosshair, CheckCircle2, XOctagon, Zap, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import type { CheatCodeContrastive, CheatCodeTrapExercise } from '../../types/schema';

interface LogicTrapMinefieldProps {
    data: CheatCodeContrastive;
    onComplete?: () => void;
}

export const LogicTrapMinefield: React.FC<LogicTrapMinefieldProps> = ({ data, onComplete }) => {
    const [stage, setStage] = useState<'intro' | 'exercises'>('intro');
    const [currentTrapIndex, setCurrentTrapIndex] = useState(0);
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
    const [selection, setSelection] = useState<'trap' | 'solution' | null>(null);

    const traps = data.traps || [];
    const currentTrap = traps[currentTrapIndex];
    // Coerce into an array of exercises (supporting both new array schema and legacy flat schema)
    const currentExercises = useMemo((): CheatCodeTrapExercise[] => {
        if (!currentTrap) return [];
        if (currentTrap.exercises && currentTrap.exercises.length > 0) {
            return currentTrap.exercises;
        }
        if (currentTrap.trap && currentTrap.solution) {
            return [{
                english_thought: currentTrap.solution_translation || '',
                common_trap: currentTrap.trap || '',
                correct_phrase: currentTrap.solution || '',
                mental_pivot: currentTrap.explanation || '',
                ghost_sentence: currentTrap.ghost_sentence || '',
                // Legacy support proxies
                trap: currentTrap.trap || '',
                solution: currentTrap.solution || '',
                solution_translation: currentTrap.solution_translation || '',
                explanation: currentTrap.explanation || ''
            }];
        }
        return [];
    }, [currentTrap]);

    const currentExercise = currentExercises[currentExerciseIndex];

    // Give me 2 randomized buttons (Signal A and Signal B)
    const buttons = useMemo(() => {
        if (!currentExercise) return [];
        const opts = [
            { type: 'trap', text: currentExercise.common_trap || currentExercise.trap },
            { type: 'solution', text: currentExercise.correct_phrase || currentExercise.solution }
        ];
        return opts.sort(() => Math.random() - 0.5);
    }, [currentExercise]);

    const handleSelect = (type: 'trap' | 'solution') => {
        if (selection) return; // Prevent multiple clicks
        setSelection(type);
    };

    const handleNext = () => {
        if (currentExerciseIndex < currentExercises.length - 1) {
            setCurrentExerciseIndex(prev => prev + 1);
        } else if (currentTrapIndex < traps.length - 1) {
            setCurrentTrapIndex(prev => prev + 1);
            setCurrentExerciseIndex(0);
        } else if (onComplete) {
            onComplete();
        }
        setSelection(null);
    };

    if (stage === 'intro') {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl mx-auto flex flex-col space-y-6"
            >
                <div className="bg-slate-900/50 dark:bg-slate-800/50 rounded-2xl p-8 border border-rose-500/20 shadow-lg relative overflow-hidden text-center">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    <div className="flex justify-center mb-6">
                        <div className="p-4 bg-rose-500/20 rounded-2xl text-rose-400">
                            <ShieldAlert className="w-10 h-10" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Phase 4: Logic Minefield</h2>
                    <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
                        {data.introduction || "Your native logic can betray you. You will be presented with a target meaning, and two ways to say it. Your mission: Identify and detonate the literal translation trap before it detonates your fluency."}
                    </p>
                    <button
                        onClick={() => setStage('exercises')}
                        className="inline-flex items-center gap-2 px-8 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
                    >
                        <span>Enter the Minefield ({traps.length} Concepts)</span>
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>
            </motion.div>
        );
    }

    const isSuccess = selection === 'trap';

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
            {/* Progress Indicator */}
            <div className="flex justify-between items-center text-sm font-bold text-slate-400 uppercase tracking-wider px-2">
                <span>Concept {currentTrapIndex + 1} of {traps.length}</span>
                {currentExercises.length > 1 && (
                    <span className="text-rose-400">Mine {currentExerciseIndex + 1} of {currentExercises.length}</span>
                )}
            </div>

            {/* Target Meaning Header */}
            <div className="bg-slate-900/50 dark:bg-slate-800/50 rounded-2xl p-6 border border-rose-500/20 shadow-lg relative overflow-hidden text-center">
                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                <div className="flex items-center justify-center gap-2 mb-3">
                    <Crosshair className="w-5 h-5 text-rose-400" />
                    <h3 className="text-xs font-bold tracking-widest text-rose-400 uppercase">Target Meaning</h3>
                </div>
                <p className="text-xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 leading-snug">
                    "{currentExercise.english_thought || currentExercise.solution_translation}"
                </p>
            </div>

            <div className="text-center md:text-left text-sm font-bold tracking-widest text-slate-500 uppercase">
                Identify the Literal Translation Trap:
            </div>

            {/* The Mines (Buttons) */}
            <div className="flex flex-col md:flex-row gap-4">
                {buttons.map((btn, idx) => {
                    const isRevealedTrap = selection && btn.type === 'trap';
                    const isRevealedSolution = selection && btn.type === 'solution';

                    return (
                        <motion.button
                            key={idx}
                            layout
                            whileHover={!selection ? { scale: 1.02 } : {}}
                            whileTap={!selection ? { scale: 0.98 } : {}}
                            onClick={() => handleSelect(btn.type as 'trap' | 'solution')}
                            className={clsx(
                                "flex-1 relative overflow-hidden rounded-2xl p-6 text-xl md:text-2xl font-bold border-2 transition-all duration-300 min-h-[100px]",
                                !selection ? "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-rose-400/50 hover:bg-rose-50 dark:hover:bg-rose-900/10" :
                                    isRevealedTrap ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-700 dark:text-emerald-400 scale-95 opacity-50 grayscale" :
                                        "bg-rose-600 border-rose-600 text-white shadow-lg shadow-rose-500/20 scale-105 z-10"
                            )}
                        >
                            {/* Glitch Overlay for Trap */}
                            {selection && isRevealedTrap && (
                                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] opacity-20 pointer-events-none mix-blend-overlay"></div>
                            )}

                            <span className={clsx("relative z-10", !selection && "text-slate-700 dark:text-slate-200")}>
                                {btn.text}
                            </span>

                            {/* Icons post-selection */}
                            {selection && isRevealedTrap && (
                                <Zap className="absolute top-4 right-4 w-6 h-6 opacity-50" />
                            )}
                            {selection && isRevealedSolution && (
                                <CheckCircle2 className="absolute top-4 right-4 w-6 h-6 opacity-50" />
                            )}
                        </motion.button>
                    );
                })}
            </div>

            {/* Feedback & Resolution */}
            <AnimatePresence>
                {selection && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={clsx(
                            "rounded-2xl p-6 border shadow-lg mt-4 text-center md:text-left",
                            isSuccess ? "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-500/30" :
                                "bg-rose-50 dark:bg-rose-900/10 border-rose-200 dark:border-rose-500/30"
                        )}
                    >
                        <div className="flex items-center gap-3 mb-4">
                            {isSuccess ? (
                                <div className="p-2 bg-emerald-500/20 rounded-full text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                            ) : (
                                <div className="p-2 bg-rose-500/20 rounded-full text-rose-600 dark:text-rose-400">
                                    <XOctagon className="w-6 h-6" />
                                </div>
                            )}
                            <h4 className={clsx("text-lg font-bold", isSuccess ? "text-emerald-800 dark:text-emerald-300" : "text-rose-800 dark:text-rose-300")}>
                                {isSuccess ? "Trap Detonated Successfully!" : "Native Logic Detonated!"}
                            </h4>
                        </div>

                        <div className="space-y-4">
                            {isSuccess ? (
                                <>
                                    <p className="text-emerald-700 dark:text-emerald-300">
                                        You correctly identified the false logic. Let's analyze why it fails.
                                    </p>
                                    <div className="bg-emerald-100 dark:bg-emerald-800/30 p-4 rounded-xl font-mono text-sm md:text-base text-emerald-800 dark:text-emerald-200 flex flex-col my-4">
                                        <span className="text-xs uppercase tracking-widest block font-bold mb-1 opacity-70">Mental Pivot</span>
                                        {currentExercise.mental_pivot || currentExercise.explanation}
                                    </div>
                                    {currentExercise.ghost_sentence && (
                                        <p className="text-emerald-700 dark:text-emerald-300/80 italic text-sm md:text-base border-l-2 border-emerald-400 pl-4 py-1">
                                            Literal Trap: "{currentExercise.ghost_sentence}"
                                        </p>
                                    )}
                                    {currentTrap.label && (
                                        <div className="mt-4 pt-4 border-t border-emerald-500/20 flex items-center justify-between text-emerald-800/60 dark:text-emerald-400/60 text-xs font-bold uppercase tracking-widest">
                                            <span>Concept Label</span>
                                            <span>{currentTrap.label}</span>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    <p className="text-rose-700 dark:text-rose-300">
                                        You accidentally selected the <strong>correct native phrase</strong> ("{currentExercise.correct_phrase || currentExercise.solution}").
                                        Your brain fell for the logic trap.
                                    </p>
                                    <p className="text-rose-700 dark:text-rose-300/80 italic text-sm md:text-base border-l-2 border-rose-400 pl-4 py-1 mt-4">
                                        {currentExercise.mental_pivot || currentExercise.explanation}
                                    </p>
                                    {currentExercise.ghost_sentence && (
                                        <div className="bg-rose-100 dark:bg-rose-800/30 p-4 rounded-xl font-mono text-sm md:text-base text-rose-800 dark:text-rose-200 flex flex-col mt-4">
                                            <span className="text-xs uppercase tracking-widest block font-bold mb-1 opacity-70">Avoid The Ghost Meaning</span>
                                            "{currentExercise.ghost_sentence}"
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={handleNext}
                                className={clsx(
                                    "inline-flex items-center gap-2 px-6 py-2.5 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg",
                                    isSuccess ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20" : "bg-slate-700 hover:bg-slate-600 shadow-slate-900/20"
                                )}
                            >
                                <span>{currentExerciseIndex < currentExercises.length - 1 ? 'Next Mine' : (currentTrapIndex < traps.length - 1 ? 'Next Concept' : 'Complete Phase')}</span>
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LogicTrapMinefield;
