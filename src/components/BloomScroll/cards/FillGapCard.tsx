// Fill Gap Card - Fill in the blank exercise

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal } from './CardBase';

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
            gradient="from-cyan-900/80 to-blue-900/80"
        >
            {/* Question with blank */}
            <div className="text-center">
                <p className="text-2xl font-medium text-white leading-relaxed">
                    {card.front.content.split('___').map((part, i, arr) => (
                        <React.Fragment key={i}>
                            {part}
                            {i < arr.length - 1 && (
                                <span className="inline-block mx-2 px-4 py-1 bg-white/10 rounded-lg border-2 border-dashed border-white/30 min-w-[80px]">
                                    {isRevealed ? (
                                        <span className="text-emerald-400 font-bold">{card.back.content}</span>
                                    ) : (
                                        <span className="text-white/30">?</span>
                                    )}
                                </span>
                            )}
                        </React.Fragment>
                    ))}
                </p>
                {card.front.subtext && (
                    <p className="text-white/50 text-sm mt-4">{card.front.subtext}</p>
                )}
            </div>

            {/* Explanation */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="text-center mt-8 space-y-4">
                    {card.back.tip && (
                        <p className="text-white/60 text-sm max-w-xs mx-auto bg-white/5 px-4 py-3 rounded-xl">
                            💡 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default FillGapCard;
