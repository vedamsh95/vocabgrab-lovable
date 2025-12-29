// Culture Drop Card - Cultural insights
// Uses new design system with larger typography and gradients

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal, MainContent, Subtext } from './CardBase';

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
            cardType="culture_drop"
        >
            {/* Cultural fact */}
            <div className="text-center px-4">
                <MainContent size="large">
                    {card.front.content}
                </MainContent>
                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Nice to know */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 text-center space-y-6">
                    <div className="inline-block px-6 sm:px-8 py-4 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-full border border-amber-500/30">
                        <span className="text-amber-200 text-xl sm:text-2xl font-bold">
                            {card.back.content}
                        </span>
                    </div>
                    {card.back.tip && (
                        <div className="px-5 py-4 rounded-2xl bg-white/10 text-white/70 text-base sm:text-lg max-w-lg mx-auto leading-relaxed border border-white/5">
                            📚 {card.back.tip}
                        </div>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default CultureDropCard;
