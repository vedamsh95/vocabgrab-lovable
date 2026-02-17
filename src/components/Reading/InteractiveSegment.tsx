import React, { useState, useEffect } from 'react';
import { clsx } from 'clsx';
// import { motion } from 'framer-motion'; // Unused now
import type { AnalyzedSentence } from '../../types/schema';
import { useProgressStore } from '../../store/useProgressStore';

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
    // --- State for Cloze Mode ---
    const [guesses, setGuesses] = useState<Record<number, string>>({});
    const [solvedIndices, setSolvedIndices] = useState<Record<number, boolean>>({});

    // --- State for Hover X-Ray ---
    const [isHovered, setIsHovered] = useState(false);

    // --- Gamification ---
    const { addXP } = useProgressStore();

    // Reset when mode or segment changes
    useEffect(() => {
        setGuesses({});
        setSolvedIndices({});
    }, [isMissingInkMode, segment.id]);

    // Helper to get X-Ray color (kept logic + Hover)
    const getXRayColor = (word: string) => {
        if ((!xRayMode && !isHovered) || !segment.grammarAnalysis) return '';
        const lowerWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
        const analysis = segment.grammarAnalysis.find(a =>
            a.segment.toLowerCase().includes(lowerWord) || lowerWord.includes(a.segment.toLowerCase())
        );
        if (!analysis) return '';

        // Map labels to colors
        const label = analysis.label?.toLowerCase() || '';
        if (label.includes('subject') || label.includes('noun')) return 'text-info-light font-bold';
        if (label.includes('verb')) return 'text-error-light font-bold';
        if (label.includes('object') || label.includes('place')) return 'text-primary-light font-bold';
        if (label.includes('adj') || label.includes('adv')) return 'text-warning-light font-bold';
        return '';
    };

    const isWordFocus = (word: string) => {
        if (!isMissingInkMode || !segment.focusPoints) return false;
        const cleanWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
        return segment.focusPoints.some(pt => pt.toLowerCase().includes(cleanWord) || cleanWord.includes(pt.toLowerCase()));
    };

    const handleGuess = (index: number, word: string, guess: string) => {
        setGuesses(prev => ({ ...prev, [index]: guess }));

        const cleanTarget = word.toLowerCase().replace(/[.,!?;:]/g, '');
        const cleanGuess = guess.toLowerCase();

        if (cleanGuess === cleanTarget) {
            if (!solvedIndices[index]) { // Only award XP if not already solved
                setSolvedIndices(prev => ({ ...prev, [index]: true }));
                addXP(2); // +2 XP Reward
            }
        }
    };

    return (
        <span
            onClick={() => {
                // Only allow sentence activation if NOT in word mode
                // This prevents "fat finger" clicks on the segment padding from triggering the sheet
                if (selectionMode !== 'word') {
                    onActivate();
                }
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={clsx(
                "transition-all duration-200 inline decoration-clone rounded py-1 px-1 mx-0.5 box-decoration-clone leading-loose group/segment", // Added group for hover
                isChat ? "block w-fit mb-4 p-3 rounded-lg mx-2" : "", // Keep chat distinct
                isActive && !isChat ? "bg-bg-elevated-hover shadow-sm" : !isChat && "cursor-pointer hover:bg-bg-elevated",
                isChat && segment.speaker !== 'Narrator' ? "max-w-[90%]" : "",
                isChat && segment.speaker === 'Me' ? "ml-auto bg-primary/20 border border-primary/20" : "",
                isChat && segment.speaker !== 'Me' && segment.speaker !== 'Narrator' ? "mr-auto bg-bg-elevated border border-border-subtle" : ""
            )}
        >
            {/* Content Area */}
            <span>
                {/* Speaker Label (Chat only) */}
                {isChat && segment.speaker && segment.speaker !== 'Narrator' && (
                    <div className="text-[10px] text-text-muted mb-1 font-bold uppercase tracking-widest">
                        {segment.speaker}
                    </div>
                )}

                {/* Main Text Render */}
                <span
                    className={clsx(
                        isChat ? "text-base lg:text-lg leading-relaxed block" : "text-lg lg:text-xl",
                        isActive ? "text-text-primary" : "text-text-secondary"
                    )}
                >
                    {segment.sentence.split(' ').map((word, i) => {
                        const cleanWord = word.replace(/[.,!?;:]/g, '');
                        // Check if this word should be interacted with
                        const isFocus = isWordFocus(word);
                        // It is "Blurred" if it's a focus word AND it hasn't been solved or selected
                        const isBlurred = isFocus && !solvedIndices[i] &&
                            (!selectedWord || selectedWord.word.toLowerCase() !== cleanWord.toLowerCase());

                        return (
                            <span key={i} className="inline-block relative">
                                {isBlurred ? (
                                    <span className="inline-flex flex-col items-center justify-center align-middle mx-1">
                                        <input
                                            type="text"
                                            value={guesses[i] || ''}
                                            onChange={(e) => handleGuess(i, word, e.target.value)}
                                            className="bg-accent/20 border-b-2 border-accent text-center text-text-primary text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus:bg-accent/40 transition-all rounded-t min-w-[40px]"
                                            style={{ width: `${Math.max(word.length * 10, 40)}px` }}
                                            maxLength={word.length + 2}
                                            autoFocus={isActive && i === 0} // Auto-focus first word if segment active? Maybe annoying.
                                            onClick={(e) => e.stopPropagation()} // Prevent segment activation
                                        />
                                        <span className="text-[9px] text-accent mt-0.5 font-bold uppercase tracking-wider">
                                            Guess
                                        </span>
                                    </span>
                                ) : (
                                    <span
                                        onClick={(e) => {
                                            if (selectionMode === 'word' || isMissingInkMode) {
                                                onWordClick(cleanWord, e);
                                            }
                                        }}
                                        className={clsx(
                                            "mr-1.5 transition-all duration-200 rounded px-0.5",
                                            // Prevent native selection to stop GlobalTranslationHandler/Browser Menu from firing on tap
                                            "select-none",
                                            // X-Ray Logic: Show if Global Toggle IS ON OR (Hovering Group AND Global Toggle OFF but 'Peek' wanted? Plan said Hover-X-Ray. Let's make it simple: XRay always works, but adding hover effect)
                                            // Actually, new plan: "Hover-X-Ray".
                                            // If xRayMode is FALSE, show colors on Group Hover?
                                            // For now, adhere to existing xRayMode prop, but add hover enhancement if requested.
                                            getXRayColor(word),

                                            (selectionMode === 'word' || isMissingInkMode) && "hover:bg-bg-elevated-hover hover:text-text-primary cursor-pointer active:scale-95", // Added scale feedback

                                            // Solved State feedback
                                            solvedIndices[i] && "text-primary font-bold"
                                        )}
                                    >
                                        {word}
                                    </span>
                                )}
                            </span>
                        );
                    })}
                </span>
            </span>
        </span>
    );
};
