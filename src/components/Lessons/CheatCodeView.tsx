import React, { useState, useEffect } from 'react';
import type { CheatCodeLesson } from '../../types/schema';
import { updateCheatCodeProgress } from '../../lib/storage'; // Import helper
import { Terminal, Shield, Cpu, Zap, AlertTriangle, PlayCircle, Database, FileX, CheckCircle, Search, Share2, Activity, BrainCircuit, Compass, Pin } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { InfographicModal, type ShareableContent } from '../Infographics/InfographicModal';
import EmptyState from '../Common/EmptyState';
import TTSButton from '../Common/TTSButton';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import LogicSwapSlider from '../Gamification/LogicSwapSlider';
import SyntaxLab from '../Gamification/SyntaxLab';
import ClickableSentence from '../Gamification/ClickableSentence';
import DecryptionSprint from '../Gamification/DecryptionSprint';
import BlueprintConstructor from '../Gamification/BlueprintConstructor';
import SyntaxBalanceScale from '../Gamification/SyntaxBalanceScale';
import LogicSwitchboard from '../Gamification/LogicSwitchboard';
import RealWorldPractice from '../Gamification/RealWorldPractice';
import LogicTrapMinefield from '../Gamification/LogicTrapMinefield';

// Enhanced View Component for "Cheat Code" Grammar Modules
const MobileNavTab = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
    <button
        onClick={onClick}
        className={clsx(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border",
            active
                ? "bg-primary/10 text-primary border-primary/20"
                : "text-text-muted hover:text-text-primary border-transparent bg-bg-elevated"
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
    const bulletColor = color === 'red' ? 'bg-error' :
        color === 'blue' ? 'bg-info' :
            color === 'pink' ? 'bg-pink-400' :
                color === 'purple' ? 'bg-accent' :
                    color === 'emerald' ? 'bg-primary' : 'bg-text-muted';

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





const SectionHeader = ({ title, subtitle, icon, actions }: { title: string, subtitle: string, icon: React.ReactNode, actions?: React.ReactNode }) => (
    <div className="flex items-center justify-between mb-8 border-b border-border-subtle pb-6">
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-bg-elevated flex items-center justify-center text-primary border border-border-subtle">
                {icon}
            </div>
            <div>
                <h2 className="text-2xl font-bold text-text-primary tracking-tight">{title}</h2>
                <p className="text-text-muted text-sm font-mono uppercase tracking-wider">{subtitle}</p>
            </div>
        </div>
        {actions}
    </div>
);

const CheatCodeView: React.FC<{ lesson: CheatCodeLesson; onClose: () => void; userId?: string }> = ({ lesson, onClose, userId }) => {
    const isMasterFlow = !!lesson.pedagogy?.blueprint_constructor;
    const [activeSection, setActiveSection] = useState<'hook' | 'inductive' | 'toolbox' | 'syntax' | 'contrast' | 'practice'>('hook');

    // Animation variants
    const fadeIn = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 } };

    // SRS: Mark as reviewed when opened (Simple "Immersive" trigger)
    // In a stricter system, we'd wait for 50% scroll or interaction
    useEffect(() => {
        if (lesson.topic_id && userId) {
            updateCheatCodeProgress(lesson.topic_id, userId);
        }
    }, [lesson.topic_id, userId]);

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

    const [showShareModal, setShowShareModal] = useState(false);

    const getShareableContent = (): ShareableContent => {
        const breakdown = lesson.pedagogy?.concept_breakdown;
        if (breakdown) {
            return {
                type: 'cheatcode',
                title: lesson.title,
                items: breakdown.mechanics.map(m => ({
                    toolName: m.name,
                    formula: m.rule_formula,
                    example: m.practice_examples?.[0]?.base_phrase || '',
                    usageScenario: m.usage_scenario
                }))
            };
        }

        const toolbox = lesson.pedagogy?.the_toolbox;
        if (!toolbox) return { type: 'cheatcode', title: lesson.title, items: [] };

        const tools = [
            toolbox.tool_1, toolbox.tool_2, toolbox.tool_3, toolbox.tool_4, toolbox.tool_5
        ].filter(Boolean).map((t: any) => ({
            toolName: t.name,
            formula: t.structure_formula,
            example: t.example,
            usageScenario: t.usage_scenario
        }));

        return {
            type: 'cheatcode',
            title: lesson.title,
            items: tools
        };
    };


    return (
        <div className="fixed inset-0 z-50 bg-bg-surface text-text-secondary font-sans flex flex-col overflow-hidden">
            {/* Top Bar / Terminal Header */}
            <div className="border-b border-border-default bg-bg-elevated backdrop-blur-md sticky top-0 z-10 w-full pt-[max(20px,env(safe-area-inset-top))]">
                <div className="max-w-4xl mx-auto w-full">
                    {/* Title Row */}
                    <div className="px-4 py-4 flex items-center justify-between text-center">
                        <div className="flex items-center gap-4">
                            {/* Button Removed from Header */}
                            <div>
                                <div className="flex items-center gap-2">
                                    <Terminal size={16} className="text-primary" />
                                    <h1 className="font-mono text-primary text-sm tracking-wider uppercase">
                                        {lesson.title || 'UNKNOWN_PROTOCOL'}
                                    </h1>
                                </div>
                                <div className="flex gap-4 text-[10px] text-text-muted font-mono mt-1">
                                    <span>ID: {lesson.topic_id || 'NULL'}</span>
                                    <span>LANG: {lesson.target_language.toUpperCase()}</span>
                                    <span>SEC_LEVEL: {lesson.difficulty.toUpperCase()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Desktop Navigation (Sticky Tabs - Integrated) */}
                    <div className="hidden md:flex items-center gap-6 px-8 overflow-x-auto no-scrollbar border-t border-border-default/10">
                        <TabButton active={activeSection === 'hook'} onClick={() => setActiveSection('hook')} icon={<PlayCircle size={18} />} label={isMasterFlow ? "01. The Blueprint" : "01. The Pain Point"} subtitle={isMasterFlow ? "Structural Foundation" : "Scenario Analysis"} color="blue" />
                        <TabButton active={activeSection === 'inductive'} onClick={() => setActiveSection('inductive')} icon={<Database size={18} />} label={isMasterFlow ? "02. Syntax Balance" : "02. Pattern Rec."} subtitle={isMasterFlow ? "Word Order & Dependencies" : "Inductive Discovery"} color="purple" />
                        <TabButton active={activeSection === 'toolbox'} onClick={() => setActiveSection('toolbox')} icon={<Cpu size={18} />} label="03. The Toolbox" subtitle={isMasterFlow ? "Logic Switchboard" : "Grammar Mechanics"} color="emerald" />
                        <TabButton active={activeSection === 'contrast'} onClick={() => setActiveSection('contrast')} icon={<AlertTriangle size={18} />} label="04. Logic Traps" subtitle="Contrastive Analysis" color="orange" />
                        <TabButton active={activeSection === 'practice'} onClick={() => setActiveSection('practice')} icon={<Zap size={18} />} label="05. System Test" subtitle="Verification" color="blue" />
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="md:hidden w-full border-b border-border-default bg-bg-elevated overflow-x-auto flex items-center px-4 py-2 gap-2 no-scrollbar shrink-0">
                    <MobileNavTab active={activeSection === 'hook'} onClick={() => setActiveSection('hook')} icon={<PlayCircle size={14} />} label={isMasterFlow ? "Blueprint" : "Pain Point"} />
                    <MobileNavTab active={activeSection === 'inductive'} onClick={() => setActiveSection('inductive')} icon={<Database size={14} />} label={isMasterFlow ? "Syntax Balance" : "Patterns"} />
                    <MobileNavTab active={activeSection === 'toolbox'} onClick={() => setActiveSection('toolbox')} icon={<Cpu size={14} />} label={isMasterFlow ? "Toolbox" : "Syntax Lab"} />
                    <MobileNavTab active={activeSection === 'contrast'} onClick={() => setActiveSection('contrast')} icon={<AlertTriangle size={14} />} label="Traps" />
                    <MobileNavTab active={activeSection === 'practice'} onClick={() => setActiveSection('practice')} icon={<Zap size={14} />} label="Test" />
                </div>

                {/* Main Content Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
                    <div className="max-w-4xl mx-auto pb-20">
                        <button onClick={onClose} className="mb-6 flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-elevated border border-border-default text-text-muted hover:text-text-primary hover:bg-bg-elevated-hover transition-colors text-sm font-bold">
                            ← Exit Protocol
                        </button>
                        <AnimatePresence mode="wait">
                            {activeSection === 'hook' && (
                                <motion.div key="hook" {...fadeIn} className="space-y-8">
                                    <SectionHeader title={isMasterFlow ? "BLUEPRINT CONSTRUCTOR" : "THE PAIN POINT"} subtitle={isMasterFlow ? "Phase 1: Structural Foundation" : "Scenario Analysis"} icon={<PlayCircle />} />

                                    {isMasterFlow && lesson.pedagogy?.blueprint_constructor ? (
                                        <BlueprintConstructor data={lesson.pedagogy.blueprint_constructor} onComplete={() => setActiveSection('inductive')} />
                                    ) : lesson.pedagogy?.hook ? (
                                        <div className="bg-bg-elevated border border-border-subtle rounded-xl p-6 relative overflow-hidden">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-error/50" />
                                            <p className="text-lg text-text-muted mb-8 font-light italic leading-relaxed">
                                                "{lesson.pedagogy.hook.description}"
                                            </p>

                                            {lesson.pedagogy.hook.emotional_stakes && (
                                                <div className="mb-6 flex items-center justify-between bg-error/10 border border-error/20 p-4 rounded-xl">
                                                    <div className="flex items-center gap-3">
                                                        <Activity className="text-error" size={20} />
                                                        <span className="font-bold text-text-primary text-sm uppercase tracking-wider">Social Tension</span>
                                                    </div>
                                                    <span className="text-error font-mono font-bold">{lesson.pedagogy.hook.emotional_stakes}</span>
                                                </div>
                                            )}

                                            <div className="space-y-6">
                                                {(lesson.pedagogy.hook.scenarios || []).map((scene: any, idx: number) => (
                                                    <div key={idx} className="relative pl-6 border-l-2 border-border-subtle">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className={clsx(
                                                                "font-mono text-xs px-2 py-0.5 rounded",
                                                                (scene.actor || '').toLowerCase().includes('pro') ? "bg-primary/20 text-primary" : "bg-error/20 text-error"
                                                            )}>
                                                                {(scene.actor || 'Actor').toUpperCase()}
                                                            </span>
                                                        </div>
                                                        <div className="text-xl font-medium text-text-primary mb-2 font-serif flex items-center gap-2">
                                                            "{scene.line}"
                                                            <TTSButton text={scene.line} language={lesson.target_language} size="sm" />
                                                        </div>
                                                        <div className="text-sm text-text-muted italic mb-2">Reaction: {scene.reaction}</div>
                                                        <div className="text-xs font-mono text-info bg-info/10 p-2 rounded border border-info/20">
                                                            {'>'} ANALYTICS: {scene.analysis}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <EmptyState title="No Data Found" message="This phase is structurally empty." icon={FileX} />
                                    )}
                                </motion.div>
                            )}

                            {activeSection === 'inductive' && (
                                <motion.div key="inductive" {...fadeIn} className="space-y-8">
                                    <SectionHeader title={isMasterFlow ? "SYNTAX BALANCE SCALE" : "PATTERN RECOGNITION"} subtitle={isMasterFlow ? "Phase 2: Word Order & Dependencies" : "Inductive Discovery"} icon={<Database />} />

                                    {isMasterFlow && lesson.pedagogy?.syntax_balance_scale ? (
                                        <SyntaxBalanceScale data={lesson.pedagogy.syntax_balance_scale} onComplete={() => setActiveSection('toolbox')} />
                                    ) : lesson.pedagogy?.inductive_discovery ? (
                                        <div className="grid gap-6">
                                            {/* Description - Blurred until Decrypted */}
                                            <div className="relative">
                                                <div className={clsx(
                                                    "transition-all duration-1000",
                                                    !isFullyDecrypted ? "blur-md opacity-50 select-none grayscale" : "blur-0 opacity-100"
                                                )}>
                                                    <p className="text-text-muted text-lg leading-relaxed">{lesson.pedagogy.inductive_discovery.description}</p>
                                                </div>

                                                {/* Classified Overlay */}
                                                {!isFullyDecrypted && hasPatternData && (
                                                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
                                                        <div className="border-[3px] border-error/50 text-error/50 font-black text-4xl uppercase tracking-widest px-8 py-2 -rotate-12 select-none backdrop-blur-sm">
                                                            Classified
                                                        </div>
                                                        <div className="mt-4 bg-bg-elevated px-4 py-2 rounded-full border border-primary/50 text-primary text-sm font-mono flex items-center gap-2 animate-pulse">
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
                                                                    <span className="text-xs text-text-muted font-mono uppercase">{ex.context}</span>
                                                                    {verifiedExamples.includes(i) && (
                                                                        <span className="text-xs text-primary font-mono animate-in fade-in slide-in-from-bottom-2">
                                                                            VERIFIED
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <ErrorBoundary label="Pattern Exercise" compact>
                                                                    <ClickableSentence
                                                                        sentence={ex.sentence}
                                                                        patternIndices={ex.pattern_indices}
                                                                        isVerified={verifiedExamples.includes(i)}
                                                                        onVerify={(success) => {
                                                                            if (success) {
                                                                                // MANDATORY MODAL: Always show interrogation
                                                                                const currentInterrogation = lesson.pedagogy?.inductive_discovery?.examples?.[i]?.interrogation;
                                                                                // Use data or fallback
                                                                                const interrogationData = currentInterrogation || {
                                                                                    question: "Why does this pattern work in this context?",
                                                                                    options: [
                                                                                        "It follows the grammatical rule we're learning",
                                                                                        "It's a common exception to the rule",
                                                                                        "It only works in informal speech"
                                                                                    ],
                                                                                    correctIndex: 0,
                                                                                    explanation: "This example demonstrates the core pattern."
                                                                                };
                                                                                setInterrogationTarget({
                                                                                    ...interrogationData,
                                                                                    context_sentence: ex.sentence,
                                                                                    index: i
                                                                                });
                                                                                setShowDirectorModal(true);
                                                                            }
                                                                        }}
                                                                    />
                                                                </ErrorBoundary>
                                                            </React.Fragment>
                                                        ) : (
                                                            /* Legacy Static Component */
                                                            <div className="bg-bg-elevated border border-border-subtle rounded-xl p-6 hover:border-primary/50 transition-colors">
                                                                <div className="flex justify-between items-start mb-4">
                                                                    <span className="text-xs text-text-muted font-mono uppercase">{ex.context}</span>
                                                                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded border border-primary/20 font-mono">
                                                                        {ex.logic_tag}
                                                                    </span>
                                                                </div>
                                                                <div className="text-2xl text-text-primary mb-2 font-light flex items-center gap-2">
                                                                    {ex.sentence}
                                                                    <TTSButton text={ex.sentence} language={lesson.target_language} size="sm" />
                                                                </div>
                                                                <div className="text-text-muted group-hover:text-text-secondary transition-colors">{ex.translation}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>

                                            {/* SOTA: Cognitive Bridge Reveal */}
                                            {isFullyDecrypted && lesson.pedagogy.inductive_discovery.cognitive_bridge && (
                                                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-8 bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 p-6 rounded-2xl shadow-lg">
                                                    <div className="flex items-center gap-3 mb-3">
                                                        <BrainCircuit className="text-primary" size={24} />
                                                        <h4 className="text-sm font-black text-primary uppercase tracking-widest">Cognitive Bridge Established</h4>
                                                    </div>
                                                    <p className="text-text-primary leading-relaxed text-lg">{lesson.pedagogy.inductive_discovery.cognitive_bridge}</p>
                                                </motion.div>
                                            )}
                                        </div>
                                    ) : (
                                        <EmptyState title="No Data Found" message="Syntax or pattern data is missing." icon={FileX} />
                                    )}
                                </motion.div>
                            )}

                            {activeSection === 'toolbox' && (
                                <motion.div key="tools" {...fadeIn} className="space-y-8">
                                    <SectionHeader
                                        title="THE TOOLBOX"
                                        subtitle={isMasterFlow ? "Logic Switchboard" : "Mental Algorithms"}
                                        icon={<Cpu />}
                                        actions={
                                            <button
                                                onClick={() => setShowShareModal(true)}
                                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary text-xs font-bold transition-all border border-border-subtle hover:border-primary/30"
                                            >
                                                <Share2 size={14} /> Share Tools
                                            </button>
                                        }
                                    />

                                    {lesson.pedagogy?.concept_breakdown ? (
                                        <LogicSwitchboard conceptData={lesson.pedagogy.concept_breakdown} onComplete={() => setActiveSection('contrast')} />
                                    ) : isMasterFlow && lesson.pedagogy?.the_toolbox && 'practice_sentences' in (lesson.pedagogy.the_toolbox.tool_1 as any || {}) ? (
                                        <LogicSwitchboard legacyData={lesson.pedagogy.the_toolbox as any} onComplete={() => setActiveSection('contrast')} />
                                    ) : lesson.pedagogy?.the_toolbox ? (
                                        <div className="flex flex-col space-y-6">
                                            <p className="text-text-muted">{(lesson.pedagogy.the_toolbox as any).description}</p>

                                            {/* --- TAB NAVIGATION --- */}
                                            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar border-b border-border-default">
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
                                                                    ? "bg-primary text-white border-primary shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                                                                    : "bg-bg-elevated text-text-muted border-border-default hover:bg-bg-surface hover:text-text-primary"
                                                            )}
                                                        >
                                                            Tool {index + 1}
                                                            {/* SOTA: Signal Bar */}
                                                            {(tool as any).frequency_level !== undefined && (
                                                                <span className="ml-2 flex gap-0.5" title={`Frequency Level: ${(tool as any).frequency_level}/5`}>
                                                                    {[1, 2, 3, 4, 5].map(level => (
                                                                        <div
                                                                            key={level}
                                                                            className={clsx(
                                                                                "w-1 h-2 rounded-sm",
                                                                                level <= ((tool as any).frequency_level ?? 0)
                                                                                    ? (activeToolIndex === index ? "bg-white" : "bg-primary")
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
                                                            className="bg-bg-elevated border border-border-default rounded-2xl p-6 md:p-8 flex flex-col relative overflow-hidden shadow-2xl"
                                                        >
                                                            {/* Header & Nav */}
                                                            <div className="mb-6 relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-4">
                                                                <div>
                                                                    <span className="text-xs font-mono text-primary mb-2 block tracking-widest">TOOL_0{i + 1} // FOCUS MODE</span>
                                                                    <h3 className="text-3xl font-bold text-text-primary mb-4 flex items-center gap-3">
                                                                        {tool.name}
                                                                        {tool.frequency_label && (
                                                                            <span className="text-xs px-2 py-1 rounded bg-primary/20 text-primary font-mono tracking-wide border border-primary/30">
                                                                                {tool.frequency_label}
                                                                            </span>
                                                                        )}
                                                                    </h3>
                                                                    <div className="bg-bg-surface rounded-xl p-4 font-mono text-primary text-base md:text-lg border border-primary/20 shadow-inner">
                                                                        {tool.structure_formula}
                                                                    </div>
                                                                </div>

                                                                {/* Navigation Buttons (Relative) */}
                                                                <div className="flex gap-2 self-end md:self-start">
                                                                    <button
                                                                        disabled={i === 0}
                                                                        onClick={(e) => { e.stopPropagation(); setActiveToolIndex(prev => prev - 1); }}
                                                                        className="px-4 py-2 rounded-lg bg-bg-surface text-text-muted hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed border border-border-default hover:bg-bg-elevated text-xs font-bold uppercase transition-all flex items-center gap-2"
                                                                    >
                                                                        ← PREV
                                                                    </button>
                                                                    <button
                                                                        disabled={i === 4 || !(lesson.pedagogy?.the_toolbox as any)[`tool_${i + 2}` as keyof typeof lesson.pedagogy.the_toolbox]}
                                                                        onClick={(e) => { e.stopPropagation(); setActiveToolIndex(prev => prev + 1); }}
                                                                        className="px-4 py-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 disabled:opacity-30 disabled:cursor-not-allowed border border-primary/30 text-xs font-bold uppercase transition-all flex items-center gap-2"
                                                                    >
                                                                        NEXT TOOL →
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <div className="space-y-8 flex-1 relative z-10">
                                                                <div>
                                                                    <div className="text-xs text-text-muted uppercase font-bold mb-2">Operational Protocol</div>
                                                                    <SmartList text={tool.usage_scenario} className="text-base text-text-secondary leading-relaxed" />
                                                                </div>

                                                                {tool.spatial_metaphor && (
                                                                    <div className="bg-bg-surface p-5 rounded-xl border border-border-default flex items-start gap-4 shadow-sm">
                                                                        <div className="p-2 bg-primary/10 text-primary rounded-lg shrink-0 mt-1"><Compass size={20} /></div>
                                                                        <div>
                                                                            <h4 className="text-xs font-bold text-text-primary uppercase tracking-widest mb-1.5 flex items-center gap-2">Spatial Metaphor</h4>
                                                                            <p className="text-text-secondary leading-relaxed">{tool.spatial_metaphor}</p>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* Interactive Examples (New v2) */}
                                                                {tool.interactive_examples && tool.interactive_examples.length > 0 ? (
                                                                    <div className="mt-8 space-y-6">
                                                                        <div className="flex items-center gap-3 text-primary uppercase font-bold text-xs tracking-wider border-b border-white/10 pb-2">
                                                                            <Zap size={14} /> Live Field Test
                                                                        </div>
                                                                        {tool.interactive_examples.map((ex: any, idx: number) => (
                                                                            <div key={idx} className="bg-bg-surface rounded-2xl overflow-hidden border border-border-default shadow-lg">
                                                                                <div className="px-4 py-2 bg-bg-elevated text-[10px] text-text-muted font-mono flex justify-between">
                                                                                    <span>SIMULATION_0{idx + 1}</span>
                                                                                    <span>STATUS: PENDING</span>
                                                                                </div>
                                                                                <div className="p-2">
                                                                                    <ErrorBoundary label="Syntax Exercise" compact>
                                                                                        <SyntaxLab
                                                                                            targetSentence={ex.target_sentence}
                                                                                            blocks={(ex.blocks || []).map((b: any) => ({
                                                                                                token: b.token,
                                                                                                label: b.hint || b.label,
                                                                                                color: b.color || 'slate',
                                                                                                insight: b.hint
                                                                                            }))}
                                                                                            translation={ex.translation}
                                                                                            architectNote={ex.explanation || `Applying: ${tool.name}`}
                                                                                            targetLanguage={lesson.target_language}
                                                                                        />
                                                                                    </ErrorBoundary>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    /* Legacy Static Example */
                                                                    <div>
                                                                        <div className="text-xs text-text-muted uppercase font-bold mb-1">Example</div>
                                                                        <p className="text-sm text-text-secondary italic">"{tool.example}"</p>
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



                            {activeSection === 'contrast' && (
                                <motion.div key="contrast" {...fadeIn} className="space-y-8">
                                    {isMasterFlow && lesson.pedagogy?.contrastive_analysis ? (
                                        <LogicTrapMinefield
                                            data={lesson.pedagogy.contrastive_analysis}
                                            onComplete={() => setActiveSection('practice')}
                                        />
                                    ) : (
                                        <>
                                            <SectionHeader title="LOGIC TRAPS" subtitle="Contrastive Analysis" icon={<AlertTriangle />} />

                                            {lesson.pedagogy?.contrastive_analysis ? (
                                                <div className="space-y-8">
                                                    {/* Header Card */}
                                                    <div className="bg-error/5 border border-error/20 rounded-2xl p-8 text-center">
                                                        <Shield size={48} className="mx-auto text-error mb-6" />
                                                        <h3 className="text-2xl font-bold text-text-primary mb-4">Warning: English Logic Detected</h3>
                                                        <p className="text-lg text-text-muted max-w-2xl mx-auto">
                                                            {lesson.pedagogy.contrastive_analysis.description}
                                                        </p>
                                                    </div>

                                                    {/* v2: 5 Detailed Traps */}
                                                    {lesson.pedagogy.contrastive_analysis.traps && lesson.pedagogy.contrastive_analysis.traps.length > 0 ? (
                                                        <div className="grid md:grid-cols-2 gap-6">
                                                            {lesson.pedagogy.contrastive_analysis.traps.map((trap: any, i: number) => (
                                                                <ErrorBoundary key={i} label={`Logic Trap ${i + 1}`} compact>
                                                                    <div className="flex flex-col gap-4">
                                                                        <LogicSwapSlider
                                                                            label={trap.label}
                                                                            trap={trap.trap}
                                                                            solution={trap.solution}
                                                                            explanation={trap.explanation}
                                                                            ghostSentence={trap.ghost_sentence}
                                                                            solutionTranslation={trap.solution_translation}
                                                                        />
                                                                        {trap.memory_anchor && (
                                                                            <div className="bg-orange-500/10 border border-orange-500/30 p-4 rounded-xl flex items-start gap-4 shadow-sm relative overflow-hidden">
                                                                                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl -mr-10 -mt-10" />
                                                                                <Pin className="text-orange-400 shrink-0 mt-0.5 relative z-10" size={18} />
                                                                                <span className="text-sm text-text-secondary leading-relaxed relative z-10"><strong className="text-orange-400">Memory Anchor &mdash;</strong> {trap.memory_anchor}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </ErrorBoundary>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        /* v1: Legacy Single Trap Fallback */
                                                        <div className="grid md:grid-cols-2 gap-8 text-left">
                                                            <div className="bg-bg-elevated p-6 rounded-xl border border-error/30">
                                                                <div className="text-error font-bold mb-2 uppercase tracking-wider text-xs">The Trap (Pitfall)</div>
                                                                <p className="text-sm text-text-secondary">{lesson.pedagogy.contrastive_analysis.pitfall_explanation}</p>
                                                            </div>
                                                            <div className="bg-primary/10 p-6 rounded-xl border border-primary/30">
                                                                <div className="text-primary font-bold mb-2 uppercase tracking-wider text-xs">The Fix (Strategy)</div>
                                                                <p className="text-sm text-text-secondary">{lesson.pedagogy.contrastive_analysis.correction_strategy}</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <EmptyState title="No Traps Detected" message="Contrastive analysis data is undefined." icon={CheckCircle} />
                                            )}
                                        </>
                                    )}
                                </motion.div>
                            )}

                            {activeSection === 'practice' && (
                                <motion.div key="practice" {...fadeIn} className="space-y-8">
                                    <SectionHeader title="SYSTEM TEST" subtitle="Real World Practice" icon={<Zap />} />

                                    {isMasterFlow && lesson.pedagogy?.real_world_practice ? (
                                        <RealWorldPractice
                                            data={lesson.pedagogy.real_world_practice}
                                            onComplete={() => {
                                                // Handle complete
                                                onClose();
                                            }}
                                        />
                                    ) : lesson.pedagogy?.interactive_practice ? (
                                        lesson.pedagogy.interactive_practice.sprint_mode ? (
                                            <ErrorBoundary label="Decryption Sprint" showRetry>
                                                <DecryptionSprint
                                                    items={lesson.pedagogy.interactive_practice.items}
                                                    onComplete={(_score: number) => {
                                                        // console.log("Sprint Complete", _score);
                                                    }}
                                                    timeLimit={lesson.pedagogy.interactive_practice.time_limit || 30}
                                                />
                                            </ErrorBoundary>
                                        ) : (
                                            /* Legacy Check */
                                            <>
                                                <div className="text-center mb-8">
                                                    <div className="inline-block p-2 bg-primary/20 rounded-lg text-primary mb-4">
                                                        <PlayCircle size={32} />
                                                    </div>
                                                    <h3 className="text-xl font-bold text-text-primary">{lesson.pedagogy.interactive_practice.instruction}</h3>
                                                    <p className="text-text-muted text-sm mt-2 font-mono">TYPE: {lesson.pedagogy.interactive_practice.type}</p>
                                                </div>

                                                <div className="space-y-4">
                                                    {(lesson.pedagogy.interactive_practice.items || []).map((item: any, i: number) => (
                                                        <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 transition-all hover:bg-white/10">
                                                            <div className="text-lg text-white mb-4">{item.prompt}</div>

                                                            <div className="relative group">
                                                                <div className="bg-bg-surface p-4 rounded-lg border border-border-default text-text-disabled text-center font-mono cursor-help select-none">
                                                                    HOVER TO REVEAL KEY
                                                                </div>
                                                                <div className="absolute inset-0 bg-primary flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold shadow-lg">
                                                                    {item.correct_answer}
                                                                </div>
                                                            </div>

                                                            <div className="mt-4 text-xs text-text-muted pl-4 border-l border-border-default">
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
                        className="fixed inset-0 z-[60] bg-bg-base/80 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-bg-surface border border-primary/30 rounded-2xl w-full max-w-xl shadow-2xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary" />

                            <div className="p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-primary/10 rounded-xl text-primary border border-primary/20">
                                        <Search size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white uppercase tracking-wider">Director's Query</h3>
                                        <p className="text-text-muted text-sm">Analyze the pattern structure.</p>
                                    </div>
                                </div>

                                <div className="mb-8 p-4 bg-white/5 rounded-xl border border-white/10">
                                    <p className="text-lg font-serif italic text-text-secondary text-center">
                                        "{interrogationTarget.context_sentence}"
                                    </p>
                                </div>

                                <h4 className="text-primary font-mono text-sm mb-4 uppercase tracking-widest text-center">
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
                                            className="p-4 rounded-xl border border-white/10 hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                                        >
                                            <span className="inline-block w-6 h-6 rounded-full border border-white/20 text-xs flex items-center justify-center mr-3 group-hover:border-primary group-hover:text-primary text-text-muted">
                                                {String.fromCharCode(65 + idx)}
                                            </span>
                                            <span className="text-text-secondary group-hover:text-text-primary">{opt}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {
                showShareModal && (
                    <InfographicModal
                        isOpen={showShareModal}
                        onClose={() => setShowShareModal(false)}
                        content={getShareableContent()}
                    />
                )
            }
        </div>
    );
};


const TabButton: React.FC<{
    active?: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
    subtitle: string;
    color?: string;
}> = ({ active, onClick, icon, label, subtitle }) => {
    return (
        <button
            onClick={onClick}
            className={
                clsx(
                    "flex items-center gap-2 md:gap-3 py-4 border-b-2 transition-all shrink-0 text-left group",
                    active ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text-primary"
                )
            }
        >
            <div className={clsx("hidden md:block p-1.5 md:p-2 rounded-lg transition-colors", active ? "bg-primary/10" : "bg-bg-elevated group-hover:bg-bg-elevated-hover")}>
                {icon}
            </div>
            <div>
                <div className="font-bold text-xs md:text-sm whitespace-nowrap">{label.split(':')[0]}</div>
                <div className="text-[9px] md:text-[10px] opacity-60 uppercase tracking-wider font-bold hidden md:block">{subtitle}</div>
            </div>
        </button >
    );
}

export default CheatCodeView;
