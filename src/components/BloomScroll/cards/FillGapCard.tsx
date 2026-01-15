// Fill Gap Card - Fill in the blank exercise
// Uses new design system with larger typography and gradients

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal, Subtext } from './CardBase';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const FillGapCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            cardType="fill_gap"
        >
            {/* Question with blank */}
            <div className="text-center">
                <p className="text-xl sm:text-2xl md:text-3xl font-semibold text-text-primary leading-relaxed">
                    {card.front.content.split('___').map((part, i, arr) => (
                        <React.Fragment key={i}>
                            {part}
                            {i < arr.length - 1 && (
                                <span className="inline-block mx-2 sm:mx-3 px-4 sm:px-6 py-2 bg-bg-elevated rounded-xl border-2 border-dashed border-border-default min-w-[100px] sm:min-w-[120px]">
                                    {isRevealed ? (
                                        <span className="text-success font-bold text-2xl sm:text-3xl">{card.back.content}</span>
                                    ) : (
                                        <span className="text-text-disabled text-2xl">?</span>
                                    )}
                                </span>
                            )}
                        </React.Fragment>
                    ))}
                </p>
                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Explanation */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="text-center mt-8">
                    {card.back.tip && (
                        <div className="px-5 py-4 rounded-2xl bg-bg-elevated text-text-muted text-base sm:text-lg max-w-md mx-auto">
                            💡 {card.back.tip}
                        </div>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default FillGapCard;
