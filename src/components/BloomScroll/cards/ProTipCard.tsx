// Pro Tip Card - Grammar hacks and memory tricks

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal } from './CardBase';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const ProTipCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            gradient="from-yellow-900/80 to-amber-900/80"
        >
            {/* Front - The hook */}
            <div className="text-center">
                <h2 className="text-2xl font-bold text-white leading-relaxed">
                    {card.front.content}
                </h2>
                {card.front.subtext && (
                    <p className="text-white/50 text-sm mt-4">{card.front.subtext}</p>
                )}
            </div>

            {/* Back - The tip */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-4 text-center">
                    <div className="w-16 h-0.5 bg-white/20 mx-auto" />
                    <div className="p-4 bg-white/10 rounded-2xl max-w-sm mx-auto">
                        <p className="text-lg text-white/90 whitespace-pre-line">
                            {card.back.content}
                        </p>
                    </div>
                    {card.back.tip && (
                        <p className="text-amber-400/80 text-sm">
                            🧠 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default ProTipCard;
