// Say It Right Card - Pronunciation practice with TTS

import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal } from './CardBase';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const SayItRightCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    const [isPlaying, setIsPlaying] = useState(false);

    const playAudio = () => {
        if ('speechSynthesis' in window && card.back.audioText) {
            setIsPlaying(true);
            const utterance = new SpeechSynthesisUtterance(card.back.audioText);
            utterance.rate = 0.8; // Slower for learning
            utterance.onend = () => setIsPlaying(false);
            speechSynthesis.speak(utterance);
        }
    };

    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            gradient="from-green-900/80 to-emerald-900/80"
        >
            {/* Word to pronounce */}
            <div className="text-center">
                <h2 className="text-3xl font-bold text-white mb-4">
                    {card.front.content}
                </h2>

                {/* Audio button */}
                <button
                    onClick={(e) => { e.stopPropagation(); playAudio(); }}
                    className={`
                        p-4 rounded-full transition-all
                        ${isPlaying
                            ? 'bg-emerald-500 text-white animate-pulse'
                            : 'bg-white/10 text-white/70 hover:bg-white/20'
                        }
                    `}
                >
                    <Volume2 size={28} />
                </button>

                {card.front.subtext && (
                    <p className="text-white/50 text-sm mt-4">{card.front.subtext}</p>
                )}
            </div>

            {/* Phonetic guide */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-4 text-center">
                    <div className="w-16 h-0.5 bg-white/20 mx-auto" />
                    <div className="p-4 bg-white/5 rounded-2xl">
                        <p className="text-lg text-emerald-400 font-mono">
                            {card.back.content}
                        </p>
                    </div>
                    {card.back.tip && (
                        <p className="text-white/60 text-sm max-w-xs mx-auto">
                            🎯 {card.back.tip}
                        </p>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default SayItRightCard;
