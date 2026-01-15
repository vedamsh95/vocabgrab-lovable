import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Info, X, Volume2, Loader2, Quote, Puzzle, Sparkles, Zap, Tag } from 'lucide-react';
import { useTTS } from '../../hooks/useTTS';
import { clsx } from 'clsx';
// SyntaxLab moved to ReadingLab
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
                    className="w-full lg:w-[320px] bg-bg-surface backdrop-blur-xl border-l border-border-default p-6 overflow-y-auto h-full flex flex-col shadow-2xl"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                                <BookOpen size={20} className="text-emerald-400" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">Dictionary</h3>
                                <p className="text-[10px] text-slate-500 font-mono">LIVE LOOKUP</p>
                            </div>
                        </div>
                        <button onClick={onCloseWord} className="p-2 hover:bg-bg-elevated rounded-full transition-colors group">
                            <X size={18} className="text-slate-500 group-hover:text-white" />
                        </button>
                    </div>

                    <div className="flex-1 space-y-8">
                        <div className="text-center space-y-4">
                            <h2 className="text-5xl font-serif font-medium text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400 filter drop-shadow-lg">
                                {selectedWord.word}
                            </h2>

                            <button
                                onClick={() => speak(selectedWord.word, targetLanguage)}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bg-elevated hover:bg-bg-surface border border-border-default transition-all text-primary text-sm font-medium group"
                            >
                                <Volume2 size={16} className="group-hover:scale-110 transition-transform" />
                                Listen
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
                                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Sparkles size={40} />
                                </div>
                                <div className="text-2xl text-emerald-300 font-light flex items-center justify-center min-h-[3rem]">
                                    {modelLoading && modelProgress ? (
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="flex items-center gap-2 text-sm text-emerald-300">
                                                <Loader2 className="animate-spin w-4 h-4" />
                                                <span>
                                                    {modelProgress.status === 'progress'
                                                        ? `Fetching... ${Math.round(modelProgress.progress || 0)}%`
                                                        : 'Initializing AI...'}
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        selectedWord.translation
                                    )}
                                </div>
                            </div>

                            {selectedWord.grammarTip && (
                                <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                                    <div className="flex items-center gap-2 mb-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                                        <Puzzle size={14} /> Usage Tip
                                    </div>
                                    <p className="text-sm text-indigo-200/80 leading-relaxed">
                                        {selectedWord.grammarTip}
                                    </p>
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
                    className="w-full lg:w-[320px] bg-bg-surface backdrop-blur-xl border-l border-border-default p-6 overflow-y-auto h-full flex flex-col shadow-2xl"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                                <Info size={20} className="text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">Inspector</h3>
                                <p className="text-[10px] text-slate-500 font-mono">SENTENCE DATA</p>
                            </div>
                        </div>
                        <button onClick={onCloseSentence} className="p-2 hover:bg-bg-elevated rounded-full transition-colors group">
                            <X size={18} className="text-slate-500 group-hover:text-white" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {/* Native Text */}
                        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 relative group">
                            <Quote size={20} className="text-slate-600 absolute top-4 left-4" />
                            <p className="text-lg font-medium text-white leading-relaxed pl-8">
                                {selectedSentence.sentence}
                            </p>
                        </div>

                        {/* Translation Toggle */}
                        <div className="bg-black/20 rounded-2xl p-1 border border-white/10 flex relative">
                            <div
                                className={clsx(
                                    "absolute top-1 bottom-1 w-[calc(50%-4px)] bg-bg-elevated rounded-xl border border-border-default shadow-sm transition-all duration-300",
                                    showLiteral ? "left-[calc(50%+2px)]" : "left-1"
                                )}
                            />
                            <button
                                onClick={() => setShowLiteral(false)}
                                className={clsx("flex-1 py-3 text-xs font-bold uppercase tracking-wider relative z-10 transition-colors", !showLiteral ? "text-white" : "text-slate-500 hover:text-slate-300")}
                            >
                                Meaning
                            </button>
                            <button
                                onClick={() => setShowLiteral(true)}
                                className={clsx("flex-1 py-3 text-xs font-bold uppercase tracking-wider relative z-10 transition-colors", showLiteral ? "text-emerald-400" : "text-slate-500 hover:text-slate-300")}
                            >
                                Literal
                            </button>
                        </div>

                        {/* Translation Display */}
                        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-900/50 border border-white/10 min-h-[100px] flex items-center justify-center text-center">
                            <p className={clsx(
                                "text-lg transition-all duration-500",
                                showLiteral ? "font-mono text-emerald-400 leading-relaxed" : "text-slate-300 font-light italic"
                            )}>
                                {showLiteral
                                    ? (selectedSentence.literalTranslation || "Literal translation unavailable.")
                                    : selectedSentence.translation}
                            </p>
                        </div>

                        {/* Smart Lesson / Construction Logic (Moved from Lab) */}
                        {selectedSentence.smartLesson && (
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
                        )}

                        {/* Grammar Tags (Moved from Lab) */}
                        {selectedSentence.grammarTags.length > 0 && (
                            <div className="space-y-2">
                                <div className="text-[10px] uppercase font-bold text-slate-500 tracking-widest pl-1 flex items-center gap-2">
                                    <Tag size={12} /> Detected Patterns
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {selectedSentence.grammarTags.map((tag, i) => (
                                        <span key={i} className="px-3 py-1.5 rounded-lg bg-bg-elevated hover:bg-bg-surface text-xs text-text-secondary border border-border-default transition-colors cursor-default">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Formation Note (NEW) */}
                        {selectedSentence.formationNote && (
                            <div className="space-y-2">
                                <div className="text-[10px] uppercase font-bold text-slate-500 tracking-widest pl-1">Grammar Logic</div>
                                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/10 text-purple-200/80 text-sm leading-relaxed">
                                    {selectedSentence.formationNote}
                                </div>
                            </div>
                        )}

                        {/* Nuance Note */}
                        {selectedSentence.nuanceNote && (
                            <div className="space-y-2">
                                <div className="text-[10px] uppercase font-bold text-amber-500/80 tracking-widest pl-1">Director's Note</div>
                                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-100/80 text-sm leading-relaxed italic">
                                    "{selectedSentence.nuanceNote}"
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            );
        }

        // Empty State (Refined)
        return (
            <div
                key="empty"
                className="hidden lg:flex w-full lg:w-[320px] h-full items-center justify-center bg-bg-surface rounded-2xl border-l border-border-default shrink-0"
            >
                <div className="text-center p-8 max-w-[200px]">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6 rotate-12">
                        <Info size={32} className="text-slate-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-400 mb-2">Inspector Ready</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">Select any word or sentence to inspect details.</p>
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
