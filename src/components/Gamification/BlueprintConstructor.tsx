import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, BrainCircuit, Activity, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import type { BlueprintConstructorPhase, BlueprintConstructorBlueprint } from '../../types/schema';

interface BlueprintConstructorProps {
    data: BlueprintConstructorPhase;
    onComplete?: () => void;
}

export const BlueprintConstructor: React.FC<BlueprintConstructorProps> = ({ data, onComplete }) => {
    const [stage, setStage] = useState<'intro' | 'exercises'>('intro');
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
    const [revealedIds, setRevealedIds] = useState<string[]>([]);

    const currentExercise = data.exercises?.[currentExerciseIndex];

    const shuffledBlueprints = useMemo(() => {
        if (!currentExercise?.blueprints) return [];
        return [...currentExercise.blueprints].sort(() => Math.random() - 0.5);
    }, [currentExerciseIndex, currentExercise]);

    const handleSelect = (blueprint: BlueprintConstructorBlueprint) => {
        if (revealedIds.includes(blueprint.id)) return;
        setRevealedIds(prev => [...prev, blueprint.id]);
    };

    const handleNext = () => {
        if (currentExerciseIndex < (data.exercises?.length || 0) - 1) {
            setCurrentExerciseIndex(prev => prev + 1);
            setRevealedIds([]);
        } else if (onComplete) {
            onComplete();
        }
    };

    if (stage === 'intro') {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl mx-auto flex flex-col space-y-6"
            >
                <div className="bg-slate-900/50 dark:bg-slate-800/50 rounded-2xl p-8 border border-indigo-500/20 shadow-lg relative overflow-hidden text-center">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    <div className="flex justify-center mb-6">
                        <div className="p-4 bg-indigo-500/20 rounded-2xl text-indigo-400">
                            <BrainCircuit className="w-10 h-10" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Phase 1: Blueprint Constructor</h2>
                    <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
                        {data.introduction}
                    </p>
                    <button
                        onClick={() => setStage('exercises')}
                        className="inline-flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
                    >
                        <span>Start Construction ({data.exercises?.length || 0} stages)</span>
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
                <span>Mission {currentExerciseIndex + 1} of {data.exercises?.length}</span>
                <span className="text-indigo-400">Blueprint Selector Active</span>
            </div>

            {/* Header / Scenario Goal */}
            <div className="bg-slate-900/50 dark:bg-slate-800/50 rounded-2xl p-6 border border-indigo-500/20 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                        <Activity className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold tracking-widest text-indigo-400 uppercase">Communication Goal</h3>
                </div>
                <p className="text-xl md:text-2xl font-medium text-slate-800 dark:text-slate-100 leading-snug">
                    {currentExercise.scenario_goal}
                </p>
            </div>

            {/* Blueprints Selection */}
            <div className="flex flex-col space-y-3">
                {shuffledBlueprints.map((blueprint) => {
                    const isRevealed = revealedIds.includes(blueprint.id);
                    const showFeedback = isRevealed;

                    return (
                        <motion.button
                            key={blueprint.id}
                            whileHover={!isRevealed ? { scale: 1.01 } : {}}
                            whileTap={!isRevealed ? { scale: 0.98 } : {}}
                            onClick={() => handleSelect(blueprint)}
                            className={clsx(
                                "relative w-full text-left p-5 rounded-xl border transition-all duration-300 flex flex-col gap-3",
                                isRevealed
                                    ? blueprint.is_correct
                                        ? "bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/20"
                                        : "bg-rose-500/10 border-rose-500/50"
                                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 hover:shadow-indigo-500/10 shadow-sm"
                            )}
                        >
                            <div className="flex flex-col w-full gap-2">
                                <div className="flex items-center justify-between w-full">
                                    <h4 className={clsx(
                                        "font-bold text-lg md:text-xl",
                                        isRevealed && blueprint.is_correct ? "text-emerald-700 dark:text-emerald-400" :
                                            isRevealed && !blueprint.is_correct ? "text-rose-700 dark:text-rose-400" :
                                                "text-slate-800 dark:text-slate-100"
                                    )}>
                                        {blueprint.name || `Strategy ${blueprint.id}`}
                                    </h4>

                                    {showFeedback && (
                                        <motion.div
                                            initial={{ scale: 0, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            className="shrink-0 ml-4"
                                        >
                                            {blueprint.is_correct ? (
                                                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                                            ) : (
                                                <XCircle className="w-6 h-6 text-rose-500" />
                                            )}
                                        </motion.div>
                                    )}
                                </div>

                                <div className="flex items-center justify-between w-full">
                                    <code className={clsx(
                                        "px-3 py-1.5 rounded-md text-sm md:text-base font-mono font-medium tracking-tight",
                                        isRevealed && blueprint.is_correct
                                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                                            : isRevealed && !blueprint.is_correct
                                                ? "bg-rose-500/20 text-rose-700 dark:text-rose-300"
                                                : "bg-slate-100 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300"
                                    )}>
                                        {blueprint.structure_formula}
                                    </code>
                                </div>
                            </div>

                            {/* Example Sentence Preview */}
                            <div>
                                <div className="text-sm md:text-base text-slate-600 dark:text-slate-400 italic">
                                    "{blueprint.example_sentence}"
                                </div>
                                {blueprint.translation && (
                                    <div className="text-sm md:text-base text-slate-500 dark:text-slate-500 mt-1">
                                        {blueprint.translation}
                                    </div>
                                )}
                            </div>

                            {/* X-Ray Feedback Expansion */}
                            <AnimatePresence>
                                {showFeedback && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                        animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
                                        exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className={clsx(
                                            "p-4 rounded-lg text-sm md:text-base border-t",
                                            blueprint.is_correct
                                                ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200 border-emerald-500/20"
                                                : "bg-rose-50 dark:bg-rose-900/20 text-rose-800 dark:text-rose-200 border-rose-500/20"
                                        )}>
                                            <div className="flex items-start gap-2">
                                                <Activity className={clsx("w-5 h-5 mt-0.5 shrink-0", blueprint.is_correct ? "text-emerald-500" : "text-rose-500")} />
                                                <div>
                                                    <span className="font-bold block mb-1">
                                                        {blueprint.is_correct ? "Structural Integrity Confirmed" : "X-Ray Analysis: Structure Failed"}
                                                    </span>
                                                    {blueprint.explanation_xray}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    );
                })}
            </div>

            {/* Next Button */}
            <AnimatePresence>
                {revealedIds.some(id => shuffledBlueprints.find(b => b.id === id)?.is_correct) && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex justify-end pt-4"
                    >
                        <button
                            onClick={handleNext}
                            className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/20"
                        >
                            <span>{currentExerciseIndex < (data.exercises?.length || 0) - 1 ? 'Next Mission' : 'Complete Phase'}</span>
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BlueprintConstructor;
