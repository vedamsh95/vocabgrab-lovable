import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Loader2, Sparkles, X, Brain, Shield, ShieldAlert, ShieldBan } from 'lucide-react';
import { clsx } from 'clsx';
import { aiService } from '../../lib/aiService';
import type { AskDirectorResult, BlueprintLesson } from '../../types/schema';
import { updateStudySet } from '../../lib/storage';
import TTSButton from '../Common/TTSButton';

interface AskDirectorModalProps {
    isOpen: boolean;
    onClose: () => void;
    situationContext: string;
    archetypeId: string;
    targetLanguage: string;
    nativeLanguage: string;
    cefrLevel: string;
    difficulty: string;
    onGenerationComplete?: (result: AskDirectorResult) => void;
    lesson: BlueprintLesson;
    activeSet: any;
}

export const AskDirectorModal: React.FC<AskDirectorModalProps> = ({
    isOpen,
    onClose,
    situationContext,
    archetypeId,
    targetLanguage,
    nativeLanguage,
    cefrLevel,
    difficulty,
    onGenerationComplete,
    lesson,
    activeSet,
}) => {
    const phaseData = lesson.archetype_phases?.[archetypeId];
    const [localResults, setLocalResults] = useState<AskDirectorResult[]>(
        phaseData?.ask_director_results || []
    );

    const [question, setQuestion] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [result, setResult] = useState<AskDirectorResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const isLocked = localResults.length >= 5;

    const handleAsk = async () => {
        if (!question.trim()) return;

        setIsGenerating(true);
        setError(null);
        setResult(null);

        try {
            const response = await aiService.blueprintQuestion({
                targetLanguage,
                nativeLanguage,
                cefrLevel: cefrLevel as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
                difficulty,
                subType: 'ask_director',
                scenarioContext: situationContext,
                archetypeContext: archetypeId, // Hacky, but aiService expects 'any', we can just pass ID
                userAttempt: question,
            });

            const data = response as AskDirectorResult;

            // Persist globally
            if (phaseData) {
                if (!phaseData.ask_director_results) phaseData.ask_director_results = [];
                phaseData.ask_director_results.push(data);
                if (activeSet?.userId) {
                    updateStudySet(activeSet, activeSet.userId);
                }
            }

            setLocalResults(prev => [...prev, data]);
            setResult(data);
            if (onGenerationComplete) {
                onGenerationComplete(data);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to consult the director. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    const getIntensityVisuals = (intensity: number) => {
        if (intensity <= 3) return { color: 'text-info', bg: 'bg-info/10', border: 'border-info/30', icon: Shield };
        if (intensity <= 7) return { color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30', icon: ShieldAlert };
        return { color: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/30', icon: ShieldBan };
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-bg-base/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="w-full max-w-2xl bg-bg-surface border border-border-default rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="p-6 border-b border-border-default flex justify-between items-center bg-bg-elevated">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-xl text-primary">
                            <Sparkles size={24} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-xl font-bold text-text-primary">Ask the Director</h2>
                                <span className={clsx("px-2 py-0.5 rounded text-xs font-bold", isLocked ? "bg-danger/10 text-danger" : "bg-bg-elevated border border-border-default text-text-muted")}>
                                    {localResults.length}/5 Consults
                                </span>
                            </div>
                            <p className="text-sm text-text-muted">Get a custom tactical response</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-bg-elevated-hover rounded-xl text-text-muted transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1 space-y-6">
                    {!result && !isGenerating && (
                        <div className="space-y-4">
                            <label className="block text-sm font-bold text-text-primary">
                                What do you want to say or achieve in this situation?
                            </label>
                            <textarea
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                disabled={isLocked}
                                placeholder={isLocked ? "You have reached the maximum 5 consultations for this character." : "e.g., 'How do I politely decline their offer without offending them?' or 'I want to negotiate a better price aggressively.'"}
                                className={clsx(
                                    "w-full bg-bg-base border border-border-default rounded-xl p-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[120px] resize-none",
                                    isLocked && "opacity-50 cursor-not-allowed bg-bg-elevated"
                                )}
                            />
                            {error && <p className="text-sm text-danger font-medium">{error}</p>}

                            {/* Rendering Previous Results Summary if locked */}
                            {localResults.length > 0 && isLocked && (
                                <div className="mt-6 pt-6 border-t border-border-default">
                                    <h4 className="text-sm font-bold text-text-primary mb-4 uppercase tracking-widest flex items-center gap-2">
                                        <Brain size={16} className="text-primary" /> Previous Consultations
                                    </h4>
                                    <div className="space-y-4">
                                        {localResults.map((r, idx) => (
                                            <div key={idx} className="bg-bg-elevated border border-border-subtle p-4 rounded-xl relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-2 opacity-10 font-black text-2xl text-text-muted">#{idx + 1}</div>
                                                <p className="text-xs text-text-muted uppercase font-bold tracking-widest mb-1 block relative z-10">You asked</p>
                                                <p className="text-text-secondary text-sm italic mb-3 relative z-10">"{r.question}"</p>
                                                <div className="flex items-center gap-2 relative z-10">
                                                    <span className="text-xs text-primary uppercase font-bold tracking-widest">Target Phrase:</span>
                                                    <span className="text-text-primary font-bold text-sm">{r.target_phrase}</span>
                                                    <TTSButton text={r.target_phrase} language={targetLanguage} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {isGenerating && (
                        <div className="py-12 flex flex-col items-center justify-center space-y-4">
                            <Loader2 className="animate-spin text-primary" size={32} />
                            <p className="text-text-muted font-medium animate-pulse">Consulting the Director...</p>
                        </div>
                    )}

                    {result && (
                        <div className="space-y-6 animate-in fade-in duration-500">
                            <div className="p-4 bg-bg-elevated rounded-xl border border-border-default">
                                <span className="text-xs uppercase tracking-widest font-bold text-text-muted block mb-2">Your Request</span>
                                <p className="text-text-primary italic">"{result.question}"</p>
                            </div>

                            <div className="bg-gradient-to-br from-bg-surface to-bg-elevated border border-primary/30 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-5 text-primary scale-150 transform transition-transform group-hover:scale-110 duration-700">
                                    <Sparkles size={80} />
                                </div>

                                <div className="flex justify-between items-start mb-6 relative z-10">
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">Target Phrase</span>
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-2xl font-black text-text-primary">{result.target_phrase}</h3>
                                            <TTSButton text={result.target_phrase} language={targetLanguage} />
                                        </div>
                                    </div>

                                    {(() => {
                                        const viz = getIntensityVisuals(result.intensity);
                                        const Icon = viz.icon;
                                        return (
                                            <div className={clsx("flex items-center gap-1.5 px-3 py-1.5 rounded-lg border", viz.bg, viz.border, viz.color)}>
                                                <Icon size={14} />
                                                <span className="text-xs font-bold uppercase tracking-widest">Intensity: {result.intensity}/10</span>
                                            </div>
                                        );
                                    })()}
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <div className="bg-bg-base/50 p-4 rounded-xl border border-border-subtle">
                                        <div className="flex items-center gap-2 text-text-muted mb-1 border-b border-border-subtle pb-2">
                                            <Brain size={14} />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">Native Perception</span>
                                        </div>
                                        <p className="text-text-secondary text-sm pt-2">"{result.native_perception}"</p>
                                    </div>

                                    <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
                                        <div className="flex items-center gap-2 text-primary mb-1 border-b border-primary/10 pb-2">
                                            <Sparkles size={14} />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">Pragmatic Meaning (The Vibe)</span>
                                        </div>
                                        <p className="text-text-primary text-sm font-medium pt-2">"{result.pragmatic_translation}"</p>
                                    </div>
                                </div>

                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-border-default bg-bg-surface flex justify-end gap-3">
                    {result ? (
                        <>
                            {!isLocked && (
                                <button
                                    onClick={() => { setResult(null); setQuestion(''); }}
                                    className="px-6 py-2.5 rounded-xl font-bold text-sm bg-bg-elevated hover:bg-bg-elevated-hover text-text-secondary transition-colors"
                                >
                                    Ask Another
                                </button>
                            )}
                            <button
                                onClick={onClose}
                                className="btn-primary flex justify-center items-center gap-2"
                            >
                                <CheckCircle size={18} /> Done
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={onClose}
                                className="px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-bg-elevated text-text-secondary transition-colors"
                                disabled={isGenerating}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAsk}
                                disabled={!question.trim() || isGenerating || isLocked}
                                className="btn-primary flex justify-center items-center py-2.5 min-w-[120px]"
                            >
                                {isGenerating ? <Loader2 className="animate-spin" size={20} /> : 'Consult Director'}
                            </button>
                        </>
                    )}
                </div>
            </motion.div>
        </div>
    );
};
