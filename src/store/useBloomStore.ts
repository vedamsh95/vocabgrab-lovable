// BloomScroll Zustand Store

import { supabase } from '../lib/auth'; // Import supabase
import { create } from 'zustand';
import type { BloomCard } from '../types/schema';
import { extractAllBloomCards } from '../lib/bloomExtractor';
import { getBloomPacks, updateSRSState, updateSRSStateAdvanced } from '../lib/bloomStorage';
import { scheduleCards, getSchedulerStats, type SchedulerStats } from '../lib/bloomScheduler';
import { shuffleArray } from '../utils/secureRandom';

// Diversified shuffle: ensures no two consecutive cards are of the same type
function diversifiedShuffle(cards: BloomCard[]): BloomCard[] {
    if (cards.length <= 1) return cards;

    // First, shuffle normally
    const shuffled = shuffleArray([...cards]);

    // Then, fix consecutive duplicates
    const result: BloomCard[] = [];
    const remaining = [...shuffled];

    while (remaining.length > 0) {
        const lastType = result.length > 0 ? result[result.length - 1].type : null;

        // Find a card with a different type
        const differentTypeIdx = remaining.findIndex(c => c.type !== lastType);

        if (differentTypeIdx !== -1) {
            // Use the card with different type
            result.push(remaining.splice(differentTypeIdx, 1)[0]);
        } else {
            // No different type found, just take the first one (unavoidable duplicate)
            result.push(remaining.shift()!);
        }
    }

    return result;
}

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

    // Scheduler stats
    schedulerStats: SchedulerStats | null;

    // Settings
    languageFilter: string | null;
    useSRSScheduling: boolean;

    // Actions
    loadCards: () => Promise<void>; // Make async
    nextCard: () => void;
    prevCard: () => void;
    goToIndex: (index: number) => void;
    markAnswer: (correct: boolean) => void;
    setLanguageFilter: (lang: string | null) => void;
    toggleSRSScheduling: () => void;
    resetSession: () => void;
    logInteraction: (card: BloomCard, type: 'double_tap' | 'long_press' | 'swipe_left' | 'scroll_pass') => void;
}

export const useBloomStore = create<BloomStore>((set, get) => ({
    cards: [],
    currentIndex: 0,
    isLoading: true,

    viewed: 0,
    correct: 0,
    incorrect: 0,
    streak: 0,

    schedulerStats: null,

    languageFilter: null,
    useSRSScheduling: true, // SRS scheduling enabled by default

    loadCards: async () => {
        set({ isLoading: true });

        try {
            // Get current user
            const { data: { user } } = await supabase.auth.getUser();
            const userId = user?.id;

            if (!userId) {
                console.warn('BloomScroll: No user logged in');
                set({
                    cards: [],
                    schedulerStats: null,
                    currentIndex: 0,
                    isLoading: false
                });
                return;
            }

            // 1. Extract from study sets with userId
            const extractedCards = extractAllBloomCards(userId) || [];

            // 2. Get cards from imported packs (user-scoped)
            const packs = getBloomPacks(userId) || [];
            const packCards = packs.flatMap(p => p?.cards || []);

            // 3. Combine all cards
            let allCards = [...extractedCards, ...packCards];

            // 4. Persistence: Filter out "Seen" Content (keep Drills)
            try {
                const { data: seenData } = await supabase
                    .from('user_seen_cards')
                    .select('card_srs_id')
                    .eq('user_id', userId);

                if (seenData && seenData.length > 0) {
                    const seenIds = new Set(seenData.map(d => d.card_srs_id));

                    // SMART FILTER: 
                    // - Hide "One-off" Content (Tips, Insights) if seen.
                    // - Keep "Drills" (Vocab, Quiz) even if seen (Mastery handles them separately).
                    const DRILL_TYPES = ['quick_recall', 'battle_words', 'fill_gap', 'say_it_right'];

                    allCards = allCards.filter(c => {
                        // If it's a drill, keep it (unless we add mastery logic later)
                        if (DRILL_TYPES.includes(c.type)) return true;

                        // If it's content, hide if seen
                        if (c.srsId && seenIds.has(c.srsId)) return false;

                        return true;
                    });
                }
            } catch (err) {
                console.error("Failed to load seen history:", err);
            }

            // 5. Apply language filter if set
            const { languageFilter, useSRSScheduling } = get();
            if (languageFilter) {
                allCards = allCards.filter(c =>
                    c?.language?.toLowerCase() === languageFilter.toLowerCase()
                );
            }

            // 6. Calculate scheduler stats (user-scoped)
            const stats = getSchedulerStats(allCards, userId);

            // 7. Apply scheduling (SRS-prioritized or diversified shuffle)
            let scheduledCards: BloomCard[];
            if (useSRSScheduling && allCards.length > 0) {
                // Use HIS scheduler for SRS-based ordering (user-scoped)
                scheduledCards = scheduleCards(allCards, userId);
            } else {
                // Diversified shuffle: no two consecutive cards of same type
                scheduledCards = diversifiedShuffle([...allCards]);
            }

            set({
                cards: scheduledCards,
                schedulerStats: stats,
                currentIndex: 0,
                isLoading: false
            });
        } catch (error) {
            console.error('Error loading bloom cards:', error);
            set({
                cards: [],
                schedulerStats: null,
                currentIndex: 0,
                isLoading: false
            });
        }
    },

    nextCard: () => {
        const { currentIndex, cards, loadCards } = get();

        // Persistence: Mark current card as seen
        const currentCard = cards[currentIndex];
        if (currentCard?.srsId) {
            supabase.auth.getUser().then(({ data: { user } }) => {
                if (user?.id) {
                    supabase.from('user_seen_cards').upsert({
                        user_id: user.id,
                        card_srs_id: currentCard.srsId,
                        seen_at: new Date().toISOString()
                    }).then(({ error }) => {
                        if (error) console.error("Failed to save seen card:", error);
                    });
                }
            });
        }

        if (currentIndex < cards.length - 1) {
            // Normal advance
            set({
                currentIndex: currentIndex + 1,
                viewed: get().viewed + 1
            });
        } else if (cards.length > 0) {
            // Reached end - reshuffle and loop!
            console.log('🔄 End of deck - reshuffling for infinite scroll!');
            loadCards(); // This reshuffles and resets to index 0
            set({ viewed: get().viewed + 1 });
        }
    },

    prevCard: () => {
        const { currentIndex, cards } = get();
        if (currentIndex > 0) {
            set({ currentIndex: currentIndex - 1 });
        } else if (cards.length > 0) {
            // At start, loop to end
            set({ currentIndex: cards.length - 1 });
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
            // Get userId for user-scoped SRS update
            supabase.auth.getUser().then(({ data: { user } }) => {
                if (user?.id) {
                    const newState = updateSRSState(card.srsId!, correct, user.id);

                    if (newState) {
                        // Cloud Sync: Flashcard Status
                        // Logic: If stability > 21 days (approx Box 4+), mark as mastered
                        // Otherwise 'learning'
                        const status = newState.stability > 21 ? 'mastered' : 'learning';

                        supabase.from('user_flashcards').upsert({
                            user_id: user.id,
                            card_id: card.srsId, // References 'user_seen_cards.card_srs_id' implicitly or just storage
                            status: status,
                            next_review: newState.nextDue,
                            last_reviewed: newState.lastSeen
                        }).then(({ error }) => {
                            if (error) console.error("Flashcard Sync Failed:", error);
                        });
                    }
                }
            });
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

    toggleSRSScheduling: () => {
        set({ useSRSScheduling: !get().useSRSScheduling });
        get().loadCards(); // Reload with new scheduling
    },

    resetSession: () => {
        set({
            viewed: 0,
            correct: 0,
            incorrect: 0,
            streak: 0,
            currentIndex: 0
        });
    },

    logInteraction: (card: BloomCard, type: 'double_tap' | 'long_press' | 'swipe_left' | 'scroll_pass', duration?: number) => {
        if (!card?.srsId) return;

        let grade: 'easy' | 'good' | 'hard' | 'again' = 'good';
        let isCorrect = true;

        switch (type) {
            case 'double_tap':
                grade = 'easy'; // Strong positive
                isCorrect = true;
                break;
            case 'long_press':
                grade = 'good'; // Standard positive (took effort to reveal)
                isCorrect = true;
                break;
            case 'swipe_left':
                grade = 'again'; // Negative (skipped/reset)
                isCorrect = false;
                break;
            case 'scroll_pass':
                // Passive SRS Logic based on dwell time
                if (duration && duration < 1.5) return; // Too fast, ignore (just scrolling)

                if (duration && duration > 8) {
                    grade = 'hard'; // Stared for a long time -> Passive Hard
                } else {
                    grade = 'good'; // Standard passive review
                }
                isCorrect = true;
                break;
        }

        // Update Store Stats
        if (isCorrect) {
            set({ correct: get().correct + 1, streak: get().streak + 1 });
        } else {
            set({ incorrect: get().incorrect + 1, streak: 0 });
        }

        // Update SRS Persistence
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (user?.id) {
                const newState = updateSRSStateAdvanced(card.srsId!, grade, user.id);

                if (newState) {
                    const status = newState.stability > 21 ? 'mastered' : 'learning';

                    supabase.from('user_flashcards').upsert({
                        user_id: user.id,
                        card_id: card.srsId,
                        status: status,
                        next_review: newState.nextDue,
                        last_reviewed: newState.lastSeen
                    }).then(({ error }) => {
                        if (error) console.error("Flashcard Sync Failed:", error);
                    });
                }
            }
        });
    },
}));
