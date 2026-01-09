import React from 'react';
import { Wrench, Tag, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import SyntaxLab from '../Gamification/SyntaxLab';
import type { AnalyzedSentence } from '../../types/schema';

interface ReadingLabProps {
    selectedSentence: AnalyzedSentence | null;
    targetLanguage: string;
    // isMissingInkMode?: boolean; // Reserved for future
}

export const ReadingLab: React.FC<ReadingLabProps> = ({
    selectedSentence,
    targetLanguage,
}) => {
    // Empty State
    if (!selectedSentence) {
        return (
            <div className="hidden xl:flex w-[320px] h-full flex-col glass-panel rounded-2xl border-l border-white/10 shrink-0 bg-black/20">
                <div className="flex-1 flex flex-col items-center justify-center text-slate-600 p-6 text-center">
                    <Wrench size={32} className="mb-4 opacity-20" />
                    <p className="text-sm">The Lab is offline.<br />Select a sentence to analyze.</p>
                </div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="hidden xl:flex w-[320px] h-full flex-col glass-panel rounded-2xl border-l border-white/10 shrink-0 overflow-y-auto bg-black/20"
        >
            <div className="p-4 border-b border-white/5 bg-white/5">
                <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2 uppercase tracking-wider">
                    <Zap size={14} className="text-amber-400" />
                    Smart Analysis
                </h3>
            </div>

            <div className="p-4 space-y-6">
                {/* Smart Lesson / Construction Logic */}
                {selectedSentence.smartLesson && (
                    <div className="bg-gradient-to-br from-indigo-500/10 to-indigo-500/5 rounded-xl border border-indigo-500/20 p-5">
                        <div className="flex justify-between items-start mb-3">
                            <div className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                <Zap size={12} /> Core Logic
                            </div>
                            {selectedSentence.smartLesson.situation && (
                                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20">
                                    {selectedSentence.smartLesson.situation}
                                </span>
                            )}
                        </div>

                        <div className="text-lg font-mono text-white mb-2 font-medium tracking-tight">
                            {selectedSentence.smartLesson.construction}
                        </div>

                        <p className="text-sm text-indigo-200/70 leading-relaxed italic">
                            "{selectedSentence.smartLesson.constructionNote}"
                        </p>
                    </div>
                )}

                {/* Syntax Lab Section */}
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                            <Wrench size={12} /> Deconstruction
                        </h4>
                    </div>
                    <SyntaxLab
                        targetSentence={""}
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

                {/* Grammar Tags Section */}
                {selectedSentence.grammarTags.length > 0 && (
                    <div className="pt-4 border-t border-white/10">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2 mb-3">
                            <Tag size={12} /> Detected Patterns
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {selectedSentence.grammarTags.map((tag, i) => (
                                <span key={i} className="px-2 py-1 rounded-md bg-white/5 text-xs text-slate-400 border border-white/10">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};
