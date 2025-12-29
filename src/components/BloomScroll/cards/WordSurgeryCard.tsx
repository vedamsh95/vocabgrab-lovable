// Word Surgery Card - Morphology breakdown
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

const WordSurgeryCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            cardType="word_surgery"
            audioText={card.back.audioText}
        >
            {/* Word to break down */}
            <div className="text-center">
                <MainContent size="xl">
                    {card.front.content}
                </MainContent>
                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Morphology breakdown */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-5 text-center">
                    <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-teal-400/50 to-transparent mx-auto" />

                    <div className="p-6 sm:p-8 bg-black/20 rounded-3xl space-y-3 border border-white/10 backdrop-blur-sm inline-block min-w-[300px]">
                        {card.back.content.split('\n').map((line, i) => (
                            <p
                                key={i}
                                className={
                                    line.startsWith('=')
                                        ? 'text-2xl sm:text-3xl text-teal-400 font-bold pt-4 mt-2 border-t border-white/10'
                                        : 'text-xl sm:text-2xl text-white/90 font-mono tracking-wide'
                                }
                            >
                                {line}
                            </p>
                        ))}
                    </div>

                    {card.back.tip && (
                        <div className="px-5 py-4 rounded-2xl bg-white/10 text-white/70 text-base sm:text-lg max-w-md mx-auto mt-4">
                            🔬 {card.back.tip}
                        </div>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default WordSurgeryCard;
