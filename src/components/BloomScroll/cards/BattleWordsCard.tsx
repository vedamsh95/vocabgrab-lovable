// Battle Words Card - Multiple choice / Pick the correct option

import React, { useState } from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, AnswerButton, RevealWrapper } from './CardBase';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const BattleWordsCard: React.FC<Props> = ({ card, isRevealed, onReveal, onAnswer }) => {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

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
            gradient="from-orange-900/80 to-red-900/80"
        >
            {/* Question */}
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white">
                    {card.front.content}
                </h2>
                {card.front.subtext && (
                    <p className="text-white/50 text-sm mt-2">{card.front.subtext}</p>
                )}
            </div>

            {/* Options */}
            <div className="w-full space-y-3">
                {card.options?.map((option, i) => (
                    <AnswerButton
                        key={i}
                        label={option}
                        isCorrect={i === card.correctIndex}
                        isSelected={selectedIndex === i}
                        onClick={() => handleSelect(i)}
                        disabled={selectedIndex !== null}
                    />
                ))}
            </div>

            {/* Explanation */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="text-center mt-6 space-y-2">
                    {selectedIndex === card.correctIndex ? (
                        <p className="text-emerald-400 font-bold">✅ Correct!</p>
                    ) : selectedIndex !== null ? (
                        <p className="text-red-400 font-bold">❌ Not quite!</p>
                    ) : null}
                    {card.back.tip && (
                        <p className="text-white/60 text-sm max-w-xs mx-auto">
                            💡 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>
        </CardBase>
    );
};

export default BattleWordsCard;
