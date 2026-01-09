import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { Wrench, Languages, Minimize2 } from 'lucide-react';
import { tokenizeText } from '../../lib/tokenizer';
import SyntaxLab from '../Gamification/SyntaxLab';
import type { AnalyzedSentence } from '../../types/schema';

interface InteractiveSegmentProps {
    segment: AnalyzedSentence;
    isActive: boolean;
    isChat: boolean;
    xRayMode: boolean;
    isMissingInkMode: boolean; // New Prop
    selectedWord: { word: string } | null; // Context for highlighting
    selectionMode: 'sentence' | 'word';
    targetLanguage: string;
    onActivate: () => void;
    onWordClick: (word: string, e: React.MouseEvent) => void;
}

export const InteractiveSegment: React.FC<InteractiveSegmentProps> = ({
    segment,
    isActive,
    isChat,
    xRayMode,
    isMissingInkMode,
    selectedWord,
    selectionMode,
    targetLanguage,
    onActivate,
    onWordClick
}) => {
    const [mode, setMode] = useState<'normal' | 'deconstruct' | 'prose'>('normal');
    const [showLiteral, setShowLiteral] = useState(false);

    // If active, show tools
    const showTools = isActive && selectionMode === 'sentence';

    // Handler for Deconstruct Mode
    const handleDeconstruct = (e: React.MouseEvent) => {
        e.stopPropagation();
        setMode(mode === 'deconstruct' ? 'normal' : 'deconstruct');
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0.9 }}
            animate={{
                opacity: isActive ? 1 : 0.6,
                scale: isActive ? 1.02 : 1,
                marginLeft: isActive && !isChat ? '1rem' : '0'
            }}
            transition={{ duration: 0.3 }}
            onClick={onActivate}
            className={clsx(
                "relative rounded-xl transition-all duration-300 mb-6",
                isChat ? "p-4 mx-2" : "p-6",
                isActive ? "bg-white/10 border-l-4 border-emerald-500 shadow-2xl z-10" : "border-l-4 border-transparent hover:bg-white/5 cursor-pointer",
                isChat && segment.speaker !== 'Narrator' ? "w-fit max-w-[90%]" : "w-full",
                isChat && segment.speaker === 'Me' ? "ml-auto bg-emerald-900/20" : "",
                isChat && segment.speaker !== 'Me' && segment.speaker !== 'Narrator' ? "mr-auto bg-slate-800/40" : ""
            )}
        >
            {/* Toolbar (Only visible when active) */}
            <AnimatePresence>
                {showTools && mode !== 'deconstruct' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute -top-10 right-0 flex items-center gap-2"
                    >
                        <button
                            onClick={(e) => { e.stopPropagation(); setShowLiteral(!showLiteral); }}
                            className="p-2 rounded-lg bg-black/50 border border-white/10 text-slate-300 hover:text-white hover:bg-emerald-500/20 transition-colors text-xs font-bold flex items-center gap-2"
                            title="Toggle Literal vs Prose"
                        >
                            <Languages size={14} />
                            {showLiteral ? "Literal" : "Prose"}
                        </button>
                        <button
                            onClick={handleDeconstruct}
                            className="p-2 rounded-lg bg-black/50 border border-white/10 text-amber-400 hover:bg-amber-500/10 transition-colors text-xs font-bold flex items-center gap-2"
                            title="Deconstruct Sentence"
                        >
                            <Wrench size={14} />
                            Deconstruct
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Content Area */}
            <div>
                {/* Speaker Label (Chat only) */}
                {isChat && segment.speaker && segment.speaker !== 'Narrator' && (
                    <div className="text-[10px] text-slate-500 mb-1 font-bold uppercase tracking-widest">
                        {segment.speaker}
                    </div>
                )}

                {/* Main Text Render */}
                {mode === 'deconstruct' ? (
                    <div className="mt-2" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest flex items-center gap-2">
                                <Wrench size={12} /> The Deconstructor
                            </h4>
                            <button onClick={() => setMode('normal')} className="text-slate-500 hover:text-white"><Minimize2 size={16} /></button>
                        </div>
                        <SyntaxLab
                            targetSentence={segment.sentence}
                            translation={segment.translation}
                            // Map existing grammarAnalysis to blocks expected by SyntaxLab
                            blocks={(segment.grammarAnalysis || []).map(seg => ({
                                token: seg.segment,
                                label: seg.label || 'Part',
                                color: seg.color || 'slate',
                                insight: seg.label || '' // Fix: Ensure string, not undefined
                            }))}
                            architectNote={segment.smartLesson?.constructionNote || "Analyze the sentence structure."}
                            targetLanguage={targetLanguage}
                        />
                    </div>
                ) : (
                    <div className={clsx("text-xl leading-relaxed font-medium transition-all", isActive ? "text-white" : "text-slate-400")}>
                        {selectionMode === 'word' ? (
                            // Word Mode: Tokenized
                            tokenizeText(segment.sentence, targetLanguage).map((token, idx) => {
                                const isFocusWord = isActive && isMissingInkMode && segment.focusPoints?.some(p => token.text.toLowerCase().includes(p.toLowerCase()));
                                return !token.isWord ? <span key={idx}>{token.text}</span> : (
                                    <span
                                        key={idx}
                                        onClick={(e) => onWordClick(token.text, e)}
                                        className={clsx(
                                            "cursor-pointer transition-all duration-500",
                                            isFocusWord ? "blur-sm bg-slate-700 text-transparent hover:blur-none hover:bg-transparent hover:text-emerald-400 select-none" : "hover:text-emerald-400 hover:underline decoration-emerald-500/50 underline-offset-4",
                                            selectedWord?.word === token.text ? "text-emerald-400 font-bold" : (isFocusWord ? "text-transparent" : "text-slate-200")
                                        )}
                                    >
                                        {token.text}
                                    </span>
                                );
                            })
                        ) : (
                            // Sentence Mode: X-Ray or Plain
                            xRayMode && segment.grammarAnalysis ? (
                                <span>
                                    {segment.grammarAnalysis.map((seg, idx) => (
                                        <span
                                            key={idx}
                                            className={clsx(
                                                "mx-0.5 px-1 rounded transition-colors duration-500",
                                                seg.color === 'blue' && "bg-blue-500/20 text-blue-200",
                                                seg.color === 'red' && "bg-red-500/20 text-red-200",
                                                seg.color === 'green' && "bg-emerald-500/20 text-emerald-200",
                                                seg.color === 'yellow' && "bg-amber-500/20 text-amber-200",
                                                seg.color === 'gray' && "text-slate-300"
                                            )}
                                        >
                                            {seg.segment}
                                        </span>
                                    ))}
                                </span>
                            ) : (
                                <span>{segment.sentence}</span>
                            )
                        )}
                    </div>
                )}

                {/* Subtext (Translation/Literal) - Only if active & not deconstruct */}
                {isActive && mode !== 'deconstruct' && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 pt-4 border-t border-white/10"
                    >
                        <p className={clsx("text-sm transition-all", showLiteral ? "font-mono text-emerald-400" : "italic text-slate-400")}>
                            {showLiteral
                                ? (segment.literalTranslation || segment.smartLesson?.construction || "Literal translation unavailable.")
                                : segment.translation}
                        </p>
                        {segment.nuanceNote && (
                            <p className="mt-2 text-xs text-amber-500/80 font-medium">
                                <span className="uppercase tracking-widest text-[10px] opacity-70 mr-2">Editor's Note:</span>
                                {segment.nuanceNote}
                            </p>
                        )}
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};
