// Pro Tip Card - Grammar hacks and memory tricks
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

const ProTipCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            cardType="pro_tip"
        >
            {/* Front - The hook */}
            <div className="text-center">
                <MainContent>
                    {card.front.content}
                </MainContent>
                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Back - The tip */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-5 text-center">
                    <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-accent/50 to-transparent mx-auto" />
                    <div className="p-5 sm:p-6 bg-bg-elevated rounded-2xl max-w-md mx-auto border border-accent/20">
                        <p className="text-lg sm:text-xl text-text-primary whitespace-pre-line leading-relaxed">
                            {card.back.content}
                        </p>
                    </div>
                    {card.back.tip && (
                        <p className="text-accent text-base sm:text-lg font-medium">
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
