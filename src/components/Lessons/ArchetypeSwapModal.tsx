import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RefreshCw, PencilLine, Check, Loader2, Sparkles, Brain } from 'lucide-react';

import { aiService } from '../../lib/aiService';
import type { BlueprintLesson, ArchetypePreview } from '../../types/schema';
import { useUsageStore } from '../../store/useUsageStore';

interface ArchetypeSwapModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSwapComplete: (newArchetype: ArchetypePreview) => void;
    lesson: BlueprintLesson;
    swapCount: number;
    activeSet?: any;
}

export const ArchetypeSwapModal: React.FC<ArchetypeSwapModalProps> = ({
    isOpen,
    onClose,
    onSwapComplete,
    lesson,
    swapCount,
    activeSet,
}) => {
    const [mode, setMode] = useState<'select' | 'custom' | 'generating' | 'preview'>('select');
    const [customDesc, setCustomDesc] = useState('');
    const [generatedArchetype, setGeneratedArchetype] = useState<ArchetypePreview | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { incrementUsage } = useUsageStore();

    const handleGenerate = async (isCustom: boolean) => {
        try {
            setMode('generating');
            setError(null);

            const res = await aiService.swapArchetype({
                targetLanguage: activeSet?.targetLanguage || 'English',
                nativeLanguage: activeSet?.nativeLanguage || 'English',
                cefrLevel: activeSet?.cefrLevel || 'Beginner',
                difficulty: activeSet?.difficulty || 'Beginner',
                situationDescription: lesson.init_data?.situation_description || activeSet?.courseInfo?.overview || '',
                customDescription: isCustom ? customDesc : undefined,
            });

            // Increment usage locally
            await incrementUsage('blueprint_replace');

            setGeneratedArchetype(res as ArchetypePreview);
            setMode('preview');
        } catch (err: any) {
            console.error('Swap error:', err);
            setError(err.message || 'Failed to generate archetype');
            setMode(isCustom ? 'custom' : 'select');
        }
    };

    const handleConfirm = () => {
        if (generatedArchetype) {
            onSwapComplete({ ...generatedArchetype, is_custom: true });
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pb-20 sm:pb-6">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-bg-base/80 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-lg bg-bg-surface border border-border-default rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-border-default">
                        <div>
                            <h3 className="text-xl font-bold text-text-primary">Change Target</h3>
                            <p className="text-sm text-text-secondary mt-1">
                                {2 - swapCount} swaps remaining for this lesson
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 text-text-muted hover:text-text-primary hover:bg-bg-elevated rounded-full transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 overflow-y-auto">
                        {error && (
                            <div className="mb-6 p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger text-sm">
                                {error}
                            </div>
                        )}

                        {mode === 'select' && (
                            <div className="space-y-4">
                                <button
                                    onClick={() => handleGenerate(false)}
                                    className="w-full p-6 bg-gradient-to-br from-bg-elevated to-bg-surface border border-border-default hover:border-primary/50 hover:shadow-md rounded-2xl text-left transition-all group relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-4 opacity-5 text-primary group-hover:scale-110 transition-transform">
                                        <RefreshCw size={64} />
                                    </div>
                                    <div className="flex items-center gap-4 relative z-10">
                                        <div className="p-3 bg-primary/10 text-primary rounded-xl">
                                            <RefreshCw size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-text-primary text-lg">Re-roll Random</h4>
                                            <p className="text-text-secondary text-sm">Let AI find another authentic persona for this situation.</p>
                                        </div>
                                    </div>
                                </button>

                                <button
                                    onClick={() => setMode('custom')}
                                    className="w-full p-6 bg-gradient-to-br from-bg-elevated to-bg-surface border border-border-default hover:border-info/50 hover:shadow-md rounded-2xl text-left transition-all group relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-4 opacity-5 text-info group-hover:scale-110 transition-transform">
                                        <PencilLine size={64} />
                                    </div>
                                    <div className="flex items-center gap-4 relative z-10">
                                        <div className="p-3 bg-info/10 text-info rounded-xl">
                                            <PencilLine size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-text-primary text-lg">I'll Describe Them</h4>
                                            <p className="text-text-secondary text-sm">Want to practice with a specific type of person? You choose.</p>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        )}

                        {mode === 'custom' && (
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-2">
                                        Who do you want to practice with?
                                    </label>
                                    <textarea
                                        value={customDesc}
                                        onChange={(e) => setCustomDesc(e.target.value.slice(0, 100))}
                                        placeholder="e.g., A sarcastic bartender who speaks fast slang..."
                                        className="w-full bg-bg-elevated border border-border-default rounded-xl p-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none h-32"
                                    />
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-xs text-text-muted">{customDesc.length}/100</span>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => {
                                            setMode('select');
                                            setCustomDesc('');
                                        }}
                                        className="flex-1 py-3 px-4 rounded-xl border border-border-default text-text-primary font-bold hover:bg-bg-elevated transition-colors"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={() => handleGenerate(true)}
                                        disabled={!customDesc.trim()}
                                        className="flex-[2] py-3 px-4 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        <Sparkles size={18} /> Generate Persona
                                    </button>
                                </div>
                            </div>
                        )}

                        {mode === 'generating' && (
                            <div className="py-12 flex flex-col items-center text-center space-y-4">
                                <Loader2 className="animate-spin text-primary" size={48} />
                                <p className="text-text-secondary font-medium animate-pulse">
                                    Scouting the area for your new target...
                                </p>
                            </div>
                        )}

                        {mode === 'preview' && generatedArchetype && (
                            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
                                <div className="bg-gradient-to-br from-bg-surface-hover to-bg-surface p-6 rounded-2xl border border-primary/20 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-3 opacity-5 text-primary">
                                        <Brain size={80} />
                                    </div>
                                    <span className="text-primary text-[10px] uppercase font-bold tracking-widest mb-1 block relative z-10">
                                        New Target Found
                                    </span>
                                    <h4 className="font-bold text-2xl text-text-primary mb-1 relative z-10">
                                        {generatedArchetype.name}
                                    </h4>
                                    <p className="text-text-secondary text-base mb-4 relative z-10 font-medium">
                                        Trait: <span className="text-text-primary">{generatedArchetype.trait}</span>
                                    </p>

                                    <div className="space-y-3 relative z-10">
                                        <div className="p-3 bg-bg-base rounded-xl border border-border-default">
                                            <span className="text-[10px] uppercase font-bold text-text-muted block mb-1">
                                                Typical Opener
                                            </span>
                                            <p className="text-sm text-text-primary italic">
                                                "{generatedArchetype.opening_statement}"
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setMode('select')}
                                        className="flex-1 py-3 px-4 rounded-xl border border-border-default text-text-primary font-bold hover:bg-bg-elevated transition-colors"
                                    >
                                        Try Again
                                    </button>
                                    <button
                                        onClick={handleConfirm}
                                        className="flex-[2] py-3 px-4 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Check size={18} /> Use This Target
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
