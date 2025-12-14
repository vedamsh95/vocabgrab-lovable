import React, { useState } from 'react';
import type { HackerGrammarLesson } from '../../types/schema';
import { Terminal, Shield, Cpu, Code, Zap, AlertTriangle, PlayCircle, Database } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface HackerGrammarViewProps {
    lesson: HackerGrammarLesson;
    onClose: () => void;
}

const HackerGrammarView: React.FC<HackerGrammarViewProps> = ({ lesson, onClose }) => {
    const [activeSection, setActiveSection] = useState<'hook' | 'inductive' | 'deductive' | 'morph' | 'contrast' | 'practice'>('hook');

    // Animation variants
    const fadeIn = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 } };

    return (
        <div className="fixed inset-0 z-50 bg-[#0a0c14] text-slate-200 font-sans flex flex-col overflow-hidden">
            {/* Top Bar / Terminal Header */}
            <div className="p-4 border-b border-white/10 bg-black/40 flex items-center justify-between backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-400 hover:text-white">
                        ← Exit Protocol
                    </button>
                    <div>
                        <div className="flex items-center gap-2">
                            <Terminal size={16} className="text-emerald-500" />
                            <h1 className="font-mono text-emerald-400 text-sm tracking-wider uppercase">
                                {lesson?.lesson_meta?.topic_name || 'UNKNOWN_PROTOCOL'}
                            </h1>
                        </div>
                        <div className="flex gap-4 text-[10px] text-slate-500 font-mono mt-1">
                            <span>ID: {lesson?.lesson_meta?.topic_name || 'NULL'}</span>
                            <span>LANG: {lesson?.lesson_meta?.target_language?.toUpperCase() || 'UNK'}</span>
                            <span>SEC_LEVEL: {lesson?.lesson_meta?.cefr_level?.toUpperCase() || 'N/A'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Navigation Sidebar */}
                <div className="w-64 border-r border-white/10 p-4 space-y-2 bg-black/20 overflow-y-auto hidden md:block">
                    <NavButton active={activeSection === 'hook'} onClick={() => setActiveSection('hook')} icon={<PlayCircle size={16} />} label="01. The Pain Point" />
                    <NavButton active={activeSection === 'inductive'} onClick={() => setActiveSection('inductive')} icon={<Database size={16} />} label="02. Pattern Rec." />
                    <NavButton active={activeSection === 'deductive'} onClick={() => setActiveSection('deductive')} icon={<Cpu size={16} />} label="03. The Theory" />
                    <NavButton active={activeSection === 'morph'} onClick={() => setActiveSection('morph')} icon={<Code size={16} />} label="04. Decompilation" />
                    <NavButton active={activeSection === 'contrast'} onClick={() => setActiveSection('contrast')} icon={<AlertTriangle size={16} />} label="05. Logic Traps" />
                    <NavButton active={activeSection === 'practice'} onClick={() => setActiveSection('practice')} icon={<Zap size={16} />} label="06. System Test" />
                </div>

                {/* Main Content Area */}
                <div className="flex-1 overflow-y-auto p-8 relative">
                    <div className="max-w-4xl mx-auto pb-20">
                        <AnimatePresence mode="wait">
                            {activeSection === 'hook' && lesson.pedagogy.hook && (
                                <motion.div key="hook" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="THE PAIN POINT" subtitle="Scenario Analysis" icon={<PlayCircle />} />

                                    <div className="bg-white/5 border border-white/10 rounded-xl p-6 relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-red-500/50" />
                                        <p className="text-lg text-slate-300 mb-8 font-light italic leading-relaxed">
                                            "{lesson.pedagogy.hook.description}"
                                        </p>

                                        <div className="space-y-6">
                                            <div className="text-xl font-medium text-white mb-2 font-serif whitespace-pre-wrap leading-relaxed">
                                                {lesson.pedagogy.hook.content}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeSection === 'inductive' && lesson.pedagogy.inductive_discovery && (
                                <motion.div key="inductive" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="PATTERN RECOGNITION" subtitle="Inductive Discovery" icon={<Database />} />

                                    <div className="grid gap-6">
                                        <p className="text-slate-400">{lesson.pedagogy.inductive_discovery.description}</p>
                                        {lesson.pedagogy.inductive_discovery.examples.map((ex: any, i: number) => (
                                            <div key={i} className="bg-black/40 border border-white/10 rounded-xl p-6 hover:border-emerald-500/50 transition-colors group">
                                                <div className="flex justify-between items-start mb-4">
                                                    <span className="text-xs text-slate-500 font-mono uppercase">Example {i + 1}</span>
                                                </div>
                                                <div className="text-2xl text-white mb-2 font-light">{ex.sentence}</div>
                                                <div className="text-slate-500 group-hover:text-slate-300 transition-colors">{ex.translation}</div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {activeSection === 'deductive' && lesson.pedagogy.deductive_explanation && (
                                <motion.div key="deductive" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="THE THEORY" subtitle="Deductive Explanation" icon={<Cpu />} />

                                    {/* Morphology Rules */}
                                    <div className="bg-black/20 rounded-xl p-6 border border-white/10">
                                        <h3 className="text-emerald-400 font-mono text-sm uppercase mb-4">Morphology Formula</h3>
                                        <div className="bg-black/50 p-4 rounded-lg font-mono text-white mb-4 border border-white/5">
                                            {lesson.pedagogy.deductive_explanation.morphology.formula}
                                        </div>
                                        <p className="text-slate-400 text-sm mb-4">
                                            {lesson.pedagogy.deductive_explanation.morphology.description}
                                        </p>
                                        {lesson.pedagogy.deductive_explanation.morphology.exceptions.length > 0 && (
                                            <div className="bg-red-500/10 p-4 rounded-lg border border-red-500/20">
                                                <span className="text-red-400 text-xs font-bold uppercase block mb-1">Exceptions</span>
                                                <ul className="list-disc pl-4 text-xs text-slate-300">
                                                    {lesson.pedagogy.deductive_explanation.morphology.exceptions.map((ex: string, i: number) => <li key={i}>{ex}</li>)}
                                                </ul>
                                            </div>
                                        )}
                                    </div>

                                    {/* Pragmatics */}
                                    <div className="bg-blue-500/5 rounded-xl p-6 border border-blue-500/10">
                                        <h3 className="text-blue-400 font-mono text-sm uppercase mb-4">Pragmatics & Usage</h3>
                                        <p className="text-slate-300 mb-4">{lesson.pedagogy.deductive_explanation.pragmatics.description}</p>
                                        <div className="text-sm text-slate-400 italic">
                                            "{lesson.pedagogy.deductive_explanation.pragmatics.usage_notes}"
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeSection === 'morph' && lesson.pedagogy.morphology_focus && (
                                <motion.div key="morph" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="DECOMPILATION" subtitle="Morphological Analysis" icon={<Code />} />

                                    <p className="text-slate-400">{lesson.pedagogy.morphology_focus.description}</p>

                                    <div className="space-y-12">
                                        {lesson.pedagogy.morphology_focus.examples.map((item: any, i: number) => (
                                            <div key={i} className="relative">
                                                <div className="flex flex-col md:flex-row md:items-center gap-8">
                                                    <div className="text-4xl font-light text-white font-serif">{item.word}</div>
                                                    <div className="h-px bg-white/10 flex-1 hidden md:block" />
                                                    <div className="text-xl text-slate-400">{item.translation}</div>
                                                </div>

                                                <div className="mt-6 flex flex-wrap gap-2">
                                                    {item.morphology.map((morph: any, mIdx: number) => (
                                                        <div key={mIdx} className="bg-black/40 px-3 py-2 rounded-lg border border-white/10 font-mono text-sm flex flex-col items-center min-w-[60px]">
                                                            <span className="text-emerald-300">{morph.segment}</span>
                                                            <span className="text-[10px] text-slate-500 uppercase">{morph.label}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {activeSection === 'contrast' && lesson.pedagogy.contrastive_analysis && (
                                <motion.div key="contrast" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="LOGIC TRAPS" subtitle="Contrastive Analysis" icon={<AlertTriangle />} />

                                    <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-8 text-center">
                                        <Shield size={48} className="mx-auto text-red-500 mb-6" />
                                        <h3 className="text-2xl font-bold text-white mb-4">Warning: English Logic Detected</h3>
                                        <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-8">
                                            {lesson.pedagogy.contrastive_analysis.description}
                                        </p>

                                        <div className="grid gap-6">
                                            {lesson.pedagogy.contrastive_analysis.common_pitfalls.map((pitfall: any, idx: number) => (
                                                <div key={idx} className="bg-black/20 rounded-xl overflow-hidden border border-white/5">
                                                    <div className="grid md:grid-cols-2">
                                                        <div className="p-6 bg-red-500/5 border-r border-white/5">
                                                            <div className="text-red-400 font-bold mb-2 uppercase tracking-wider text-xs">Incorrect</div>
                                                            <p className="text-slate-300 line-through decoration-red-500/50">{pitfall.incorrect}</p>
                                                        </div>
                                                        <div className="p-6 bg-emerald-500/5">
                                                            <div className="text-emerald-400 font-bold mb-2 uppercase tracking-wider text-xs">Correct</div>
                                                            <p className="text-white">{pitfall.correct}</p>
                                                        </div>
                                                    </div>
                                                    <div className="p-4 bg-white/5 text-sm text-slate-400 italic">
                                                        Note: {pitfall.explanation}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeSection === 'practice' && lesson.practice && (
                                <motion.div key="practice" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="SYSTEM TEST" subtitle="Interactive Practice" icon={<Zap />} />

                                    <div className="text-center mb-8">
                                        <div className="inline-block p-2 bg-emerald-500/20 rounded-lg text-emerald-400 mb-4">
                                            <PlayCircle size={32} />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {lesson.practice.scaffolded_exercises.map((item: any, i: number) => (
                                            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 transition-all hover:bg-white/10">
                                                <div className="text-lg text-white mb-4">{item.question || item.word || "Translate/Solve"}</div>

                                                <div className="relative group">
                                                    <div className="bg-black/50 p-4 rounded-lg border border-white/20 text-slate-500 text-center font-mono cursor-help select-none">
                                                        HOVER TO REVEAL KEY
                                                    </div>
                                                    <div className="absolute inset-0 bg-emerald-600 flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold shadow-lg">
                                                        {item.correct_answer || item.translation}
                                                    </div>
                                                </div>

                                                {item.hint && (
                                                    <div className="mt-4 text-xs text-slate-400 pl-4 border-l border-slate-700">
                                                        {item.hint}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
};

const NavButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
    <button
        onClick={onClick}
        className={clsx(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium",
            active
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                : "text-slate-400 hover:text-white hover:bg-white/5"
        )}
    >
        {icon}
        {label}
    </button>
);

const SectionHeader = ({ title, subtitle, icon }: { title: string, subtitle: string, icon: React.ReactNode }) => (
    <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6">
        <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-emerald-500 border border-white/10">
            {icon}
        </div>
        <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">{title}</h2>
            <p className="text-slate-400 text-sm font-mono uppercase tracking-wider">{subtitle}</p>
        </div>
    </div>
);

export default HackerGrammarView;
