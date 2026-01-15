// Dialogue Slice Card - Conversation snippets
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

const DialogueSliceCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            cardType="dialogue_slice"
            audioText={card.back.audioText}
        >
            {/* Dialogue */}
            <div className="text-center">
                <div className="inline-block p-6 sm:p-8 bg-bg-elevated rounded-3xl border border-border-default backdrop-blur-sm shadow-xl">
                    <p className="text-2xl sm:text-3xl font-semibold text-text-primary leading-relaxed whitespace-pre-line">
                        {card.front.content}
                    </p>
                </div>
                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Translation */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-5 text-center">
                    <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-accent/50 to-transparent mx-auto" />

                    <p className="text-xl sm:text-2xl text-accent font-medium italic">
                        "{card.back.content}"
                    </p>

                    {card.back.tip && (
                        <div className="px-5 py-4 rounded-2xl bg-bg-elevated text-text-muted text-base sm:text-lg max-w-md mx-auto">
                            📝 {card.back.tip}
                        </div>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default DialogueSliceCard;
