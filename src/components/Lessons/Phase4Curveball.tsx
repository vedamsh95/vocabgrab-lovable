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
    const curveball = activePath?.curveball;

    const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
    const [isComplete, setIsComplete] = useState(false);

    if (!curveball) {
        return (
            <div className="p-8 text-center bg-bg-surface border border-border-default rounded-2xl text-text-muted">
                No Curveball Scenario found.
            </div>
        );
    }

    const handleSelectOption = (idx: number) => {
        if (isComplete) return; // Prevent changing after submission
        setSelectedOptionIdx(idx);
    };

    const handleSubmit = () => {
        if (selectedOptionIdx !== null) {
            setIsComplete(true);
        }
    };

    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Header section */}
            <div className="bg-gradient-to-r from-bg-surface-hover to-bg-surface p-6 md:p-8 rounded-3xl border border-border-default shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 text-orange-500"><Zap size={100} /></div>
                <div className="relative z-10 flex items-center gap-3 text-orange-500 mb-4">
                    <span className="px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full text-xs font-bold uppercase tracking-wider">
                        Phase 4
                    </span>
                    <span className="text-xl md:text-2xl font-bold text-text-primary">The Curveball</span>
                </div>
                <p className="text-text-secondary text-lg leading-relaxed max-w-3xl mb-4 relative z-10">
                    Just when you think you have control, the situation changes instantly. Adjust your strategy.
                </p>

                <div className="inline-flex items-center gap-2 px-4 py-3 bg-error/10 border border-error/20 rounded-xl text-error text-sm font-bold relative z-10">
                    <ShieldAlert size={18} />
                    <span>Unexpected Move: {curveball.situation}</span>
                </div>
            </div>

            {/* Interaction Area */}
            <div className="bg-bg-surface border border-border-default rounded-3xl p-6 md:p-8 space-y-8">
                <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center gap-2">
                    <Target className="text-orange-500" size={20} /> How do you respond?
                </h3>

                <div className="grid gap-4 md:grid-cols-2">
                    {curveball.options.map((option, idx) => {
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
                                    "text-left p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group flex flex-col h-full",
                                    isSelected && !isComplete ? "bg-bg-elevated border-orange-500 ring-1 ring-orange-500 shadow-md" :
                                        showResult && isCorrect ? "bg-success/10 border-success" :
                                            showResult && !isCorrect ? "bg-error/10 border-error" :
                                                showMissedCorrect ? "bg-success/5 border-success/30 border-dashed" :
                                                    isComplete ? "bg-bg-elevated border-border-subtle opacity-50 grayscale" :
                                                        "bg-bg-elevated border-border-subtle hover:border-orange-500/30 hover:bg-bg-elevated-hover"
                                )}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <span className={clsx(
                                        "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors shrink-0",
                                        isSelected && !isComplete ? "border-orange-500" :
                                            showResult && isCorrect ? "border-success bg-success text-white" :
                                                showResult && !isCorrect ? "border-error bg-error text-white" :
                                                    showMissedCorrect ? "border-success text-success" :
                                                        "border-text-muted/30"
                                    )}>
                                        {isSelected && !isComplete && <div className="w-2.5 h-2.5 bg-orange-500 rounded-full" />}
                                        {showResult && isCorrect && <CheckCircle size={14} />}
                                        {showResult && !isCorrect && <XCircle size={14} />}
                                        {showMissedCorrect && <CheckCircle size={14} />}
                                    </span>
                                </div>

                                <h4 className={clsx(
                                    "text-xl font-medium font-serif italic mb-2",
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
                                            className="mt-auto pt-4 border-t border-border-subtle"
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

                {isComplete && (
                    <div className="flex justify-center pt-8 animate-in fade-in zoom-in duration-500">
                        <div className="px-8 py-4 bg-bg-elevated border border-border-default rounded-2xl text-center shadow-lg">
                            <h3 className="text-xl font-black text-text-primary mb-2">Scenario Survived</h3>
                            <p className="text-text-muted font-medium">You have completed the Conversational Specialist path.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
