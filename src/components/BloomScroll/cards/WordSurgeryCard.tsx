// Word Surgery Card - Morphology breakdown

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal } from './CardBase';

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
            gradient="from-sky-900/80 to-cyan-900/80"
            audioText={card.back.audioText}
        >
            {/* Word to break down */}
            <div className="text-center">
                <h2 className="text-3xl font-bold text-white mb-2">
                    {card.front.content}
                </h2>
                {card.front.subtext && (
                    <p className="text-white/50 text-sm">{card.front.subtext}</p>
                )}
            </div>

            {/* Morphology breakdown */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-4 text-center">
                    <div className="w-16 h-0.5 bg-white/20 mx-auto" />
                    <div className="p-4 bg-white/5 rounded-2xl space-y-3">
                        {card.back.content.split('\n').map((line, i) => (
                            <p
                                key={i}
                                className={
                                    line.startsWith('=')
                                        ? 'text-lg text-emerald-400 font-bold pt-2 border-t border-white/10'
                                        : 'text-white/80 font-mono'
                                }
                            >
                                {line}
                            </p>
                        ))}
                    </div>
                    {card.back.tip && (
                        <p className="text-white/60 text-sm">
                            🔬 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default WordSurgeryCard;
