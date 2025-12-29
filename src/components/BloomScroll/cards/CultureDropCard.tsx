// Culture Drop Card - Cultural insights

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal } from './CardBase';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const CultureDropCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            gradient="from-pink-900/80 to-rose-900/80"
        >
            {/* Cultural fact */}
            <div className="text-center px-4">
                <p className="text-xl font-medium text-white leading-relaxed">
                    {card.front.content}
                </p>
                {card.front.subtext && (
                    <p className="text-white/50 text-sm mt-4">{card.front.subtext}</p>
                )}
            </div>

            {/* Nice to know */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 text-center">
                    <div className="inline-block px-6 py-3 bg-gradient-to-r from-pink-500/20 to-rose-500/20 rounded-full border border-pink-500/30">
                        <span className="text-pink-300 font-medium">
                            {card.back.content}
                        </span>
                    </div>
                    {card.back.tip && (
                        <p className="text-white/60 text-sm mt-4 max-w-xs mx-auto">
                            📚 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default CultureDropCard;
