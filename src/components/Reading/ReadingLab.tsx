import React from 'react';
import { Wrench, Tag, Zap, Microscope } from 'lucide-react';
import { motion } from 'framer-motion';
import SyntaxLab from '../Gamification/SyntaxLab';
import type { AnalyzedSentence } from '../../types/schema';

interface ReadingLabProps {
    selectedSentence: AnalyzedSentence | null;
    targetLanguage: string;
}

export const ReadingLab: React.FC<ReadingLabProps> = ({
    selectedSentence,
    targetLanguage,
}) => {
    // Empty State
    if (!selectedSentence) {
        return (
            <div className="hidden xl:flex w-[320px] h-full flex-col glass-panel rounded-2xl border-l border-white/10 shrink-0 bg-black/20">
                <div className="flex-1 flex flex-col items-center justify-center text-slate-600 p-8 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6 -rotate-6">
                        <Wrench size={32} className="opacity-50" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-400 mb-2">Lab Offline</h3>
                    <p className="text-sm">Select a sentence to begin<br />structural analysis.</p>
                </div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="w-full xl:w-[320px] h-full flex-col bg-black/40 backdrop-blur-xl border-l border-white/10 shrink-0 overflow-y-auto shadow-2xl"
        >
            <div className="p-6 border-b border-white/5 bg-white/5 flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 uppercase tracking-widest">
                    <Microscope size={16} className="text-amber-400" />
                    The Lab
                </h3>
                <span className="text-[10px] font-mono text-slate-500 bg-black/40 px-2 py-1 rounded border border-white/5">
                    V.2.0
                </span>
            </div>

            <div className="p-6 space-y-8">
                {/* Smart Lesson / Construction Logic */}
                {selectedSentence.smartLesson ? (
                    <div className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-indigo-900/10 p-5 group">
                        <div className="absolute top-0 right-0 p-3 opacity-10">
                            <Zap size={64} />
                        </div>

                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                Core Logic
                            </div>
                            {selectedSentence.smartLesson.situation && (
                                <span className="text-[9px] bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-full border border-indigo-500/20 font-bold tracking-wide">
                                    {selectedSentence.smartLesson.situation.toUpperCase()}
                                </span>
                            )}
                        </div>

                        <div className="text-lg font-mono text-white mb-3 font-medium tracking-tight relative z-10">
                            {selectedSentence.smartLesson.construction}
                        </div>

                        <div className="relative z-10 pl-3 border-l-2 border-indigo-500/30">
                            <p className="text-xs text-indigo-200/80 leading-relaxed font-medium">
                                {selectedSentence.smartLesson.constructionNote}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="p-4 rounded-xl border border-dashed border-slate-700 bg-white/5 text-center">
                        <p className="text-xs text-slate-500">No Custom Logic Available</p>
                    </div>
                )}

                {/* Syntax Lab Section */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            <Wrench size={12} /> Deconstruction
                        </h4>
                    </div>
                    <div className="bg-black/20 rounded-xl p-1 border border-white/5">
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
                </div>

                {/* Grammar Tags Section */}
                {selectedSentence.grammarTags.length > 0 && (
                    <div className="pt-6 border-t border-white/5">
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2 mb-4">
                            <Tag size={12} /> Detected Patterns
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {selectedSentence.grammarTags.map((tag, i) => (
                                <span key={i} className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 border border-white/10 transition-colors cursor-default">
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
