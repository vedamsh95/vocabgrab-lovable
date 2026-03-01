import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Zap,
    Target,
    CheckCircle,
    XCircle,
    AlertTriangle,
    ArrowRight,
    Loader2,
    HelpCircle
} from 'lucide-react';
import { clsx } from 'clsx';
import type { BlueprintLesson, RecallPrompt, RecallResult } from '../../types/schema';
import { aiService } from '../../lib/aiService';
import { updateStudySet } from '../../lib/storage';
import TTSButton from '../Common/TTSButton';

interface Phase4FinalTestProps {
    lesson: BlueprintLesson;
    activeSet?: any;
    activePathIndex: number;
    targetLanguage?: string;
}

export const Phase4FinalTest: React.FC<Phase4FinalTestProps> = ({
    lesson,
    activeSet,
    activePathIndex,
    targetLanguage
}) => {
    const isV2 = !!lesson.init_data;
    let targetName = 'Target';
    let archetypeId = '';
    let prompts: RecallPrompt[] = [];

    if (isV2) {
        const preview = lesson.init_data!.archetype_previews[activePathIndex];
        targetName = preview?.name || 'Target';
        archetypeId = preview?.id || '';
        const rawPrompts = lesson.archetype_phases?.[archetypeId]?.recall_prompts;
        prompts = Array.isArray(rawPrompts) ? rawPrompts : (rawPrompts as any)?.schema || [];
    } else {
        const activePath = lesson.specialist_paths?.[activePathIndex];
        targetName = activePath?.archetype?.name || 'Target';
        archetypeId = activePath?.archetype?.id || '';
        const curveballs = activePath?.curveballs || [];
        // Map legacy curveballs to new format for backwards compatibility
        prompts = curveballs.map((c: any) => ({
            situation: c.situation,
            expected_phrase: c.options?.find((o: any) => o.is_correct)?.text || c.options?.[0]?.text || ''
        }));
    }

    const [activePromptIdx, setActivePromptIdx] = useState(0);
    const [userAttempt, setUserAttempt] = useState('');
    const [isEvaluating, setIsEvaluating] = useState(false);

    const phaseData = lesson.archetype_phases?.[archetypeId];
    // To trigger React re-renders while keeping `lesson` as Source of Truth
    const [localResults, setLocalResults] = useState<RecallResult[]>(
        phaseData?.recall_results || []
    );

    const [error, setError] = useState<string | null>(null);

    if (prompts.length === 0) {
        return (
            <div className="p-8 text-center bg-bg-surface border border-border-default rounded-2xl text-text-muted">
                No Final Test data found for this archetype.
            </div>
        );
    }

    const activePrompt = prompts[activePromptIdx];

    const currentAttempts = localResults.filter(r => r.prompt_index === activePromptIdx);
    const hasPerfect = currentAttempts.some(r => r.score === 'perfect');
    const isLocked = currentAttempts.length >= 2 || hasPerfect;

    const completedCount = prompts.filter((_, idx) => {
        const attempts = localResults.filter(r => r.prompt_index === idx);
        return attempts.some(r => r.score === 'perfect') || attempts.length >= 2;
    }).length;
    const isAllComplete = completedCount === prompts.length;

    const handleEvaluate = async () => {
        if (!userAttempt.trim() || isLocked) return;

        setIsEvaluating(true);
        setError(null);

        try {
            const response = await aiService.blueprintQuestion({
                targetLanguage: targetLanguage || 'en',
                nativeLanguage: activeSet?.nativeLanguage || 'en',
                cefrLevel: activeSet?.cefrLevel as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' || 'B1',
                difficulty: activeSet?.difficulty || 'Intermediate',
                subType: 'recall_eval',
                situationDescription: activePrompt.situation,
                expectedPhrase: activePrompt.expected_phrase,
                archetypeContext: archetypeId,
                userAttempt: userAttempt,
            });

            const newResult = { ...response, prompt_index: activePromptIdx, user_attempt: userAttempt } as RecallResult;

            // Persist globally
            if (phaseData) {
                if (!phaseData.recall_results) phaseData.recall_results = [];
                phaseData.recall_results.push(newResult);
                if (activeSet?.userId) {
                    updateStudySet(activeSet, activeSet.userId);
                }
            }

            // Update local to trigger UI change
            setLocalResults(prev => [...prev, newResult]);
            setUserAttempt('');
        } catch (err: any) {
            setError(err.message || 'Failed to evaluate response. Please try again.');
        } finally {
            setIsEvaluating(false);
        }
    };

    const getScoreVisuals = (score: string) => {
        switch (score) {
            case 'perfect':
                return { color: 'text-success', bg: 'bg-success/10', border: 'border-success', icon: CheckCircle };
            case 'close':
                return { color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning', icon: AlertTriangle };
            case 'wrong':
            default:
                return { color: 'text-danger', bg: 'bg-danger/10', border: 'border-danger', icon: XCircle };
        }
    };

    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Header section */}
            <div className="bg-gradient-to-r from-bg-surface-hover to-bg-surface p-6 md:p-8 rounded-3xl border border-border-default shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 text-success">
                    <Zap size={100} />
                </div>
                <div className="relative z-10 flex items-center gap-3 text-success mb-4">
                    <span className="px-3 py-1 bg-success/10 border border-success/20 rounded-full text-xs font-bold uppercase tracking-wider">
                        Phase 4
                    </span>
                    <span className="text-xl md:text-2xl font-bold text-text-primary">
                        The Final Test
                    </span>
                </div>
                <p className="text-text-secondary text-lg leading-relaxed max-w-3xl mb-4 relative z-10">
                    Prove you've mastered the tactical arsenal for <strong className="text-primary">{targetName}</strong>. Provide the exact phrase required for each situation. No hints.
                </p>

                {isAllComplete ? (
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-success/10 border border-success/20 rounded-xl text-success text-sm font-bold relative z-10">
                        <CheckCircle size={16} /> All Tests Cleared
                    </div>
                ) : (
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-success/10 border border-success/20 rounded-xl text-success text-sm font-bold relative z-10">
                        <Target size={16} /> Test {activePromptIdx + 1} of {prompts.length}
                    </div>
                )}
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2">
                {prompts.map((_, idx) => {
                    const promptAttempts = localResults.filter(r => r.prompt_index === idx);
                    const isDone = promptAttempts.some(r => r.score === 'perfect') || promptAttempts.length >= 2;
                    const bestResult = promptAttempts.find(r => r.score === 'perfect') || promptAttempts[promptAttempts.length - 1];
                    const scoreVisuals = isDone && bestResult ? getScoreVisuals(bestResult.score) : null;

                    return (
                        <button
                            key={idx}
                            onClick={() => {
                                setActivePromptIdx(idx);
                                setUserAttempt('');
                                setError(null);
                            }}
                            className={clsx(
                                'px-4 py-2 rounded-xl text-sm font-bold transition-all border flex items-center gap-2',
                                activePromptIdx === idx
                                    ? 'bg-success text-white border-success shadow-md'
                                    : isDone
                                        ? `bg-bg-surface ${scoreVisuals?.color} ${scoreVisuals?.border} bg-opacity-10`
                                        : 'bg-bg-elevated text-text-primary border-border-default hover:border-success/50',
                            )}
                        >
                            {isDone && scoreVisuals ? (
                                <scoreVisuals.icon
                                    size={14}
                                    className={activePromptIdx === idx ? 'text-white' : scoreVisuals.color}
                                />
                            ) : (
                                <span>{idx + 1}.</span>
                            )}
                            Test {idx + 1}
                        </button>
                    );
                })}
            </div>

            {/* Interaction Area */}
            <div className="bg-bg-surface border border-border-default rounded-3xl p-6 md:p-8 space-y-8">

                <div className="bg-bg-elevated border border-border-default rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 text-text-muted">
                        <HelpCircle size={80} />
                    </div>
                    <div className="flex items-center gap-2 text-text-muted mb-2 relative z-10">
                        <HelpCircle size={16} />
                        <span className="text-xs font-bold uppercase tracking-widest">The Situation</span>
                    </div>
                    <p className="text-xl text-text-primary leading-relaxed relative z-10 font-medium">
                        {activePrompt.situation}
                    </p>
                </div>

                {/* Attempt History */}
                {currentAttempts.length > 0 && (
                    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-4">
                            <div className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2 border-b border-border-subtle pb-2">
                                Attempt History
                            </div>
                            {currentAttempts.map((attempt, idx) => {
                                const viz = getScoreVisuals(attempt.score);
                                const Icon = viz.icon;

                                return (
                                    <div key={idx} className="bg-bg-elevated border border-border-default p-4 rounded-2xl relative">
                                        <div className="absolute top-0 right-0 p-3 opacity-20 font-black text-4xl text-text-muted">
                                            #{idx + 1}
                                        </div>
                                        <div className="mb-4 relative z-10 space-y-3">
                                            <div>
                                                <span className="text-[10px] uppercase font-bold text-text-muted block mb-1">You typed:</span>
                                                <p className="text-text-primary text-sm italic font-medium decoration-danger decoration-wavy decoration-2 underline-offset-4">{attempt.user_attempt}</p>
                                            </div>

                                            <div className={clsx("p-4 rounded-2xl border flex items-start gap-4", viz.bg, viz.border)}>
                                                <div className={clsx("p-2 rounded-full bg-bg-surface shadow-sm", viz.color)}>
                                                    <Icon size={20} />
                                                </div>
                                                <div className="space-y-1 flex-1">
                                                    <h3 className={clsx("text-sm font-bold capitalize", viz.color)}>
                                                        {attempt.score === 'perfect' ? 'Flawless Execution!' : attempt.score === 'close' ? 'Almost There' : 'Incorrect'}
                                                    </h3>
                                                    <p className="text-text-primary text-sm font-medium">"{attempt.feedback}"</p>
                                                </div>
                                            </div>
                                        </div>

                                        {attempt.correct_answer && (
                                            <div className="bg-bg-base border border-border-subtle rounded-xl p-4 relative z-10 mt-3 pt-3 border-t">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-success block mb-1">Correct Arsenal Phrase</span>
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                    <p className="text-text-primary text-base font-bold">{attempt.correct_answer}</p>
                                                    <TTSButton text={attempt.correct_answer} language={targetLanguage || 'en'} size="sm" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Next Test Button if not all complete */}
                        {isLocked && !isAllComplete && activePromptIdx < prompts.length - 1 && (
                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={() => {
                                        setActivePromptIdx(prev => prev + 1);
                                        setUserAttempt('');
                                        setError(null);
                                    }}
                                    className="px-8 py-3 bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary border border-border-default font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm"
                                >
                                    Next Test <ArrowRight size={20} />
                                </button>
                            </div>
                        )}
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {!isLocked && !isEvaluating ? (
                        <motion.div
                            key="input-form"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="space-y-4"
                        >
                            <label className="block text-sm font-bold text-text-primary flex items-center gap-2">
                                Recall the target phrase in {targetLanguage}
                                <span className="text-xs text-text-muted font-bold">(Try {currentAttempts.length + 1} / 2)</span>
                            </label>
                            <textarea
                                value={userAttempt}
                                onChange={(e) => setUserAttempt(e.target.value)}
                                placeholder="Type the exact phrase..."
                                className="w-full bg-bg-base border border-border-default rounded-xl p-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-success focus:ring-1 focus:ring-success min-h-[100px] resize-none text-lg font-medium"
                            />
                            {error && <p className="text-sm text-danger font-medium">{error}</p>}

                            <div className="flex justify-end pt-2">
                                <button
                                    onClick={handleEvaluate}
                                    disabled={!userAttempt.trim()}
                                    className="px-8 py-3 bg-success hover:bg-success/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] flex items-center gap-2"
                                >
                                    Submit Answer <ArrowRight size={20} />
                                </button>
                            </div>
                        </motion.div>
                    ) : isEvaluating ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="py-12 flex flex-col items-center justify-center space-y-4"
                        >
                            <Loader2 className="animate-spin text-success" size={32} />
                            <p className="text-text-muted font-medium animate-pulse">Evaluating memory...</p>
                        </motion.div>
                    ) : null}
                </AnimatePresence>
            </div>
        </div>
    );
};
