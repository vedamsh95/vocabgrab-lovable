import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ShieldBan, ShieldAlert, Brain, EyeOff, BookOpen, Quote, Target } from 'lucide-react';
import { clsx } from 'clsx';
import type { BlueprintLesson } from '../../types/schema';
import TTSButton from '../Common/TTSButton';

interface TacticalArsenalProps {
    lesson: BlueprintLesson;
    activePathIndex: number;
    targetLanguage?: string;
}

export const TacticalArsenal: React.FC<TacticalArsenalProps> = ({
    lesson,
    activePathIndex,
    targetLanguage
}) => {
    const activePath = lesson.specialist_paths?.[activePathIndex];
    const tactics = activePath?.tactical_arsenal || [];

    const [revealedTacticIds, setRevealedTacticIds] = useState<Record<number, boolean>>({});

    const handleReveal = (idx: number) => {
        setRevealedTacticIds(prev => ({ ...prev, [idx]: true }));
    };

    if (!activePath || tactics.length === 0) {
        return (
            <div className="p-8 text-center bg-bg-surface border border-border-default rounded-2xl text-text-muted">
                No tactical arsenal data found for this path.
            </div>
        );
    }

    const unrevealedCount = tactics.length - Object.keys(revealedTacticIds).length;

    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Header section */}
            <div className="bg-gradient-to-r from-bg-surface-hover to-bg-surface p-6 md:p-8 rounded-3xl border border-border-default shadow-sm">
                <div className="flex items-center gap-3 text-purple-400 mb-4">
                    <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full text-xs font-bold uppercase tracking-wider">
                        Phase 2
                    </span>
                    <span className="text-xl md:text-2xl font-bold text-text-primary">The Tactical Arsenal</span>
                </div>
                <p className="text-text-secondary text-lg leading-relaxed max-w-3xl mb-4">
                    Your target is <strong className="text-primary">{activePath.archetype.name}</strong>. Decrypt their motives and arm yourself with the right phrases. Beware of the literal translations.
                </p>
                {unrevealedCount > 0 && (
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-warning/10 border border-warning/20 rounded-xl text-warning text-sm font-bold">
                        <Target size={16} /> {unrevealedCount} tactics waiting for decryption
                    </div>
                )}
            </div>

            <div className="space-y-6">
                {tactics.map((tactic, idx) => {
                    const isRevealed = !!revealedTacticIds[idx];

                    // Helper for intensity icon/color
                    const getIntensityVisuals = (intensity: number) => {
                        if (intensity <= 3) return { color: 'text-info', bg: 'bg-info/10', border: 'border-info/30', icon: Shield };
                        if (intensity <= 7) return { color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30', icon: ShieldAlert };
                        return { color: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/30', icon: ShieldBan };
                    };
                    const intensityVisuals = getIntensityVisuals(tactic.intensity);
                    const IntensityIcon = intensityVisuals.icon;

                    return (
                        <div key={idx} className={clsx(
                            "rounded-3xl border transition-all duration-500 overflow-hidden relative",
                            isRevealed ? "bg-bg-surface border-border-default" : "bg-bg-elevated border-border-subtle hover:border-purple-500/30 cursor-pointer"
                        )}
                            onClick={() => !isRevealed && handleReveal(idx)}>

                            {/* Card Header (Always Visible) */}
                            <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="space-y-2 flex-1">
                                    <h4 className="text-xl font-bold text-text-primary flex items-center gap-3">
                                        <span className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
                                            <Target size={18} />
                                        </span>
                                        {tactic.approach_name}
                                    </h4>
                                    <p className="text-text-muted font-medium ml-12">
                                        "{tactic.prompt_statement}"
                                    </p>
                                </div>

                                {!isRevealed ? (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleReveal(idx); }}
                                        className="shrink-0 flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 font-bold text-sm transition-colors border border-purple-500/20"
                                    >
                                        <EyeOff size={16} /> Decrypt Tactic
                                    </button>
                                ) : (
                                    <div className={clsx("shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl border", intensityVisuals.bg, intensityVisuals.border, intensityVisuals.color)}>
                                        <IntensityIcon size={16} />
                                        <span className="text-xs font-bold uppercase tracking-widest">
                                            Intensity: {tactic.intensity}/10
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Revealed Content */}
                            <AnimatePresence>
                                {isRevealed && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="border-t border-border-subtle bg-bg-surface/50"
                                    >
                                        <div className="p-6 md:p-8 grid md:grid-cols-2 gap-8">

                                            {/* Target Language Card */}
                                            <div className="bg-bg-elevated p-6 rounded-2xl border border-border-default relative overflow-hidden group">
                                                <div className="absolute top-0 right-0 p-4 opacity-5 text-purple-400 scale-150 rotate-12 transition-transform group-hover:scale-110 duration-700">
                                                    <Quote size={100} />
                                                </div>
                                                <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-4 block">Target Phrase</span>
                                                <div className="relative z-10 flex items-start gap-4">
                                                    <div className="flex-1">
                                                        <h3 className="text-2xl font-black text-text-primary mb-2">
                                                            {tactic.target_phrase}
                                                        </h3>
                                                        <p className="text-purple-400 font-mono text-sm tracking-widest opacity-80 select-all">
                                                            /{tactic.phonetic}/
                                                        </p>
                                                    </div>
                                                    <TTSButton text={tactic.target_phrase} language={targetLanguage || 'en'} size="md" />
                                                </div>
                                            </div>

                                            {/* Translation Breakdown */}
                                            <div className="space-y-4 flex flex-col justify-center">
                                                <div className="relative pl-6 border-l-2 border-border-subtle pb-4">
                                                    <div className="absolute top-0 -left-[1.35rem] p-1 bg-bg-surface rounded-full text-text-muted">
                                                        <BookOpen size={16} />
                                                    </div>
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block mb-1">
                                                        Literal Translation (X-Ray)
                                                    </span>
                                                    <p className="text-text-secondary italic">
                                                        "{tactic.literal_translation}"
                                                    </p>
                                                </div>

                                                <div className="relative pl-6 border-l-2 border-purple-500/50">
                                                    <div className="absolute top-0 -left-[1.35rem] p-1 bg-bg-surface rounded-full text-purple-400">
                                                        <Brain size={16} />
                                                    </div>
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400 block mb-1">
                                                        Pragmatic Meaning (The Vibe)
                                                    </span>
                                                    <p className="text-text-primary font-medium">
                                                        "{tactic.pragmatic_translation}"
                                                    </p>
                                                </div>
                                            </div>

                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
