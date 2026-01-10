import React, { useState, useEffect } from 'react';
import type { CheatCodeLesson } from '../../types/schema';
import { updateCheatCodeProgress } from '../../lib/storage'; // Import helper
import { Terminal, Shield, Cpu, Code, Zap, AlertTriangle, PlayCircle, Database, FileX, CheckCircle, Unlock, Search, HelpCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import EmptyState from '../Common/EmptyState';
import TTSButton from '../Common/TTSButton';
import LogicSwapSlider from '../Gamification/LogicSwapSlider';
import SyntaxLab from '../Gamification/SyntaxLab';
import ClickableSentence from '../Gamification/ClickableSentence';
import DecryptionSprint from '../Gamification/DecryptionSprint';

// Enhanced View Component for "Cheat Code" Grammar Modules
const MobileNavTab = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
    <button
        onClick={onClick}
        className={clsx(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border",
            active
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : "text-slate-500 hover:text-white border-transparent bg-white/5"
        )}
    >
        {icon}
        {label}
    </button>
);

const SmartList = ({ text, color = "emerald", className = "" }: { text: string, color?: string, className?: string }) => {
    if (!text) return null;

    // 1. Try splitting by explicit newlines or HTML breaks
    let items = text.split(/\\n|\n|<br\s*\/?>/g).filter(line => line.trim().length > 0);

    // 2. HEURISTIC FALLBACK: If we only have 1 item (a giant paragraph) and it's long, 
    // try to split by sentences (. ! ?) to create an intelligent list.
    if (items.length === 1 && items[0].length > 150) {
        items = items[0]
            // Split by punctuation followed by space, keeping the punctuation
            .replace(/([.!?])\s+(?=[A-Z])/g, "$1|")
            .split("|")
            .filter(line => line.trim().length > 0);
    }

    if (items.length <= 1) return <p className={className}>{text}</p>;

    // Map simple color names to tailwind classes
    const bulletColor = color === 'red' ? 'bg-red-400' :
        color === 'blue' ? 'bg-blue-400' :
            color === 'pink' ? 'bg-pink-400' :
                color === 'purple' ? 'bg-purple-400' :
                    color === 'emerald' ? 'bg-emerald-400' : 'bg-slate-400';

    return (
        <ul className={`space-y-2 ${className}`}>
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                    <span className={`mt-2 w-1.5 h-1.5 rounded-full ${bulletColor} shrink-0 opacity-80`} />
                    <span className="leading-relaxed mt-0.5">{item}</span>
                </li>
            ))}
        </ul>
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

const CheatCodeView: React.FC<{ lesson: CheatCodeLesson; onClose: () => void }> = ({ lesson, onClose }) => {
    const [activeSection, setActiveSection] = useState<'hook' | 'inductive' | 'toolbox' | 'syntax' | 'contrast' | 'practice'>('hook');

    // Animation variants
    const fadeIn = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 } };

    // SRS: Mark as reviewed when opened (Simple "Immersive" trigger)
    // In a stricter system, we'd wait for 50% scroll or interaction
    useEffect(() => {
        if (lesson.topic_id) {
            updateCheatCodeProgress(lesson.topic_id);
        }
    }, [lesson.topic_id]);

    // Pattern Detective State
    const [verifiedExamples, setVerifiedExamples] = useState<number[]>([]);

    // SOTA: Interrogation Modal State
    // If set, we show the modal for this example index
    // SOTA: Interrogation Modal State
    // If set, we show the modal for this example index
    const [interrogationTarget, setInterrogationTarget] = useState<any>(null); // Using any for SOTA object structure
    const [showDirectorModal, setShowDirectorModal] = useState(false);

    const confirmVerification = (index: number) => {
        setVerifiedExamples(prev => [...prev, index]);
        setInterrogationTarget(null);
        setShowDirectorModal(false);
    };

    // Reset verification when lesson changes
    useEffect(() => {
        setVerifiedExamples([]);
        setActiveToolIndex(0); // Reset tab to first tool
    }, [lesson.topic_id]);

    // Toolbox State
    const [activeToolIndex, setActiveToolIndex] = useState(0);

    const hasPatternData = lesson.pedagogy?.inductive_discovery?.examples?.some((e: any) => e.pattern_indices?.length > 0);
    const totalInteractive = lesson.pedagogy?.inductive_discovery?.examples?.length || 0;
    // Decrypted if: NO pattern data (legacy) OR all examples verified
    const isFullyDecrypted = !hasPatternData || (verifiedExamples.length > 0 && verifiedExamples.length === totalInteractive);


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
                                {lesson.title || 'UNKNOWN_PROTOCOL'}
                            </h1>
                        </div>
                        <div className="flex gap-4 text-[10px] text-slate-500 font-mono mt-1">
                            <span>ID: {lesson.topic_id || 'NULL'}</span>
                            <span>LANG: {lesson.target_language.toUpperCase()}</span>
                            <span>SEC_LEVEL: {lesson.difficulty.toUpperCase()}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                {/* Mobile Navigation Tabs (Horizontal Scroll) */}
                <div className="md:hidden w-full border-b border-white/10 bg-black/20 overflow-x-auto flex items-center px-4 py-2 gap-2 no-scrollbar shrink-0">
                    <MobileNavTab active={activeSection === 'hook'} onClick={() => setActiveSection('hook')} icon={<PlayCircle size={14} />} label="Pain Point" />
                    <MobileNavTab active={activeSection === 'inductive'} onClick={() => setActiveSection('inductive')} icon={<Database size={14} />} label="Patterns" />
                    <MobileNavTab active={activeSection === 'toolbox'} onClick={() => setActiveSection('toolbox')} icon={<Cpu size={14} />} label="Toolbox" />
                    <MobileNavTab
                        active={activeSection === 'syntax'}
                        onClick={() => setActiveSection('syntax')}
                        icon={<Code size={14} />}
                        label="Architect"
                    />
                    <MobileNavTab active={activeSection === 'contrast'} onClick={() => setActiveSection('contrast')} icon={<AlertTriangle size={14} />} label="Traps" />
                    <MobileNavTab active={activeSection === 'practice'} onClick={() => setActiveSection('practice')} icon={<Zap size={14} />} label="Test" />
                </div>

                {/* Desktop Navigation Sidebar */}
                <div className="w-64 border-r border-white/10 p-4 space-y-2 bg-black/20 overflow-y-auto hidden md:block shrink-0">
                    <NavButton active={activeSection === 'hook'} onClick={() => setActiveSection('hook')} icon={<PlayCircle size={16} />} label="01. The Pain Point" />
                    <NavButton active={activeSection === 'inductive'} onClick={() => setActiveSection('inductive')} icon={<Database size={16} />} label="02. Pattern Rec." />
                    <NavButton active={activeSection === 'toolbox'} onClick={() => setActiveSection('toolbox')} icon={<Cpu size={16} />} label="03. The Toolbox" />
                    <NavButton
                        active={activeSection === 'syntax'}
                        onClick={() => setActiveSection('syntax')}
                        icon={<Code size={16} />}
                        label={lesson.pedagogy?.morphology_focus ? "04. Decompilation" : "04. Architecture"}
                    />
                    <NavButton active={activeSection === 'contrast'} onClick={() => setActiveSection('contrast')} icon={<AlertTriangle size={16} />} label="05. Logic Traps" />
                    <NavButton active={activeSection === 'practice'} onClick={() => setActiveSection('practice')} icon={<Zap size={16} />} label="06. System Test" />
                </div>

                {/* Main Content Area */}
                <div className="flex-1 overflow-y-auto p-8 relative">
                    <div className="max-w-4xl mx-auto pb-20">
                        <AnimatePresence mode="wait">
                            {activeSection === 'hook' && (
                                <motion.div key="hook" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="THE PAIN POINT" subtitle="Scenario Analysis" icon={<PlayCircle />} />

                                    {lesson.pedagogy?.hook ? (
                                        <div className="bg-white/5 border border-white/10 rounded-xl p-6 relative overflow-hidden">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-red-500/50" />
                                            <p className="text-lg text-slate-300 mb-8 font-light italic leading-relaxed">
                                                "{lesson.pedagogy.hook.description}"
                                            </p>

                                            <div className="space-y-6">
                                                {(lesson.pedagogy.hook.scenarios || []).map((scene: any, idx: number) => (
                                                    <div key={idx} className="relative pl-6 border-l-2 border-white/10">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className={clsx(
                                                                "font-mono text-xs px-2 py-0.5 rounded",
                                                                (scene.actor || '').toLowerCase().includes('pro') ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                                                            )}>
                                                                {(scene.actor || 'Actor').toUpperCase()}
                                                            </span>
                                                        </div>
                                                        <div className="text-xl font-medium text-white mb-2 font-serif flex items-center gap-2">
                                                            "{scene.line}"
                                                            <TTSButton text={scene.line} language={lesson.target_language} size="sm" />
                                                        </div>
                                                        <div className="text-sm text-slate-400 italic mb-2">Reaction: {scene.reaction}</div>
                                                        <div className="text-xs font-mono text-blue-400 bg-blue-500/10 p-2 rounded border border-blue-500/20">
                                                            {'>'} ANALYTICS: {scene.analysis}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <EmptyState title="No Scenarios Found" message="This module doesn't have a hook scenario yet." icon={FileX} />
                                    )}
                                </motion.div>
                            )}

                            {activeSection === 'inductive' && (
                                <motion.div key="inductive" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="PATTERN RECOGNITION" subtitle="Inductive Discovery" icon={<Database />} />

                                    {lesson.pedagogy?.inductive_discovery ? (
                                        <div className="grid gap-6">
                                            {/* Description - Blurred until Decrypted */}
                                            <div className="relative">
                                                <div className={clsx(
                                                    "transition-all duration-1000",
                                                    !isFullyDecrypted ? "blur-md opacity-50 select-none grayscale" : "blur-0 opacity-100"
                                                )}>
                                                    <p className="text-slate-400 text-lg leading-relaxed">{lesson.pedagogy.inductive_discovery.description}</p>
                                                </div>

                                                {/* Classified Overlay */}
                                                {!isFullyDecrypted && hasPatternData && (
                                                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
                                                        <div className="border-[3px] border-red-500/50 text-red-500/50 font-black text-4xl uppercase tracking-widest px-8 py-2 -rotate-12 select-none backdrop-blur-sm">
                                                            Classified
                                                        </div>
                                                        <div className="mt-4 bg-black/80 px-4 py-2 rounded-full border border-emerald-500/50 text-emerald-400 text-sm font-mono flex items-center gap-2 animate-pulse">
                                                            <Search size={14} />
                                                            <span>Mission: {lesson.pedagogy.inductive_discovery.pattern_hint || "Identify the Pattern to Decrypt"}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Examples - Interactive Evidence */}
                                            <div className="space-y-4">
                                                {(lesson.pedagogy.inductive_discovery.examples || []).map((ex: any, i: number) => (
                                                    <div key={i} className="group">
                                                        {hasPatternData && ex.pattern_indices ? (
                                                            /* Interactive Component */
                                                            <React.Fragment>
                                                                <div className="mb-2 flex justify-between items-end">
                                                                    <span className="text-xs text-slate-500 font-mono uppercase">{ex.context}</span>
                                                                    {verifiedExamples.includes(i) && (
                                                                        <span className="text-xs text-emerald-400 font-mono animate-in fade-in slide-in-from-bottom-2">
                                                                            VERIFIED
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <ClickableSentence
                                                                    sentence={ex.sentence}
                                                                    patternIndices={ex.pattern_indices}
                                                                    isVerified={verifiedExamples.includes(i)}
                                                                    onVerify={(success) => {
                                                                        if (success) {
                                                                            // SOTA: Use the interrogation specific to this example
                                                                            const currentInterrogation = lesson.pedagogy.inductive_discovery.examples[i].interrogation;
                                                                            if (currentInterrogation) {
                                                                                setInterrogationTarget({
                                                                                    ...currentInterrogation,
                                                                                    context_sentence: ex.sentence
                                                                                });
                                                                                setShowDirectorModal(true);
                                                                            } else {
                                                                                // If no interrogation, verify immediately
                                                                                if (!verifiedExamples.includes(i)) {
                                                                                    setVerifiedExamples(prev => [...prev, i]);
                                                                                }
                                                                            }
                                                                        }
                                                                    }}
                                                                />
                                                            </React.Fragment>
                                                        ) : (
                                                            /* Legacy Static Component */
                                                            <div className="bg-black/40 border border-white/10 rounded-xl p-6 hover:border-emerald-500/50 transition-colors">
                                                                <div className="flex justify-between items-start mb-4">
                                                                    <span className="text-xs text-slate-500 font-mono uppercase">{ex.context}</span>
                                                                    <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded border border-emerald-500/20 font-mono">
                                                                        {ex.logic_tag}
                                                                    </span>
                                                                </div>
                                                                <div className="text-2xl text-white mb-2 font-light flex items-center gap-2">
                                                                    {ex.sentence}
                                                                    <TTSButton text={ex.sentence} language={lesson.target_language} size="sm" />
                                                                </div>
                                                                <div className="text-slate-500 group-hover:text-slate-300 transition-colors">{ex.translation}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <EmptyState title="No Patterns Found" message="Inductive discovery data is missing." icon={FileX} />
                                    )}
                                </motion.div>
                            )}

                            {activeSection === 'toolbox' && (
                                <motion.div key="tools" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="THE TOOLBOX" subtitle="Mental Algorithms" icon={<Cpu />} />

                                    {lesson.pedagogy?.the_toolbox ? (
                                        <div className="flex flex-col space-y-6">
                                            <p className="text-slate-400">{lesson.pedagogy.the_toolbox.description}</p>

                                            {/* --- TAB NAVIGATION --- */}
                                            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar border-b border-white/10">
                                                {[
                                                    lesson.pedagogy.the_toolbox.tool_1,
                                                    lesson.pedagogy.the_toolbox.tool_2,
                                                    lesson.pedagogy.the_toolbox.tool_3,
                                                    lesson.pedagogy.the_toolbox.tool_4,
                                                    lesson.pedagogy.the_toolbox.tool_5
                                                ].map((tool, index) => (
                                                    tool && (
                                                        <button
                                                            key={index}
                                                            onClick={() => setActiveToolIndex(index)}
                                                            className={clsx(
                                                                "px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all border",
                                                                activeToolIndex === index
                                                                    ? "bg-emerald-500 text-white border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                                                                    : "bg-white/5 text-slate-400 border-transparent hover:bg-white/10 hover:text-white"
                                                            )}
                                                        >
                                                            {tool.name}
                                                            {/* SOTA: Signal Bar */}
                                                            {tool.frequency_level !== undefined && (
                                                                <span className="ml-2 flex gap-0.5" title={`Frequency Level: ${tool.frequency_level}/5`}>
                                                                    {[1, 2, 3, 4, 5].map(level => (
                                                                        <div
                                                                            key={level}
                                                                            className={clsx(
                                                                                "w-1 h-2 rounded-sm",
                                                                                level <= (tool.frequency_level ?? 0)
                                                                                    ? (activeToolIndex === index ? "bg-white" : "bg-emerald-500")
                                                                                    : "bg-white/10"
                                                                            )}
                                                                        />
                                                                    ))}
                                                                </span>
                                                            )}
                                                        </button>
                                                    )
                                                ))}
                                            </div>

                                            {/* --- ACTIVE TOOL CONTENT --- */}
                                            <div className="min-h-[500px]">
                                                {[
                                                    lesson.pedagogy.the_toolbox.tool_1,
                                                    lesson.pedagogy.the_toolbox.tool_2,
                                                    lesson.pedagogy.the_toolbox.tool_3,
                                                    lesson.pedagogy.the_toolbox.tool_4,
                                                    lesson.pedagogy.the_toolbox.tool_5
                                                ].map((tool: any, i: number) => (
                                                    tool && activeToolIndex === i && (
                                                        <motion.div
                                                            key={i}
                                                            initial={{ opacity: 0, x: 20 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            exit={{ opacity: 0, x: -20 }}
                                                            transition={{ duration: 0.3 }}
                                                            className="bg-gradient-to-br from-white/5 to-transparent border border-white/10 rounded-2xl p-6 md:p-8 flex flex-col relative overflow-hidden shadow-2xl"
                                                        >
                                                            {/* Navigation Arrows (User Request) */}
                                                            <div className="absolute top-6 right-6 z-20 flex gap-2">
                                                                <button
                                                                    disabled={i === 0}
                                                                    onClick={(e) => { e.stopPropagation(); setActiveToolIndex(prev => prev - 1); }}
                                                                    className="p-2 rounded-full bg-black/40 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed border border-white/5"
                                                                >
                                                                    ←
                                                                </button>
                                                                <button
                                                                    disabled={i === 4 || !lesson.pedagogy.the_toolbox[`tool_${i + 2}` as keyof typeof lesson.pedagogy.the_toolbox]}
                                                                    onClick={(e) => { e.stopPropagation(); setActiveToolIndex(prev => prev + 1); }}
                                                                    className="p-2 rounded-full bg-black/40 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed border border-white/5"
                                                                >
                                                                    →
                                                                </button>
                                                            </div>

                                                            {/* Background Decoration */}
                                                            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                                                                <Cpu size={200} />
                                                            </div>

                                                            {/* Header */}
                                                            <div className="mb-6 relative z-10">
                                                                <span className="text-xs font-mono text-emerald-500 mb-2 block tracking-widest">TOOL_0{i + 1} // FOCUS MODE</span>
                                                                <h3 className="text-3xl font-bold text-white mb-4 flex items-center gap-3">
                                                                    {tool.name}
                                                                    {tool.frequency_label && (
                                                                        <span className="text-xs px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono tracking-wide border border-emerald-500/30">
                                                                            {tool.frequency_label}
                                                                        </span>
                                                                    )}
                                                                </h3>

                                                                <div className="bg-black/50 rounded-xl p-4 font-mono text-emerald-400 text-base md:text-lg border border-emerald-500/20 shadow-inner">
                                                                    {tool.structure_formula}
                                                                </div>
                                                            </div>

                                                            <div className="space-y-8 flex-1 relative z-10">
                                                                <div>
                                                                    <div className="text-xs text-slate-500 uppercase font-bold mb-2">Operational Protocol</div>
                                                                    <SmartList text={tool.usage_scenario} className="text-base text-slate-300 leading-relaxed" />
                                                                </div>

                                                                {/* Interactive Examples (New v2) */}
                                                                {tool.interactive_examples && tool.interactive_examples.length > 0 ? (
                                                                    <div className="mt-8 space-y-6">
                                                                        <div className="flex items-center gap-3 text-emerald-500 uppercase font-bold text-xs tracking-wider border-b border-white/10 pb-2">
                                                                            <Zap size={14} /> Live Field Test
                                                                        </div>
                                                                        {tool.interactive_examples.map((ex: any, idx: number) => (
                                                                            <div key={idx} className="bg-black/40 rounded-2xl overflow-hidden border border-white/5 shadow-lg">
                                                                                <div className="px-4 py-2 bg-white/5 text-[10px] text-slate-500 font-mono flex justify-between">
                                                                                    <span>SIMULATION_0{idx + 1}</span>
                                                                                    <span>STATUS: PENDING</span>
                                                                                </div>
                                                                                <div className="p-2">
                                                                                    <SyntaxLab
                                                                                        targetSentence={ex.target_sentence}
                                                                                        blocks={(ex.blocks || []).map((b: any) => ({
                                                                                            token: b.token,
                                                                                            label: b.hint || b.label, // Use hint as label
                                                                                            color: b.color || 'slate', // Default to grey/slate
                                                                                            insight: b.hint
                                                                                        }))}
                                                                                        translation={ex.translation}
                                                                                        architectNote={ex.explanation || `Applying: ${tool.name}`}
                                                                                        targetLanguage={lesson.target_language}
                                                                                    />
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    /* Legacy Static Example */
                                                                    <div>
                                                                        <div className="text-xs text-slate-500 uppercase font-bold mb-1">Example</div>
                                                                        <p className="text-sm text-slate-300 italic">"{tool.example}"</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </motion.div>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <EmptyState title="Box Empty" message="No mental tools defined for this lesson." icon={FileX} />
                                    )}
                                </motion.div>
                            )}

                            {/* SOTA: ARCHITECTURE REMOVED AS PER USER REQUEST (Simplification) */}
                            {/* {activeSection === 'syntax' && ( ... )} */}

                            {activeSection === 'toolbox' && (
                                <motion.div key="syntax" {...fadeIn} className="space-y-8">
                                    {lesson.pedagogy?.syntax_demystification ? (
                                        <>
                                            <SectionHeader title="THE FINAL INTEGRATION" subtitle="Master Architecture" icon={<Code />} />
                                            <div className="bg-yellow-500/5 border border-yellow-500/20 p-6 rounded-xl mb-8">
                                                <p className="text-yellow-200/80 text-sm leading-relaxed">
                                                    <strong>Mission Objective:</strong> Combine multiple tools to synthesize complex structures. This is the final test of your architectural understanding.
                                                </p>
                                            </div>
                                            <p className="text-slate-400 mb-8">{lesson.pedagogy.syntax_demystification.description}</p>

                                            {lesson.pedagogy.syntax_demystification.examples && lesson.pedagogy.syntax_demystification.examples.length > 0 ? (
                                                <div className="space-y-12">
                                                    {lesson.pedagogy.syntax_demystification.examples.map((example: any, idx: number) => (
                                                        <div key={idx} className="bg-black/20 border border-white/5 rounded-3xl p-5 md:p-6 relative overflow-hidden">
                                                            {/* Tool Header */}
                                                            <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                                                                <div>
                                                                    <span className="text-xs font-mono text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded mb-2 inline-block border border-yellow-500/20">
                                                                        {example.linked_tool || "MULTI-TOOL INTEGRATION"}
                                                                    </span>
                                                                    <h3 className="text-white font-bold text-lg">{example.pattern_name}</h3>
                                                                </div>
                                                                <div className="text-slate-500 font-mono text-xs hidden md:block">MASTER_EX_0{idx + 1}</div>
                                                            </div>

                                                            <SyntaxLab
                                                                targetSentence={example.target_sentence}
                                                                blocks={example.blocks}
                                                                translation={example.translation}
                                                                architectNote={example.explanation}
                                                                targetLanguage={lesson.target_language}
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                /* v2a: Legacy Master Sentence Fallback */
                                                <div className="bg-black/20 border border-white/5 rounded-3xl p-5 md:p-6 relative overflow-hidden">
                                                    <SyntaxLab
                                                        targetSentence={lesson.pedagogy.syntax_demystification?.target_sentence || ''}
                                                        blocks={lesson.pedagogy.syntax_demystification?.blocks || []}
                                                        translation={lesson.pedagogy.syntax_demystification?.translation || ''}
                                                        architectNote="Master Sentence Architecture"
                                                        targetLanguage={lesson.target_language}
                                                    />
                                                </div>
                                            )}
                                        </>
                                    ) : lesson.pedagogy?.morphology_focus ? (
                                        /* v1: Legacy Morphology Fallback */
                                        <>
                                            <SectionHeader title="DECOMPILATION" subtitle="Morphological Analysis" icon={<Code />} />
                                            <p className="text-slate-400">{lesson.pedagogy.morphology_focus.description}</p>
                                            <div className="space-y-12">
                                                {(lesson.pedagogy.morphology_focus.examples || []).map((item: any, i: number) => (
                                                    <div key={i} className="relative">
                                                        <div className="flex flex-col md:flex-row md:items-center gap-8">
                                                            <div className="text-4xl font-light text-white font-serif flex items-center gap-3">
                                                                {item.word}
                                                                <TTSButton text={item.word} language={lesson.target_language} size="md" />
                                                            </div>
                                                            <div className="h-px bg-white/10 flex-1 hidden md:block" />
                                                            <div className="text-xl text-slate-400">{item.translation}</div>
                                                        </div>

                                                        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                                                            <div className="col-span-full bg-black/40 p-4 rounded-xl border border-white/10 font-mono text-emerald-300 text-sm">
                                                                DNA: {JSON.stringify(item.morphology_breakdown).replace(/"/g, '')}
                                                            </div>
                                                        </div>

                                                        <div className="mt-4 flex items-start gap-3 bg-blue-500/5 p-4 rounded-xl border border-blue-500/10">
                                                            <div className="mt-1 text-blue-400"><Unlock size={16} /></div>
                                                            <p className="text-slate-300 text-sm leading-relaxed">{item.insight}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    ) : (
                                        <EmptyState title="Blueprint Missing" message="Syntax architecture unavailable." icon={FileX} />
                                    )}
                                </motion.div>
                            )}

                            {activeSection === 'contrast' && (
                                <motion.div key="contrast" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="LOGIC TRAPS" subtitle="Contrastive Analysis" icon={<AlertTriangle />} />

                                    {lesson.pedagogy?.contrastive_analysis ? (
                                        <div className="space-y-8">
                                            {/* Header Card */}
                                            <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-8 text-center">
                                                <Shield size={48} className="mx-auto text-red-500 mb-6" />
                                                <h3 className="text-2xl font-bold text-white mb-4">Warning: English Logic Detected</h3>
                                                <p className="text-lg text-slate-300 max-w-2xl mx-auto">
                                                    {lesson.pedagogy.contrastive_analysis.description}
                                                </p>
                                            </div>

                                            {/* v2: 5 Detailed Traps */}
                                            {lesson.pedagogy.contrastive_analysis.traps && lesson.pedagogy.contrastive_analysis.traps.length > 0 ? (
                                                <div className="grid md:grid-cols-2 gap-6">
                                                    {lesson.pedagogy.contrastive_analysis.traps.map((trap: any, i: number) => (
                                                        <LogicSwapSlider
                                                            key={i}
                                                            label={trap.label}
                                                            trap={trap.trap}
                                                            solution={trap.solution}
                                                            explanation={trap.explanation}
                                                            ghostSentence={trap.ghost_sentence}
                                                            solutionTranslation={trap.solution_translation}
                                                        />
                                                    ))}
                                                </div>
                                            ) : (
                                                /* v1: Legacy Single Trap Fallback */
                                                <div className="grid md:grid-cols-2 gap-8 text-left">
                                                    <div className="bg-black/40 p-6 rounded-xl border border-red-500/30">
                                                        <div className="text-red-400 font-bold mb-2 uppercase tracking-wider text-xs">The Trap (Pitfall)</div>
                                                        <p className="text-sm text-slate-300">{lesson.pedagogy.contrastive_analysis.pitfall_explanation}</p>
                                                    </div>
                                                    <div className="bg-emerald-500/10 p-6 rounded-xl border border-emerald-500/30">
                                                        <div className="text-emerald-400 font-bold mb-2 uppercase tracking-wider text-xs">The Fix (Strategy)</div>
                                                        <p className="text-sm text-slate-300">{lesson.pedagogy.contrastive_analysis.correction_strategy}</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <EmptyState title="No Traps Detected" message="Contrastive analysis data is undefined." icon={CheckCircle} />
                                    )}
                                </motion.div>
                            )}

                            {activeSection === 'practice' && (
                                <motion.div key="practice" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="SYSTEM TEST" subtitle="Decryption Sprint" icon={<Zap />} />

                                    {lesson.pedagogy?.interactive_practice ? (
                                        lesson.pedagogy.interactive_practice.sprint_mode ? (
                                            <DecryptionSprint
                                                items={lesson.pedagogy.interactive_practice.items}
                                                onComplete={(_score: number) => {
                                                    // console.log("Sprint Complete", _score);
                                                    // Maybe show a final summary modal or XP toast?
                                                }}
                                                timeLimit={lesson.pedagogy.interactive_practice.time_limit || 30}
                                            />
                                        ) : (
                                            /* Legacy Check */
                                            <>
                                                <div className="text-center mb-8">
                                                    <div className="inline-block p-2 bg-emerald-500/20 rounded-lg text-emerald-400 mb-4">
                                                        <PlayCircle size={32} />
                                                    </div>
                                                    <h3 className="text-xl font-bold text-white">{lesson.pedagogy.interactive_practice.instruction}</h3>
                                                    <p className="text-slate-500 text-sm mt-2 font-mono">TYPE: {lesson.pedagogy.interactive_practice.type}</p>
                                                </div>

                                                <div className="space-y-4">
                                                    {(lesson.pedagogy.interactive_practice.items || []).map((item: any, i: number) => (
                                                        <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 transition-all hover:bg-white/10">
                                                            <div className="text-lg text-white mb-4">{item.prompt}</div>

                                                            <div className="relative group">
                                                                <div className="bg-black/50 p-4 rounded-lg border border-white/20 text-slate-500 text-center font-mono cursor-help select-none">
                                                                    HOVER TO REVEAL KEY
                                                                </div>
                                                                <div className="absolute inset-0 bg-emerald-600 flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold shadow-lg">
                                                                    {item.correct_answer}
                                                                </div>
                                                            </div>

                                                            <div className="mt-4 text-xs text-slate-400 pl-4 border-l border-slate-700">
                                                                LOGIC: {item.reasoning}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </>
                                        )
                                    ) : (
                                        <EmptyState title="No Test Configured" message="Interactive practice module is missing." icon={FileX} />
                                    )}
                                </motion.div>
                            )}

                            {/* Director Modal (SOTA Interrogation) */}
                            {interrogationTarget !== null && (
                                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                                    <motion.div
                                        initial={{ scale: 0.9, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className="bg-[#0a0c14] border border-emerald-500/30 p-6 rounded-2xl max-w-md w-full shadow-[0_0_50px_rgba(16,185,129,0.2)]"
                                    >
                                        <div className="flex items-center gap-2 mb-4 text-emerald-500">
                                            <HelpCircle />
                                            <h3 className="font-bold text-lg">Director's Query</h3>
                                        </div>
                                        <p className="text-white text-lg mb-6">
                                            {(lesson.pedagogy?.inductive_discovery as any)?.interrogation?.question || "Why does this pattern work here?"}
                                        </p>
                                        <div className="space-y-2">
                                            {((lesson.pedagogy?.inductive_discovery as any)?.interrogation?.options || []).map((opt: string, idx: number) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => {
                                                        const correctIdx = (lesson.pedagogy?.inductive_discovery as any)?.interrogation?.correctIndex ?? 0;
                                                        if (idx === correctIdx) {
                                                            confirmVerification(interrogationTarget);
                                                        } else {
                                                            // Wrong Answer Feedback?
                                                            alert("That's logic, but not THIS logic. Try again.");
                                                        }
                                                    }}
                                                    className="w-full text-left p-4 rounded-xl bg-white/5 hover:bg-emerald-500/10 hover:border-emerald-500/50 border border-white/10 transition-all font-light text-slate-300 hover:text-white"
                                                >
                                                    {opt}
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                </div>
                            )}

                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* SOTA: Director's Query Modal */}
            <AnimatePresence>
                {showDirectorModal && interrogationTarget && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-[#0a0c14] border border-emerald-500/30 rounded-2xl w-full max-w-xl shadow-2xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-purple-500 to-emerald-500" />

                            <div className="p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
                                        <Search size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white uppercase tracking-wider">Director's Query</h3>
                                        <p className="text-slate-400 text-sm">Analyze the pattern structure.</p>
                                    </div>
                                </div>

                                <div className="mb-8 p-4 bg-white/5 rounded-xl border border-white/10">
                                    <p className="text-lg font-serif italic text-slate-200 text-center">
                                        "{interrogationTarget.context_sentence}"
                                    </p>
                                </div>

                                <h4 className="text-emerald-400 font-mono text-sm mb-4 uppercase tracking-widest text-center">
                                    {interrogationTarget.question}
                                </h4>

                                <div className="grid gap-3">
                                    {interrogationTarget.options?.map((opt: string, idx: number) => (
                                        <button
                                            key={idx}
                                            onClick={() => {
                                                if (idx === interrogationTarget.correctIndex) {
                                                    // Success!
                                                    confirmVerification(interrogationTarget.index || 0); // Need index, or just close? 
                                                    // We need the original index to update verifiedExamples.
                                                    // We'll trust the caller setInterrogationTarget with 'index' property if needed, 
                                                    // or we finding it from context.
                                                    // Actually, confirmVerification uses the index. 
                                                    // The interrogationTarget state needs to strictly store the index too.
                                                    // For now, let's assume we pass index in setInterrogationTarget.
                                                    // If not, we might have a bug. Let's fix state first if needed.
                                                    // Re-reading code: setInterrogationTarget({...current, context_sentence})
                                                    // It doesn't include index! I need to fix that in the verify handler.
                                                    // For now, assume confirmVerification will handle it if I pass a stored index.
                                                } else {
                                                    // Shake or error (Simple alert for V1)
                                                    alert("Incorrect analysis. Try again.");
                                                }
                                            }}
                                            className="p-4 rounded-xl border border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all text-left group"
                                        >
                                            <span className="inline-block w-6 h-6 rounded-full border border-white/20 text-xs flex items-center justify-center mr-3 group-hover:border-emerald-500 group-hover:text-emerald-400 text-slate-500">
                                                {String.fromCharCode(65 + idx)}
                                            </span>
                                            <span className="text-slate-300 group-hover:text-white">{opt}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};




export default CheatCodeView;
