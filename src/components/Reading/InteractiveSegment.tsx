import React from 'react';
import { clsx } from 'clsx';
// import { motion } from 'framer-motion'; // Unused now
import type { AnalyzedSentence } from '../../types/schema';

interface InteractiveSegmentProps {
    segment: AnalyzedSentence;
    isActive: boolean;
    isChat: boolean;
    xRayMode: boolean;
    isMissingInkMode: boolean;
    selectedWord: { word: string } | null;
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
    onActivate,
    onWordClick
}) => {
    // Helper to get X-Ray color (kept logic)
    const getXRayColor = (word: string) => {
        if (!xRayMode || !segment.grammarAnalysis) return '';
        const lowerWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
        const analysis = segment.grammarAnalysis.find(a =>
            a.segment.toLowerCase().includes(lowerWord) || lowerWord.includes(a.segment.toLowerCase())
        );
        if (!analysis) return '';

        // Map labels to colors
        const label = analysis.label?.toLowerCase() || '';
        if (label.includes('subject') || label.includes('noun')) return 'text-blue-300 font-bold';
        if (label.includes('verb')) return 'text-red-300 font-bold';
        if (label.includes('object') || label.includes('place')) return 'text-emerald-300 font-bold';
        if (label.includes('adj') || label.includes('adv')) return 'text-amber-300 font-bold';
        return '';
    };

    const isWordFocus = (word: string) => {
        if (!isMissingInkMode || !segment.focusPoints) return false;
        const cleanWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
        return segment.focusPoints.some(pt => pt.toLowerCase().includes(cleanWord) || cleanWord.includes(pt.toLowerCase()));
    };

    return (
        <span
            onClick={onActivate}
            className={clsx(
                "transition-all duration-200 inline decoration-clone rounded py-1 px-1 mx-0.5 box-decoration-clone leading-loose", // Inline flow styles
                isChat ? "block w-fit mb-4 p-3 rounded-lg mx-2" : "", // Keep chat distinct
                isActive && !isChat ? "bg-white/10 shadow-sm" : !isChat && "cursor-pointer hover:bg-white/5",
                isChat && segment.speaker !== 'Narrator' ? "max-w-[90%]" : "",
                isChat && segment.speaker === 'Me' ? "ml-auto bg-emerald-900/20 border border-emerald-500/20" : "",
                isChat && segment.speaker !== 'Me' && segment.speaker !== 'Narrator' ? "mr-auto bg-slate-800/40 border border-white/5" : ""
            )}
        >
            {/* Content Area */}
            <span>
                {/* Speaker Label (Chat only) */}
                {isChat && segment.speaker && segment.speaker !== 'Narrator' && (
                    <div className="text-[10px] text-slate-500 mb-1 font-bold uppercase tracking-widest">
                        {segment.speaker}
                    </div>
                )}

                {/* Main Text Render */}
                <span
                    className={clsx(
                        isChat ? "text-base lg:text-lg leading-relaxed block" : "text-lg lg:text-xl",
                        isActive ? "text-white" : "text-slate-300"
                    )}
                >
                    {segment.sentence.split(' ').map((word, i) => {
                        const isBlurred = isWordFocus(word) &&
                            (!selectedWord || selectedWord.word.toLowerCase() !== word.toLowerCase().replace(/[.,!?;:]/g, ''));

                        return (
                            <span
                                key={i}
                                onClick={(e) => {
                                    if (selectionMode === 'word' || isMissingInkMode) {
                                        onWordClick(word.replace(/[.,!?;:]/g, ''), e);
                                    }
                                }}
                                className={clsx(
                                    "inline-block mr-1.5 transition-all duration-200 rounded px-0.5",
                                    getXRayColor(word),
                                    (selectionMode === 'word' || isMissingInkMode) && "hover:bg-white/10 hover:text-white cursor-pointer",
                                    isBlurred ? "blur-md bg-purple-500/20 text-transparent select-none" : ""
                                )}
                            >
                                {word}
                            </span>
                        );
                    })}
                </span>
            </span>
        </span>
    );
};
