import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, AlertTriangle, ShieldAlert, CheckCircle, ChevronRight, Brain } from 'lucide-react';
import { clsx } from 'clsx';
import type { BlueprintLesson } from '../../types/schema';

interface SocialDynamicsProps {
    lesson: BlueprintLesson;
    activePathIndex: number;
    setActivePathIndex: (idx: number) => void;
    onComplete: () => void;
}

export const SocialDynamics: React.FC<SocialDynamicsProps> = ({
    lesson,
    setActivePathIndex,
    onComplete
}) => {
    const paths = lesson.specialist_paths || [];
    const [selectedArchetypeIndex, setSelectedArchetypeIndex] = useState<number | null>(null);
    const [dilemmaAnswer, setDilemmaAnswer] = useState<string | null>(null);
    const [showUnspokenRule, setShowUnspokenRule] = useState(false);

    const activePath = selectedArchetypeIndex !== null ? paths[selectedArchetypeIndex] : null;

    const handleSelectArchetype = (idx: number) => {
        setSelectedArchetypeIndex(idx);
        setActivePathIndex(idx);
        setDilemmaAnswer(null);
        setShowUnspokenRule(false);
    };

    const handleDilemmaSubmit = (option: string) => {
        setDilemmaAnswer(option);
        setTimeout(() => setShowUnspokenRule(true), 600);
    };

    if (paths.length === 0) {
        return (
            <div className="p-8 text-center bg-bg-surface border border-border-default rounded-2xl text-text-muted">
                No Social Dynamics (Archetypes) data found for this scenario.
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Context Header */}
            <div className="bg-gradient-to-r from-bg-surface-hover to-bg-surface p-6 md:p-8 rounded-3xl border border-border-default shadow-sm">
                <div className="flex items-center gap-3 text-primary mb-4">
                    <span className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-bold uppercase tracking-wider">
                        Phase 1
                    </span>
                    <span className="text-xl md:text-2xl font-bold text-text-primary">Read the Room</span>
                </div>
                <p className="text-text-secondary text-lg leading-relaxed max-w-3xl mb-4">
                    Before deciding <em>how</em> to speak, you must read the room. Assess the situation and choose your target.
                </p>
                {lesson.situation_description && (
                    <div className="p-4 bg-bg-elevated rounded-xl border border-border-subtle inline-block max-w-full">
                        <span className="text-xs font-bold uppercase tracking-widest text-text-muted block mb-1">
                            Current Situation
                        </span>
                        <span className="text-text-primary text-base font-medium">
                            {lesson.situation_description}
                        </span>
                    </div>
                )}
            </div>

            {/* Archetype Selection */}
            {!activePath ? (
                <div className="space-y-6">
                    <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                        <Users className="text-primary" size={20} />
                        Select who you are dealing with:
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4">
                        {paths.map((path, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSelectArchetype(idx)}
                                className="text-left group bg-bg-surface border border-border-default p-5 rounded-2xl hover:bg-bg-elevated transition-colors hover:border-primary/50 relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-3 opacity-5 text-primary">
                                    <Brain size={64} />
                                </div>
                                <h4 className="font-bold text-lg text-primary mb-1 relative z-10">
                                    {path.archetype.name}
                                </h4>
                                <p className="text-text-secondary text-sm mb-4 relative z-10 font-medium">
                                    Trait: <span className="text-text-primary">{path.archetype.trait}</span>
                                </p>
                                <div className="p-3 bg-bg-base rounded-xl border border-border-default relative z-10">
                                    <span className="text-[10px] uppercase font-bold text-text-muted block mb-1 tracking-wider">
                                        Opponent Opens With
                                    </span>
                                    <p className="text-sm text-text-primary font-medium italic">
                                        "{path.archetype.opening_statement}"
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="space-y-8">
                    {/* Selected Archetype Display */}
                    <div className="flex flex-col md:flex-row gap-4 items-stretch">
                        <div className="flex-1 bg-gradient-to-br from-primary/10 to-transparent p-6 rounded-2xl border border-primary/20 relative overflow-hidden group">
                            <button
                                onClick={() => {
                                    setSelectedArchetypeIndex(null);
                                    setActivePathIndex(0); // Resetting, though it won't matter until un-selected
                                }}
                                className="absolute top-4 right-4 text-xs font-bold text-text-muted hover:text-primary transition-colors underline"
                            >
                                Change Target
                            </button>
                            <span className="text-primary text-[10px] uppercase tracking-widest font-bold mb-2 block">
                                Target Locked
                            </span>
                            <h3 className="text-3xl font-black text-white mb-2">{activePath.archetype.name}</h3>
                            <p className="text-text-primary font-medium mb-4">{activePath.archetype.trait}</p>

                            <div className="flex items-start gap-3 p-4 bg-bg-surface/50 rounded-xl backdrop-blur-sm border border-border-default/50">
                                <ShieldAlert className="text-warning shrink-0 mt-0.5" size={18} />
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-warning block mb-1">
                                        Failure Stakes
                                    </span>
                                    <span className="text-sm text-text-secondary leading-snug">
                                        {activePath.archetype.failure_stakes}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Cultural Dilemma */}
                    <div className="bg-bg-surface border border-border-default rounded-3xl p-6 md:p-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-5"><Brain size={120} /></div>

                        <div className="relative z-10 max-w-2xl mx-auto">
                            <span className="text-info text-xs font-bold uppercase tracking-widest mb-3 block flex items-center justify-center gap-2">
                                <AlertTriangle size={14} /> Cultural Dilemma
                            </span>
                            <h4 className="text-xl md:text-2xl font-bold text-text-primary text-center mb-8 leading-relaxed">
                                {activePath.cultural_dilemma.question}
                            </h4>

                            <div className="space-y-3">
                                {activePath.cultural_dilemma.options.map((option, idx) => {
                                    const isSelected = dilemmaAnswer === option;
                                    const isCorrect = option === activePath.cultural_dilemma.correct_answer;

                                    let btnClass = "bg-bg-elevated border-border-default hover:border-info/50 hover:bg-bg-elevated-hover text-text-primary";

                                    if (dilemmaAnswer) {
                                        if (isCorrect) {
                                            btnClass = "bg-success/10 border-success text-success-light";
                                        } else if (isSelected) {
                                            btnClass = "bg-danger/10 border-danger text-danger-light opacity-50";
                                        } else {
                                            btnClass = "bg-bg-elevated border-border-subtle opacity-50 grayscale";
                                        }
                                    }

                                    return (
                                        <button
                                            key={idx}
                                            disabled={dilemmaAnswer !== null}
                                            onClick={() => handleDilemmaSubmit(option)}
                                            className={clsx(
                                                "w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between",
                                                btnClass
                                            )}
                                        >
                                            <span className="font-medium text-base">{option}</span>
                                            {dilemmaAnswer && isCorrect && <CheckCircle size={20} className="text-success" />}
                                        </button>
                                    );
                                })}
                            </div>

                            <AnimatePresence>
                                {showUnspokenRule && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="mt-8 pt-8 border-t border-border-subtle"
                                    >
                                        <div className="bg-info/10 border border-info/20 p-6 rounded-2xl flex gap-4">
                                            <div className="shrink-0 p-3 bg-info/20 rounded-full text-info h-fit">
                                                <Brain size={24} />
                                            </div>
                                            <div>
                                                <h5 className="font-bold text-info mb-2 text-lg">The Unspoken Rule</h5>
                                                <p className="text-text-primary leading-relaxed pb-4">
                                                    {activePath.cultural_dilemma.unspoken_rule}
                                                </p>

                                                <button
                                                    onClick={onComplete}
                                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-info hover:bg-info-hover text-white font-bold text-sm transition-all"
                                                >
                                                    Proceed to The Arsenal <ChevronRight size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
