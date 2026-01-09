import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Info, X, Volume2, Loader2, Wrench, Languages, Quote } from 'lucide-react';
import { useTTS } from '../../hooks/useTTS';
import { clsx } from 'clsx';
import SyntaxLab from '../Gamification/SyntaxLab';
import type { AnalyzedSentence } from '../../types/schema';

interface ReadingInspectorProps {
    selectedWord: { word: string; translation: string; grammarTip?: string } | null;
    selectedSentence: AnalyzedSentence | null;
    onCloseWord: () => void;
    onCloseSentence: () => void;
    targetLanguage: string;
    modelLoading?: boolean;
    modelProgress?: { status: string; file: string; progress: number } | null;
}

export const ReadingInspector: React.FC<ReadingInspectorProps> = ({
    selectedWord,
    selectedSentence,
    onCloseWord,
    onCloseSentence,
    targetLanguage,
    modelLoading,
    modelProgress
}) => {
    const { speak } = useTTS();
    const [showLiteral, setShowLiteral] = useState(false);

    // Determine content to render
    const content = () => {
        if (selectedWord) {
            return (
                <motion.div
                    key="word-panel"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="w-full lg:w-[400px] glass-panel rounded-2xl p-6 overflow-y-auto border-l border-white/10 h-full"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <BookOpen size={20} className="text-emerald-400" />
                            Word Lookup
                        </h3>
                        <button onClick={onCloseWord} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                            <X size={20} className="text-slate-400" />
                        </button>
                    </div>
                    <div className="space-y-6">
                        <div className="p-6 rounded-xl bg-white/5 border border-white/10 text-center">
                            <div className="flex items-center justify-center gap-3 mb-2">
                                <h2 className="text-3xl font-bold text-white">{selectedWord.word}</h2>
                                <button
                                    onClick={() => speak(selectedWord.word, targetLanguage)}
                                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-emerald-400"
                                    title="Listen"
                                >
                                    <Volume2 size={24} />
                                </button>
                            </div>
                            <div className="text-xl text-emerald-400 min-h-[2rem] flex items-center justify-center">
                                {modelLoading && modelProgress ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="flex items-center gap-2 text-sm text-emerald-300">
                                            <Loader2 className="animate-spin w-4 h-4" />
                                            <span>
                                                {modelProgress.status === 'progress'
                                                    ? `Downloading model... ${Math.round(modelProgress.progress || 0)}%`
                                                    : 'Initializing AI...'}
                                            </span>
                                        </div>
                                        {modelProgress.file && (
                                            <span className="text-xs text-slate-500 max-w-[200px] truncate">
                                                {modelProgress.file}
                                            </span>
                                        )}
                                    </div>
                                ) : (
                                    selectedWord.translation
                                )}
                            </div>
                            {selectedWord.grammarTip && (
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <span className="px-2 py-1 rounded bg-white/10 text-xs text-slate-400">
                                        {selectedWord.grammarTip}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            );
        }

        if (selectedSentence) {
            return (
                <motion.div
                    key="sentence-panel"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="w-full lg:w-[400px] glass-panel rounded-2xl p-6 overflow-y-auto border-l border-white/10 h-full"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <Info size={20} className="text-emerald-400" />
                            The Inspector
                        </h3>
                        <button onClick={onCloseSentence} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                            <X size={20} className="text-slate-400" />
                        </button>
                    </div>
                    <div className="space-y-6">
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="flex items-start gap-3 mb-3">
                                <Quote size={16} className="text-slate-500 shrink-0 mt-1" />
                                <p className="text-lg font-medium text-white leading-relaxed">{selectedSentence.sentence}</p>
                            </div>
                            <div className="pl-7 relative">
                                <div className="absolute -top-3 right-0">
                                    <button
                                        onClick={() => setShowLiteral(!showLiteral)}
                                        className="p-1.5 rounded-lg bg-black/40 text-slate-400 hover:text-white hover:bg-emerald-500/20 transition-colors"
                                        title={showLiteral ? "Switch to Prose" : "Switch to Literal"}
                                    >
                                        <Languages size={14} />
                                    </button>
                                </div>
                                <p className={clsx("transition-all", showLiteral ? "font-mono text-emerald-400 text-sm" : "text-slate-400 italic")}>
                                    {showLiteral
                                        ? (selectedSentence.literalTranslation || selectedSentence.smartLesson?.construction || "Literal translation unavailable.")
                                        : selectedSentence.translation}
                                </p>
                            </div>
                        </div>
                        {selectedSentence.nuanceNote && (
                            <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10">
                                <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                    Director's Note
                                </h4>
                                <p className="text-sm text-amber-100/80 italic leading-relaxed">
                                    "{selectedSentence.nuanceNote}"
                                </p>
                            </div>
                        )}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                    <Wrench size={12} /> The Architecture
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
                        {selectedSentence.grammarTags.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
                                {selectedSentence.grammarTags.map((tag, i) => (
                                    <span key={i} className="px-2 py-1 rounded-md bg-white/5 text-xs text-slate-400 border border-white/10">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            );
        }

        // Empty State (Implicitly returned if neither active)
        return (
            <div
                key="empty"
                className="hidden lg:flex w-full lg:w-[400px] h-full items-center justify-center text-slate-500 glass-panel rounded-2xl border-l border-white/10 shrink-0"
            >
                <div className="text-center p-6">
                    <BookOpen size={48} className="mx-auto mb-4 opacity-20" />
                    <p>Select a sentence to open<br />The Inspector</p>
                </div>
            </div>
        );
    };

    return (
        <AnimatePresence mode="wait">
            {content()}
        </AnimatePresence>
    );
};
