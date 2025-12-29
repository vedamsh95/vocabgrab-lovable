// BloomScroll Card Renderer - Routes to specific card type components

import React from 'react';
import type { BloomCard } from '../../types/schema';
import QuickRecallCard from './cards/QuickRecallCard';
import FillGapCard from './cards/FillGapCard';
import BattleWordsCard from './cards/BattleWordsCard';
import ProTipCard from './cards/ProTipCard';
import FalseFriendCard from './cards/FalseFriendCard';
import SpotPatternCard from './cards/SpotPatternCard';
import DialogueSliceCard from './cards/DialogueSliceCard';
import CultureDropCard from './cards/CultureDropCard';
import WordSurgeryCard from './cards/WordSurgeryCard';
import SayItRightCard from './cards/SayItRightCard';

interface Props {
    card: BloomCard;
    isRevealed: boolean;
    onReveal: () => void;
    onAnswer: (correct: boolean) => void;
}

const BloomCardRenderer: React.FC<Props> = ({ card, isRevealed, onReveal, onAnswer }) => {
    const commonProps = { card, isRevealed, onReveal, onAnswer };

    switch (card.type) {
        case 'quick_recall':
            return <QuickRecallCard {...commonProps} />;
        case 'fill_gap':
            return <FillGapCard {...commonProps} />;
        case 'battle_words':
            return <BattleWordsCard {...commonProps} />;
        case 'pro_tip':
            return <ProTipCard {...commonProps} />;
        case 'false_friend':
            return <FalseFriendCard {...commonProps} />;
        case 'spot_pattern':
            return <SpotPatternCard {...commonProps} />;
        case 'dialogue_slice':
            return <DialogueSliceCard {...commonProps} />;
        case 'culture_drop':
            return <CultureDropCard {...commonProps} />;
        case 'word_surgery':
            return <WordSurgeryCard {...commonProps} />;
        case 'say_it_right':
            return <SayItRightCard {...commonProps} />;
        default:
            // Fallback for unknown types
            return <QuickRecallCard {...commonProps} />;
    }
};

export default BloomCardRenderer;
