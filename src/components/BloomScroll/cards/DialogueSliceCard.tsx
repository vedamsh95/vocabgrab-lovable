// Dialogue Slice Card - Conversation snippets

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal } from './CardBase';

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
            gradient="from-violet-900/80 to-purple-900/80"
            audioText={card.back.audioText}
        >
            {/* Dialogue */}
            <div className="text-center">
                <div className="inline-block p-6 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-xl font-medium text-white leading-relaxed">
                        {card.front.content}
                    </p>
                </div>
                {card.front.subtext && (
                    <p className="text-white/50 text-sm mt-4">{card.front.subtext}</p>
                )}
            </div>

            {/* Translation */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-4 text-center">
                    <div className="w-16 h-0.5 bg-white/20 mx-auto" />
                    <p className="text-lg text-violet-300 font-medium">
                        "{card.back.content}"
                    </p>
                    {card.back.tip && (
                        <p className="text-white/60 text-sm max-w-xs mx-auto bg-white/5 px-4 py-2 rounded-lg">
                            📝 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default DialogueSliceCard;
