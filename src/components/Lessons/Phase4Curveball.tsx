import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Target, CheckCircle, XCircle, AlertTriangle, ArrowRight, ShieldAlert } from 'lucide-react';
import { clsx } from 'clsx';
import type { BlueprintLesson } from '../../types/schema';

interface Phase4CurveballProps {
    lesson: BlueprintLesson;
    activePathIndex: number;
    targetLanguage?: string;
}

export const Phase4Curveball: React.FC<Phase4CurveballProps> = ({ lesson, activePathIndex }) => {
    const activePath = lesson.specialist_paths?.[activePathIndex];
    const curveballs = activePath?.curveballs || [];

    const [activeCurveballIdx, setActiveCurveballIdx] = useState(0);
    const [selectedOptionIndices, setSelectedOptionIndices] = useState<Record<number, number | null>>({});
    const [isCompleteMap, setIsCompleteMap] = useState<Record<number, boolean>>({});

    if (curveballs.length === 0) {
        return (
            <div className="p-8 text-center bg-bg-surface border border-border-default rounded-2xl text-text-muted">
                No Curveball Scenarios found.
            </div>
        );
    }

    const activeCurveball = curveballs[activeCurveballIdx];
    const selectedOptionIdx = selectedOptionIndices[activeCurveballIdx] ?? null;
    const isComplete = !!isCompleteMap[activeCurveballIdx];

    const handleSelectOption = (idx: number) => {
        if (isComplete) return; // Prevent changing after submission
        setSelectedOptionIndices(prev => ({ ...prev, [activeCurveballIdx]: idx }));
    };

    const handleSubmit = () => {
        if (selectedOptionIdx !== null) {
            setIsCompleteMap(prev => ({ ...prev, [activeCurveballIdx]: true }));
        }
    };

    const completedCount = Object.keys(isCompleteMap).length;

    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Header section */}
            <div className="bg-gradient-to-r from-bg-surface-hover to-bg-surface p-6 md:p-8 rounded-3xl border border-border-default shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 text-orange-500"><Zap size={100} /></div>
                <div className="relative z-10 flex items-center gap-3 text-orange-500 mb-4">
                    <span className="px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full text-xs font-bold uppercase tracking-wider">
                        Phase 4
                    </span>
                    <span className="text-xl md:text-2xl font-bold text-text-primary">The Curveball Matches</span>
                </div>
                <p className="text-text-secondary text-lg leading-relaxed max-w-3xl mb-4 relative z-10">
                    Just when you think you have control, the situation changes instantly. Adjust your strategy to survive these 5 boss fights.
                </p>

                {completedCount >= curveballs.length ? (
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-success/10 border border-success/20 rounded-xl text-success text-sm font-bold relative z-10">
                        <CheckCircle size={16} /> All Curveballs Cleared
                    </div>
                ) : (
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-xl text-orange-500 text-sm font-bold relative z-10">
                        <Target size={16} /> {completedCount} / {curveballs.length} Scenarios Cleared
                    </div>
                )}
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2">
                {curveballs.map((_, idx) => {
                    const isDone = !!isCompleteMap[idx];
                    return (
                        <button
                            key={idx}
                            onClick={() => setActiveCurveballIdx(idx)}
                            className={clsx(
                                "px-4 py-2 rounded-xl text-sm font-bold transition-all border flex items-center gap-2",
                                activeCurveballIdx === idx
                                    ? "bg-orange-500 text-white border-orange-500 shadow-md"
                                    : isDone
                                        ? "bg-bg-surface text-text-secondary border-border-default opacity-80"
                                        : "bg-bg-elevated text-text-primary border-border-default hover:border-orange-500/50"
                            )}
                        >
                            {isDone ? <CheckCircle size={14} className={activeCurveballIdx === idx ? "text-white" : "text-success"} /> : <span>{idx + 1}.</span>}
                            Boss Fight {idx + 1}
                        </button>
                    )
                })}
            </div>

            {/* Interaction Area */}
            <div className="bg-bg-surface border border-border-default rounded-3xl p-6 md:p-8 space-y-8">

                <div className="inline-flex items-center gap-3 px-5 py-4 bg-error/10 border border-error/20 rounded-2xl text-error font-medium w-full">
                    <ShieldAlert size={24} className="shrink-0" />
                    <span className="text-lg">Unexpected Move: <strong className="font-bold">{activeCurveball.situation}</strong></span>
                </div>

                <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center gap-2">
                    <Target className="text-orange-500" size={20} /> How do you respond?
                </h3>

                <div className="grid gap-4 md:grid-cols-2">
                    {activeCurveball.options.map((option, idx) => {
                        const isSelected = selectedOptionIdx === idx;
                        const isCorrect = option.is_correct;
                        const showResult = isComplete && isSelected;
                        const showMissedCorrect = isComplete && !isSelected && isCorrect;

                        return (
                            <button
                                key={idx}
                                disabled={isComplete}
                                onClick={() => handleSelectOption(idx)}
                                className={clsx(
                                    "text-left p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden group flex flex-col h-full",
                                    isSelected && !isComplete ? "bg-bg-elevated border-orange-500 ring-1 ring-orange-500 shadow-md" :
                                        showResult && isCorrect ? "bg-success/10 border-success" :
                                            showResult && !isCorrect ? "bg-error/10 border-error" :
                                                showMissedCorrect ? "bg-success/5 border-success/30 border-dashed" :
                                                    isComplete ? "bg-bg-elevated border-border-subtle opacity-50 grayscale" :
                                                        "bg-bg-elevated border-border-subtle hover:border-orange-500/30 hover:bg-bg-elevated-hover"
                                )}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <span className={clsx(
                                        "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0",
                                        isSelected && !isComplete ? "border-orange-500" :
                                            showResult && isCorrect ? "border-success bg-success text-white" :
                                                showResult && !isCorrect ? "border-error bg-error text-white" :
                                                    showMissedCorrect ? "border-success text-success" :
                                                        "border-text-muted/30"
                                    )}>
                                        {isSelected && !isComplete && <div className="w-2 h-2 bg-orange-500 rounded-full" />}
                                        {showResult && isCorrect && <CheckCircle size={12} />}
                                        {showResult && !isCorrect && <XCircle size={12} />}
                                        {showMissedCorrect && <CheckCircle size={12} />}
                                    </span>
                                </div>

                                <h4 className={clsx(
                                    "text-lg font-medium font-serif italic mb-2 flex-grow",
                                    (showResult && isCorrect) || showMissedCorrect ? "text-success" :
                                        showResult && !isCorrect ? "text-error" : "text-text-primary"
                                )}>
                                    "{option.text}"
                                </h4>

                                <p className="text-text-muted text-sm mb-4">
                                    {option.translation}
                                </p>

                                {/* Feedback Reveal */}
                                <AnimatePresence>
                                    {(showResult || showMissedCorrect) && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            className="mt-auto pt-3 border-t border-border-subtle"
                                        >
                                            <div className="flex items-start gap-2">
                                                {isCorrect ? (
                                                    <CheckCircle size={16} className="text-success mt-0.5 shrink-0" />
                                                ) : (
                                                    <AlertTriangle size={16} className="text-error mt-0.5 shrink-0" />
                                                )}
                                                <p className={clsx("text-sm font-medium", isCorrect ? "text-success" : "text-error-light")}>
                                                    {option.feedback}
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </button>
                        );
                    })}
                </div>

                {!isComplete && (
                    <div className="flex justify-end pt-4 animate-in fade-in">
                        <button
                            onClick={handleSubmit}
                            disabled={selectedOptionIdx === null}
                            className="px-8 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)] hover:shadow-[0_0_30px_rgba(249,115,22,0.5)] flex items-center gap-2"
                        >
                            Commit Action <ArrowRight size={20} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
