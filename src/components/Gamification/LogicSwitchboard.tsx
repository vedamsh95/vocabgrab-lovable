import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings2, ArrowRight, Wrench, Lightbulb, BookOpen, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import type { MasterToolboxPhase, MasterTool } from '../../types/schema';

interface LogicSwitchboardProps {
    data: MasterToolboxPhase;
    onComplete?: () => void;
}

export const LogicSwitchboard: React.FC<LogicSwitchboardProps> = ({ data, onComplete }) => {
    const tools = [data.tool_1, data.tool_2, data.tool_3, data.tool_4, data.tool_5].filter(Boolean) as MasterTool[];
    const [activeToolIndex, setActiveToolIndex] = useState(0);
    const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
    const [activeSwitchId, setActiveSwitchId] = useState<string | null>(null);

    const activeTool = tools[activeToolIndex];
    if (!activeTool) return null;

    const activeSentence = activeTool.practice_sentences?.[currentSentenceIndex];
    if (!activeSentence) return null;

    const currentDisplaySentence = activeSwitchId
        ? activeSentence.logic_switches.find(s => s.id === activeSwitchId)?.transformed_sentence
        : activeSentence.base_sentence;

    const currentDisplayTranslation = activeSwitchId
        ? activeSentence.logic_switches.find(s => s.id === activeSwitchId)?.transformed_translation
        : activeSentence.base_translation;

    const activeSwitchData = activeSentence.logic_switches.find(s => s.id === activeSwitchId);

    const handleSwitchToggle = (switchId: string) => {
        if (activeSwitchId === switchId) {
            setActiveSwitchId(null); // toggle off
        } else {
            setActiveSwitchId(switchId);
        }
    };

    const handleToolChange = (index: number) => {
        setActiveToolIndex(index);
        setCurrentSentenceIndex(0);
        setActiveSwitchId(null);
    };

    const handleNextSentence = () => {
        if (currentSentenceIndex < (activeTool.practice_sentences?.length || 0) - 1) {
            setCurrentSentenceIndex(prev => prev + 1);
            setActiveSwitchId(null);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
            {/* Phase Intro Header */}
            <div className="bg-slate-900/50 dark:bg-slate-800/50 rounded-2xl p-6 border border-amber-500/20 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-amber-500/20 rounded-lg text-amber-500">
                        <Wrench className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold tracking-widest text-amber-500 uppercase">Grammar Toolbox</h3>
                </div>
                <p className="text-sm font-medium text-slate-400 leading-snug">
                    {data.introduction}
                </p>
            </div>

            {/* Tool Navigation */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
                {tools.map((tool, index) => (
                    <button
                        key={`tool-nav-${index}`}
                        onClick={() => handleToolChange(index)}
                        className={clsx(
                            "snap-center shrink-0 px-4 py-2.5 rounded-xl font-bold text-sm tracking-wide transition-all border",
                            activeToolIndex === index
                                ? "bg-amber-500 text-white border-amber-600 shadow-lg shadow-amber-500/20"
                                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                        )}
                    >
                        {tool.name}
                    </button>
                ))}
            </div>

            {/* Active Tool View */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={`tool-view-${activeToolIndex}-${currentSentenceIndex}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="flex flex-col space-y-4"
                >
                    {/* Spatial Metaphor / Scenario Note */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 bg-amber-50 dark:bg-amber-900/10 rounded-xl p-4 border border-amber-200 dark:border-amber-500/20 flex gap-3">
                            <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                                <span className="text-sm font-bold text-amber-800 dark:text-amber-400 block mb-1">Mental Blueprint</span>
                                <span className="text-sm text-amber-900/80 dark:text-amber-200/80">
                                    {activeTool.spatial_metaphor}
                                    {activeTool.structure_formula && (
                                        <div className="mt-2 font-mono text-xs bg-amber-500/10 border border-amber-500/20 p-2 rounded text-amber-700 dark:text-amber-300">
                                            {activeTool.structure_formula}
                                        </div>
                                    )}
                                </span>
                            </div>
                        </div>

                        {/* Sentence Progress */}
                        <div className="shrink-0 flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                            <div className="text-center">
                                <span className="text-xs font-bold text-slate-400 uppercase block mb-1">Scenario</span>
                                <span className="text-lg font-bold text-slate-700 dark:text-slate-300">
                                    {currentSentenceIndex + 1} / {activeTool.practice_sentences?.length || 1}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* The Output Display */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-inner relative overflow-hidden transition-all duration-500">
                        {/* Status Label */}
                        <div className="absolute top-4 right-4 text-[10px] font-bold tracking-widest uppercase px-2 py-1 rounded bg-slate-100 dark:bg-slate-900 text-slate-400">
                            {activeSwitchId ? "Switch Active" : "Base State"}
                        </div>

                        <div className="flex flex-col items-center justify-center min-h-[120px] text-center space-y-2 mt-4">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentDisplaySentence || "empty"}
                                    initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                    exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                                    transition={{ duration: 0.3 }}
                                    className="text-2xl md:text-3xl font-medium text-slate-800 dark:text-white"
                                >
                                    {currentDisplaySentence}
                                </motion.div>
                            </AnimatePresence>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentDisplayTranslation || "empty_trans"}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-sm text-slate-500 dark:text-slate-400 italic"
                                >
                                    "{currentDisplayTranslation}"
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Next Scenario Button */}
                    {currentSentenceIndex < (activeTool.practice_sentences?.length || 0) - 1 && (
                        <div className="flex justify-end">
                            <button
                                onClick={handleNextSentence}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-bold transition-colors"
                            >
                                <RefreshCw className="w-4 h-4" /> Try Another Scenario
                            </button>
                        </div>
                    )}

                    {/* Structural Change X-Ray (Only visible when a switch is active) */}
                    <AnimatePresence>
                        {activeSwitchData && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="bg-indigo-50 dark:bg-indigo-900/10 rounded-xl p-4 border border-indigo-200 dark:border-indigo-500/20 flex gap-3">
                                    <BookOpen className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-sm font-bold text-indigo-800 dark:text-indigo-400 block mb-1">Structural Change</span>
                                        <span className="text-sm text-indigo-900/80 dark:text-indigo-200/80">{activeSwitchData.structural_change_explanation}</span>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* The Switches */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {activeSentence.logic_switches.map((logicSwitch) => {
                            const isActive = activeSwitchId === logicSwitch.id;
                            return (
                                <button
                                    key={logicSwitch.id}
                                    onClick={() => handleSwitchToggle(logicSwitch.id)}
                                    className={clsx(
                                        "relative flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all duration-300 group overflow-hidden",
                                        isActive
                                            ? "bg-amber-500 border-amber-500 shadow-md translate-y-0 text-white"
                                            : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-300 dark:hover:border-amber-700 text-slate-700 dark:text-slate-300 hover:translate-y-[-2px] hover:shadow-sm"
                                    )}
                                >
                                    {/* Small toggle indicator */}
                                    <div className={clsx(
                                        "absolute top-3 right-3 w-2 h-2 rounded-full transition-colors",
                                        isActive ? "bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" : "bg-slate-200 dark:bg-slate-700"
                                    )} />

                                    <Settings2 className={clsx("w-6 h-6 mb-2 transition-transform duration-500", isActive && "rotate-90")} />
                                    <span className="text-sm font-bold tracking-tight mb-1">{logicSwitch.name}</span>
                                    <span className={clsx("text-xs opacity-80 leading-tight", isActive ? "text-amber-100" : "text-slate-500")}>
                                        {logicSwitch.description}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </motion.div>
            </AnimatePresence>

            {onComplete && (
                <div className="flex justify-center mt-8">
                    <button
                        onClick={onComplete}
                        className="px-8 py-3 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold tracking-wide hover:scale-105 transition-transform flex items-center gap-2"
                    >
                        Mastery Complete <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default LogicSwitchboard;
