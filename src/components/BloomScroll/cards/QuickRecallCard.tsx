// Quick Recall Card - Vocabulary flashcard
// Uses new design system with gradients and larger typography

import React from 'react';
import type { BloomCard } from '../../../types/schema';
import { CardBase, RevealWrapper, TapToReveal, MainContent, Subtext, AnswerReveal } from './CardBase';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const QuickRecallCard: React.FC<Props> = ({ card, isRevealed, onReveal }) => {
    return (
        <CardBase
            icon={card.front.icon}
            title={card.front.title}
            cardType="quick_recall"
            audioText={card.back.audioText}
        >
            {/* Front - Word */}
            <div className="text-center w-full">
                <MainContent size="large">
                    {card.front.content}
                </MainContent>
                {card.front.subtext && (
                    <Subtext>{card.front.subtext}</Subtext>
                )}
            </div>

            {/* Back - Answer */}
            <RevealWrapper isRevealed={isRevealed}>
                <div className="mt-8">
                    <AnswerReveal
                        answer={card.back.content}
                        tip={card.back.tip}
                    />
                </div>
            </RevealWrapper>

            {!isRevealed && <TapToReveal onClick={onReveal} />}
        </CardBase>
    );
};

export default QuickRecallCard;
