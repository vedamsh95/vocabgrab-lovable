import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, X, Brain, Sparkles, HelpCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { aiService } from '../../lib/aiService';
import type { MicroSituationPrompt, MicroSituationResult, BlueprintLesson } from '../../types/schema';
import { updateStudySet } from '../../lib/storage';
import TTSButton from '../Common/TTSButton';

interface MicroSituationsModalProps {
    isOpen: boolean;
    onClose: () => void;
    situations: MicroSituationPrompt[];
    archetypeId: string;
    targetLanguage: string;
    nativeLanguage: string;
    cefrLevel: string;
    difficulty: string;
    lesson: BlueprintLesson;
    activeSet: any;
}

export const MicroSituationsModal: React.FC<MicroSituationsModalProps> = ({
    isOpen,
    onClose,
    situations,
    archetypeId,
    targetLanguage,
    nativeLanguage,
    cefrLevel,
    difficulty,
    lesson,
    activeSet,
}) => {
    const phaseData = lesson.archetype_phases?.[archetypeId];
    // To trigger React re-renders while keeping `lesson` as Source of Truth
    const [localResults, setLocalResults] = useState<MicroSituationResult[]>(
        phaseData?.micro_situation_results || []
    );

    const [currentIdx, setCurrentIdx] = useState(0);
    const [userAttempt, setUserAttempt] = useState('');
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen || !situations || situations.length === 0) return null;

    const currentSituation = situations[currentIdx] || { scenario_description: '', instruction: '' };
    const currentAttempts = localResults.filter(r => r.prompt_index === currentIdx);
    const hasPerfect = currentAttempts.some(r => r.score === 'perfect');
    const isLocked = currentAttempts.length >= 2 || hasPerfect;

    // We consider the drill complete if they are on the last question AND it is locked.
    const isComplete = currentIdx >= situations.length - 1 && isLocked;

    const handleEvaluate = async () => {
        if (!userAttempt.trim() || isLocked) return;

        setIsEvaluating(true);
        setError(null);

        try {
            const response = await aiService.blueprintQuestion({
                targetLanguage,
                nativeLanguage,
                cefrLevel: cefrLevel as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
                difficulty,
                subType: 'micro_situation',
                situationDescription: currentSituation.scenario_description,
                expectedPhrase: currentSituation.instruction,
                archetypeContext: archetypeId,
                userAttempt: userAttempt,
            });

            const newResult = { ...response, prompt_index: currentIdx } as MicroSituationResult;

            // Persist globally
            if (phaseData) {
                if (!phaseData.micro_situation_results) phaseData.micro_situation_results = [];
                phaseData.micro_situation_results.push(newResult);
                if (activeSet?.userId) {
                    updateStudySet(activeSet, activeSet.userId);
                }
            }

            // Update local to trigger UI change
            setLocalResults(prev => [...prev, newResult]);
            // Clear their input box if they get to try again
            setUserAttempt('');
        } catch (err: any) {
            setError(err.message || 'Failed to evaluate response. Please try again.');
        } finally {
            setIsEvaluating(false);
        }
    };

    const handleNext = () => {
        if (currentIdx < situations.length - 1) {
            setCurrentIdx((prev) => prev + 1);
            setUserAttempt('');
            setError(null);
        }
    };

    const getEfficacyColor = (score: string) => {
        if (score === 'perfect') return 'text-success bg-success/10 border-success/30';
        if (score === 'close') return 'text-warning bg-warning/10 border-warning/30';
        return 'text-danger bg-danger/10 border-danger/30';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-bg-base/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="w-full max-w-2xl bg-bg-surface border border-border-default rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="p-6 border-b border-border-default flex justify-between items-center bg-bg-elevated relative overflow-hidden">
                    <div className="absolute top-0 right-10 p-2 opacity-5 scale-150 rotate-12 text-primary">
                        <Brain size={100} />
                    </div>
                    <div className="flex items-center gap-3 relative z-10">
                        <div className="p-2 bg-primary/10 rounded-xl text-primary font-black">
                            {currentIdx + 1}/{situations.length}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-text-primary">Micro-Situation Drill</h2>
                            <p className="text-sm text-text-muted">Rapid-fire tactical decisions</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-bg-elevated-hover rounded-xl text-text-muted transition-colors relative z-10"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1 space-y-6">
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-bg-base rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-primary"
                            initial={{ width: `${(currentIdx / situations.length) * 100}%` }}
                            animate={{ width: `${((currentIdx + (isLocked ? 1 : 0)) / situations.length) * 100}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIdx}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <div className="bg-bg-elevated border border-border-default rounded-2xl p-6">
                                <div className="flex items-center gap-2 text-text-muted mb-2">
                                    <HelpCircle size={16} />
                                    <span className="text-xs font-bold uppercase tracking-widest">The Situation</span>
                                </div>
                                <p className="text-lg text-text-primary leading-relaxed">
                                    {currentSituation.scenario_description}
                                </p>
                                {currentSituation.instruction && (
                                    <p className="text-sm text-text-muted mt-2 font-medium">
                                        {currentSituation.instruction}
                                    </p>
                                )}
                            </div>

                            {/* Render History of Attempts */}
                            {currentAttempts.length > 0 && (
                                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                                    <div className="space-y-4">
                                        <div className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2 border-b border-border-subtle pb-2">
                                            Attempt History
                                        </div>
                                        {currentAttempts.map((attempt, idx) => (
                                            <div key={idx} className="bg-bg-elevated border border-border-default p-4 rounded-2xl relative">
                                                <div className="absolute top-0 right-0 p-3 opacity-20 font-black text-4xl text-text-muted">
                                                    #{idx + 1}
                                                </div>
                                                <div className="mb-4 relative z-10">
                                                    <span className="text-[10px] uppercase font-bold text-text-muted block mb-1">You said:</span>
                                                    <p className="text-text-primary text-sm italic font-medium">"{attempt.user_attempt}"</p>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4 mb-4 relative z-10">
                                                    <div className={clsx("p-3 rounded-xl border flex flex-col justify-center items-center text-center gap-1", getEfficacyColor(attempt.score))}>
                                                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Score</span>
                                                        <span className="text-lg font-black capitalize">{attempt.score.replace('_', ' ')}</span>
                                                    </div>
                                                    <div className="bg-bg-base border border-border-subtle p-3 rounded-xl flex items-center">
                                                        <p className="text-xs text-text-secondary italic">"{attempt.feedback}"</p>
                                                    </div>
                                                </div>

                                                <div className="bg-bg-base border border-border-subtle rounded-xl p-4 space-y-3 relative z-10">
                                                    {attempt.corrected_phrase && (
                                                        <div>
                                                            <span className="text-[10px] font-bold uppercase tracking-widest text-primary block mb-1">Corrected Phrase</span>
                                                            <div className="flex items-center gap-3">
                                                                <p className="text-text-primary text-sm font-medium">{attempt.corrected_phrase}</p>
                                                                <TTSButton text={attempt.corrected_phrase} language={targetLanguage} />
                                                            </div>
                                                        </div>
                                                    )}

                                                    {attempt.native_hack && (
                                                        <div className="pt-3 border-t border-border-subtle">
                                                            <span className="text-[10px] font-bold uppercase tracking-widest text-success block mb-1">Native Hack</span>
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-base font-bold text-text-primary">{attempt.native_hack}</span>
                                                                <TTSButton text={attempt.native_hack} language={targetLanguage} />
                                                            </div>
                                                            {attempt.native_hack_explanation && (
                                                                <p className="text-[11px] text-text-secondary mt-1">{attempt.native_hack_explanation}</p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Action Buttons inside the sequence */}
                                    {isLocked && !isComplete && (
                                        <button
                                            onClick={handleNext}
                                            className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                                        >
                                            Next Situation <Sparkles size={16} />
                                        </button>
                                    )}
                                    {isComplete && (
                                        <div className="bg-success/10 border border-success/30 rounded-xl p-6 text-center space-y-3">
                                            <div className="w-12 h-12 bg-success/20 text-success rounded-full flex items-center justify-center mx-auto mb-2">
                                                <CheckCircle size={24} />
                                            </div>
                                            <h3 className="text-xl font-bold text-text-primary">Drill Complete!</h3>
                                            <p className="text-sm text-text-secondary">You handled {situations.length} high-pressure micro-situations.</p>
                                            <button onClick={onClose} className="btn-primary mt-4 w-full sm:w-auto px-8 mx-auto flex items-center justify-center">
                                                Return to Arsenal
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {!isLocked && !isEvaluating && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="block text-sm font-bold text-text-primary">
                                            How do you respond? (in {targetLanguage})
                                        </label>
                                        <span className="text-xs text-text-muted font-bold">Try {currentAttempts.length + 1} / 2</span>
                                    </div>
                                    <textarea
                                        value={userAttempt}
                                        onChange={(e) => setUserAttempt(e.target.value)}
                                        placeholder="Type your response or approach here..."
                                        className="w-full bg-bg-base border border-border-default rounded-xl p-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[100px] resize-none"
                                    />
                                    {error && <p className="text-sm text-danger font-medium">{error}</p>}

                                    <button
                                        onClick={handleEvaluate}
                                        disabled={!userAttempt.trim()}
                                        className="w-full btn-primary py-3 flex justify-center items-center gap-2"
                                    >
                                        <Sparkles size={18} /> Evaluate Response
                                    </button>
                                </div>
                            )}

                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};
