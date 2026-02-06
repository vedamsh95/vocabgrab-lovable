// Say It Right Card - Pronunciation practice with TTS
// Uses new design system with larger typography and gradients

import React from 'react';
import { Volume2 } from 'lucide-react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal, MainContent, Subtext } from './CardBase';
import { useTTS } from '../../../hooks/useTTS';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const SayItRightCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    const { speak, isSpeaking } = useTTS();
    // Local state to track if *this* specific card is playing, 
    // though useTTS is global. For simple UI feedback we can use isSpeaking 
    // or just trust the global state if we had a unique ID. 
    // For now, simple isSpeaking check is okay, or we just rely on the audio playing.

    const playAudio = () => {
        if (card.back.audioText) {
            speak(card.back.audioText);
        }
    };

    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            cardType="say_it_right"
        >
            {/* Word to pronounce */}
            <div className="text-center">
                <MainContent size="xl">
                    {card.front.content}
                </MainContent>

                {/* Big Audio button - centerpiece */}
                <button
                    onClick={(e) => { e.stopPropagation(); playAudio(); }}
                    className={`
                        mt-8 p-6 sm:p-8 rounded-full transition-all transform hover:scale-110 active:scale-95 shadow-2xl
                        ${isSpeaking
                            ? 'bg-accent text-white animate-pulse shadow-accent/50'
                            : 'bg-bg-elevated text-text-primary hover:bg-bg-elevated-hover border border-border-subtle'
                        }
                    `}
                >
                    <Volume2 size={48} className={isSpeaking ? "animate-bounce" : ""} />
                </button>

                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Phonetic guide */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8 space-y-5 text-center">
                    <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-accent/50 to-transparent mx-auto" />

                    <div className="p-5 sm:p-6 bg-bg-elevated/50 rounded-2xl border border-border-subtle inline-block min-w-[200px]">
                        <p className="text-xl sm:text-2xl text-accent font-mono tracking-wider">
                            {card.back.content}
                        </p>
                    </div>

                    {card.back.tip && (
                        <div className="px-5 py-4 rounded-2xl bg-bg-elevated text-text-muted text-base sm:text-lg max-w-md mx-auto">
                            🎯 {card.back.tip}
                        </div>
                    )}
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default SayItRightCard;
