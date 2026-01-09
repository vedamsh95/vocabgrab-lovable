import React from 'react';
import { Wrench, Microscope } from 'lucide-react';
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
            className="w-full xl:w-[450px] h-full flex-col bg-black/40 backdrop-blur-xl border-l border-white/10 shrink-0 overflow-y-auto shadow-2xl"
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

            <div className="p-6 h-full flex flex-col">
                {/* Syntax Lab Section (Deconstruction Only) */}
                <div className="flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            <Wrench size={12} /> Deconstruction
                        </h4>
                    </div>
                    <div className="bg-black/20 rounded-xl p-1 border border-white/5 relative">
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
            </div>
        </motion.div>
    );
};
