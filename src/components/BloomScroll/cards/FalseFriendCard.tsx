// False Friend Card - Common mistake alerts

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal } from './CardBase';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const FalseFriendCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            gradient="from-red-900/80 to-rose-900/80"
            audioText={card.back.audioText}
        >
            {/* Warning content */}
            <div className="text-center">
                <div className="inline-block px-4 py-2 bg-red-500/20 rounded-full mb-4">
                    <span className="text-red-400 text-sm font-bold uppercase tracking-wider">
                        Caution!
                    </span>
                </div>
                <h2 className="text-xl font-bold text-white leading-relaxed">
                    {card.front.content}
                </h2>
                {card.front.subtext && (
                    <p className="text-white/50 text-sm mt-4">{card.front.subtext}</p>
                )}
            </div>

            {/* Correct usage */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-4 text-center">
                    <div className="w-16 h-0.5 bg-white/20 mx-auto" />
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl max-w-sm mx-auto">
                        <p className="text-lg text-emerald-400 font-medium">
                            {card.back.content}
                        </p>
                    </div>
                    {card.back.tip && (
                        <p className="text-white/60 text-sm max-w-xs mx-auto">
                            💡 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default FalseFriendCard;
