// BloomScroll Zustand Store

import { create } from 'zustand';
import type { BloomCard } from '../types/schema';
import { extractAllBloomCards, interleaveCards } from '../lib/bloomExtractor';
import { getBloomPacks, updateSRSState } from '../lib/bloomStorage';

interface BloomStore {
    // Feed state
    cards: BloomCard[];
    currentIndex: number;
    isLoading: boolean;

    // Session stats
    viewed: number;
    correct: number;
    incorrect: number;
    streak: number;

    // Filter
    languageFilter: string | null;

    // Actions
    loadCards: () => void;
    nextCard: () => void;
    prevCard: () => void;
    goToIndex: (index: number) => void;
    markAnswer: (correct: boolean) => void;
    setLanguageFilter: (lang: string | null) => void;
    resetSession: () => void;
}

export const useBloomStore = create<BloomStore>((set, get) => ({
    cards: [],
    currentIndex: 0,
    isLoading: true,

    viewed: 0,
    correct: 0,
    incorrect: 0,
    streak: 0,

    languageFilter: null,

    loadCards: () => {
        set({ isLoading: true });

        try {
            // 1. Extract from study sets
            const extractedCards = extractAllBloomCards() || [];

            // 2. Get cards from imported packs
            const packs = getBloomPacks() || [];
            const packCards = packs.flatMap(p => p?.cards || []);

            // 3. Combine and interleave
            let allCards = [...extractedCards, ...packCards];

            // 4. Apply language filter if set
            const { languageFilter } = get();
            if (languageFilter) {
                allCards = allCards.filter(c =>
                    c?.language?.toLowerCase() === languageFilter.toLowerCase()
                );
            }

            // 5. Interleave for variety
            const interleavedCards = interleaveCards(allCards);

            set({
                cards: interleavedCards,
                currentIndex: 0,
                isLoading: false
            });
        } catch (error) {
            console.error('Error loading bloom cards:', error);
            set({
                cards: [],
                currentIndex: 0,
                isLoading: false
            });
        }
    },

    nextCard: () => {
        const { currentIndex, cards } = get();
        if (currentIndex < cards.length - 1) {
            set({
                currentIndex: currentIndex + 1,
                viewed: get().viewed + 1
            });
        }
    },

    prevCard: () => {
        const { currentIndex } = get();
        if (currentIndex > 0) {
            set({ currentIndex: currentIndex - 1 });
        }
    },

    goToIndex: (index: number) => {
        const { cards } = get();
        if (index >= 0 && index < cards.length) {
            set({ currentIndex: index });
        }
    },

    markAnswer: (correct: boolean) => {
        const { cards, currentIndex, streak } = get();
        const card = cards[currentIndex];

        if (card?.srsId) {
            updateSRSState(card.srsId, correct);
        }

        if (correct) {
            set({
                correct: get().correct + 1,
                streak: streak + 1
            });
        } else {
            set({
                incorrect: get().incorrect + 1,
                streak: 0
            });
        }
    },

    setLanguageFilter: (lang: string | null) => {
        set({ languageFilter: lang });
        get().loadCards(); // Reload with filter
    },

    resetSession: () => {
        set({
            viewed: 0,
            correct: 0,
            incorrect: 0,
            streak: 0,
            currentIndex: 0
        });
    }
}));
