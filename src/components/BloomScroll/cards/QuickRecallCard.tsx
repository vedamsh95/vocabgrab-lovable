// Quick Recall Card - Vocabulary flashcard

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal } from './CardBase';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const QuickRecallCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            gradient="from-purple-900/80 to-indigo-900/80"
            audioText={card.back.audioText}
        >
            {/* Front - Word */}
            <div className="text-center">
                <h2 className="text-4xl font-bold text-white mb-2">
                    {card.front.content}
                </h2>
                {card.front.subtext && (
                    <p className="text-white/50 text-sm">{card.front.subtext}</p>
                )}
            </div>

            {/* Back - Answer */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="text-center mt-8 space-y-4">
                    <div className="w-16 h-0.5 bg-white/20 mx-auto" />
                    <h3 className="text-2xl font-semibold text-emerald-400">
                        {card.back.content}
                    </h3>
                    {card.back.tip && (
                        <p className="text-white/60 text-sm max-w-xs mx-auto">
                            💡 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default QuickRecallCard;
