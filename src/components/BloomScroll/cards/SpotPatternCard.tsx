// Spot Pattern Card - Inductive learning from examples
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

const SpotPatternCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            cardType="spot_pattern"
        >
            {/* Examples */}
            <div className="text-center w-full max-w-lg">
                <div className="space-y-4">
                    {card.front.content.split('\n\n').map((example, i) => (
                        <div
                            key={i}
                            className="p-4 sm:p-5 bg-bg-elevated rounded-2xl text-left border border-border-subtle hover:bg-bg-elevated-hover transition-colors"
                        >
                            {example.split('\n').map((line, j) => (
                                <p key={j} className={j === 1 ? 'text-text-muted text-sm sm:text-base mt-2' : 'font-semibold text-lg sm:text-xl text-text-primary'}>
                                    {line}
                                </p>
                            ))}
                        </div>
                    ))}
                </div>
                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Pattern reveal */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-5 text-center">
                    <div className="p-5 sm:p-6 bg-info/15 border-2 border-info/40 rounded-2xl max-w-md mx-auto">
                        <p className="text-xl sm:text-2xl text-info font-bold">
                            🎯 {card.back.content}
                        </p>
                    </div>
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

export default SpotPatternCard;
