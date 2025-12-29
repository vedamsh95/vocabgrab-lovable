// False Friend Card - Common mistake alerts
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

const FalseFriendCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            cardType="false_friend"
            audioText={card.back.audioText}
        >
            {/* Warning badge */}
            <div className="text-center">
                <div className="inline-block px-5 py-2 bg-red-500/25 rounded-full mb-5 border border-red-400/30">
                    <span className="text-red-300 text-sm sm:text-base font-black uppercase tracking-widest">
                        ⚠️ Caution!
                    </span>
                </div>
                <MainContent size="large">
                    {card.front.content}
                </MainContent>
                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Correct usage */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-5 text-center">
                    <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-red-400/50 to-transparent mx-auto" />
                    <div className="p-5 sm:p-6 bg-emerald-500/15 border-2 border-emerald-400/40 rounded-2xl max-w-md mx-auto">
                        <p className="text-lg sm:text-xl md:text-2xl text-emerald-300 font-bold">
                            ✅ {card.back.content}
                        </p>
                    </div>
                    {card.back.tip && (
                        <div className="px-5 py-4 rounded-2xl bg-white/10 text-white/70 text-base sm:text-lg max-w-md mx-auto">
                            💡 {card.back.tip}
                        </div>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default FalseFriendCard;
