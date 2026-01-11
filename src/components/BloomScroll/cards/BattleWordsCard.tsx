// Battle Words Card - Multiple choice / Pick the correct option
// Uses new design system with larger buttons and gradients

import React, { useState, useEffect } from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, AnswerButton, RevealWrapper, MainContent, Subtext } from './CardBase';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const BattleWordsCard: React.FC<Props> = ({ card, isRevealed, onReveal, onAnswer }) => {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    // Reset selection when card changes
    useEffect(() => {
        setSelectedIndex(null);
    }, [card.front.content]);

    const handleSelect = (index: number) => {
        if (selectedIndex !== null) return; // Already answered

        setSelectedIndex(index);
        const isCorrect = index === card.correctIndex;
        onAnswer(isCorrect);
        onReveal();
    };

    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            cardType="battle_words"
        >
            {/* Question */}
            <div className="text-center mb-6 sm:mb-8">
                <MainContent size="large">
                    {card.front.content}
                </MainContent>
                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Options - with letter badges */}
            <div className="w-full space-y-3 sm:space-y-4">
                {card.options?.map((option, i) => (
                    <AnswerButton
                        key={i}
                        label={option}
                        index={i}
                        isCorrect={i === card.correctIndex}
                        isSelected={selectedIndex === i}
                        onClick={() => handleSelect(i)}
                        disabled={selectedIndex !== null}
                    />
                ))}
            </div>

            {/* Feedback */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="text-center mt-6 sm:mt-8 space-y-3">
                    {selectedIndex === card.correctIndex ? (
                        <p className="text-emerald-300 font-bold text-xl sm:text-2xl">✅ Correct!</p>
                    ) : selectedIndex !== null ? (
                        <p className="text-red-300 font-bold text-xl sm:text-2xl">❌ Not quite!</p>
                    ) : null}
                    {card.back.tip && (
                        <div className="px-5 py-4 rounded-2xl bg-white/10 text-white/70 text-base sm:text-lg max-w-md mx-auto">
                            💡 {card.back.tip}
                        </div>
                    )}
                </div>
            </RevealWrapper>
        </CardBase>
    );
};

export default BattleWordsCard;
