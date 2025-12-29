// Spot Pattern Card - Inductive learning from examples

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal } from './CardBase';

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
            gradient="from-teal-900/80 to-emerald-900/80"
        >
            {/* Examples */}
            <div className="text-center space-y-4">
                <div className="space-y-3">
                    {card.front.content.split('\n\n').map((example, i) => (
                        <div
                            key={i}
                            className="p-3 bg-white/5 rounded-xl text-white/90"
                        >
                            {example.split('\n').map((line, j) => (
                                <p key={j} className={j === 1 ? 'text-white/50 text-sm' : 'font-medium'}>
                                    {line}
                                </p>
                            ))}
                        </div>
                    ))}
                </div>
                {card.front.subtext && (
                    <p className="text-white/50 text-sm mt-4">{card.front.subtext}</p>
                )}
            </div>

            {/* Pattern reveal */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-4 text-center">
                    <div className="w-16 h-0.5 bg-white/20 mx-auto" />
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl">
                        <p className="text-lg text-emerald-400 font-bold">
                            🎯 {card.back.content}
                        </p>
                    </div>
                    {card.back.tip && (
                        <p className="text-white/60 text-sm">
                            💡 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default SpotPatternCard;
