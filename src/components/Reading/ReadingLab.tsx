import React, { useState } from 'react';
import { Wrench, Microscope, Shuffle } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import SyntaxLab from '../Gamification/SyntaxLab';
import type { AnalyzedSentence, ReadingContent } from '../../types/schema';
import { EditorSummary } from './EditorSummary';

interface ReadingLabProps {
    selectedSentence: AnalyzedSentence | null;
    content: ReadingContent;
    targetLanguage: string;
}

export const ReadingLab: React.FC<ReadingLabProps> = ({
    selectedSentence,
    content,
    targetLanguage,
}) => {
    const [activeTool, setActiveTool] = useState<'deconstruct' | 'summary'>('deconstruct');

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="w-full xl:w-[450px] h-full flex flex-col bg-bg-surface backdrop-blur-xl border-l border-border-default shrink-0 overflow-y-auto shadow-2xl transition-all"
        >
            <div className="p-6 border-b border-border-default bg-bg-elevated flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-text-primary flex items-center gap-2 uppercase tracking-widest">
                        <Microscope size={16} className="text-warning" />
                        The Lab
                    </h3>
                </div>

                {/* Lab Tools Toggle */}
                <div className="flex bg-bg-elevated rounded-xl p-1.5 border border-border-default w-full">
                    <button
                        onClick={() => setActiveTool('deconstruct')}
                        className={clsx(
                            "flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2",
                            activeTool === 'deconstruct' ? "bg-primary-muted text-primary shadow-lg" : "text-text-muted hover:text-text-primary hover:bg-bg-surface"
                        )}
                    >
                        <Wrench size={14} />
                        Syntax
                    </button>
                    <button
                        onClick={() => setActiveTool('summary')}
                        className={clsx(
                            "flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2",
                            activeTool === 'summary' ? "bg-primary-muted text-primary shadow-lg" : "text-text-muted hover:text-text-primary hover:bg-bg-surface"
                        )}
                    >
                        <Shuffle size={14} />
                        Logic
                    </button>
                </div>
            </div>

            <div className="p-6 h-full flex flex-col">
                {activeTool === 'summary' ? (
                    <div className="flex-1">
                        <EditorSummary content={content} />
                    </div>
                ) : (
                    /* Syntax Lab Section (Deconstruction) */
                    selectedSentence ? (
                        <div className="flex-1 flex flex-col">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2">
                                    <Wrench size={12} /> Deconstruction
                                </h4>
                            </div>
                            <div className="bg-bg-elevated rounded-xl p-1 border border-border-subtle relative">
                                <div className="rounded-xl">
                                    <SyntaxLab
                                        key={selectedSentence.id}
                                        targetSentence={selectedSentence.sentence}
                                        translation={selectedSentence.translation}
                                        embedded={true}
                                        blocks={(selectedSentence.grammarAnalysis || []).map(seg => ({
                                            token: seg.segment,
                                            label: seg.label || 'Part',
                                            color: seg.color || 'slate',
                                            insight: seg.label || ''
                                        }))}
                                        architectNote={selectedSentence.smartLesson?.constructionNote || ""}
                                        targetLanguage={targetLanguage || 'German'}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-text-muted p-8 text-center opacity-50">
                            <Wrench size={48} className="mb-4 opacity-20" />
                            <p>Select a sentence to analyze syntax.</p>
                        </div>
                    )
                )}
            </div>
        </motion.div>
    );
};
