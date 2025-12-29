// BloomScroll Scheduler - Infinite Mode with SRS Prioritization
// No limits - TikTok-style endless content

import type { BloomCard } from '../types/schema';
import { getSRSState, type BloomSRSState } from './bloomStorage';

// Card types that are "engagement" (palate cleansers)
const ENGAGEMENT_TYPES = ['culture_drop', 'dialogue_slice', 'say_it_right'];

// ==========================================
// SCHEDULING FUNCTIONS
// ==========================================

/**
 * Calculate priority score for a card based on SRS state
 * Higher score = more urgent to review
 */
function calculatePriority(card: BloomCard, srsState: Map<string, BloomSRSState>): number {
    if (!card.srsId) return 0.5;

    const state = srsState.get(card.srsId);
    if (!state) return 0.7; // New cards get moderate priority

    const now = new Date();
    const dueDate = new Date(state.nextDue);
    const daysSinceDue = (now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24);

    if (daysSinceDue > 0) {
        return Math.min(1, 0.8 + (daysSinceDue * 0.05));
    } else {
        return Math.max(0, 0.3 - (Math.abs(daysSinceDue) * 0.02));
    }
}

/**
 * Fisher-Yates shuffle
 */
function shuffleArray<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

/**
 * Main scheduling function - NO LIMITS, uses ALL cards
 * Prioritizes due cards but includes everything
 */
export function scheduleCards(allCards: BloomCard[]): BloomCard[] {
    if (!allCards || allCards.length === 0) return [];

    const srsState = getSRSState();

    // Add priority to each card
    const cardsWithPriority = allCards
        .filter(card => card != null)
        .map(card => ({
            ...card,
            priority: calculatePriority(card, srsState),
            isEngagement: ENGAGEMENT_TYPES.includes(card.type)
        }));

    // Separate due cards (high priority) from others
    const dueCards = cardsWithPriority.filter(c => c.priority >= 0.7);
    const newCards = cardsWithPriority.filter(c => c.priority < 0.7 && !c.isEngagement);
    const engagementCards = cardsWithPriority.filter(c => c.isEngagement);

    // Sort due cards by priority (most urgent first)
    dueCards.sort((a, b) => b.priority - a.priority);

    // Shuffle new and engagement cards for variety
    const shuffledNew = shuffleArray(newCards);
    const shuffledEngagement = shuffleArray(engagementCards);

    // Interleave: due cards first, then mix in new and engagement
    const result: BloomCard[] = [];
    let dueIdx = 0, newIdx = 0, engIdx = 0;
    let cardsSinceEngagement = 0;

    const totalCards = dueCards.length + shuffledNew.length + shuffledEngagement.length;

    for (let i = 0; i < totalCards; i++) {
        // Every 5 cards, add an engagement card for variety
        if (cardsSinceEngagement >= 5 && engIdx < shuffledEngagement.length) {
            result.push(shuffledEngagement[engIdx++]);
            cardsSinceEngagement = 0;
            continue;
        }

        // Prioritize due cards, then alternate with new
        if (dueIdx < dueCards.length && (newIdx >= shuffledNew.length || i % 3 !== 2)) {
            result.push(dueCards[dueIdx++]);
            cardsSinceEngagement++;
        } else if (newIdx < shuffledNew.length) {
            result.push(shuffledNew[newIdx++]);
            cardsSinceEngagement++;
        } else if (dueIdx < dueCards.length) {
            result.push(dueCards[dueIdx++]);
            cardsSinceEngagement++;
        } else if (engIdx < shuffledEngagement.length) {
            result.push(shuffledEngagement[engIdx++]);
            cardsSinceEngagement = 0;
        }
    }

    return result;
}

// ==========================================
// STATISTICS
// ==========================================

export interface SchedulerStats {
    totalCards: number;
    dueCards: number;
    newCards: number;
    masteredCards: number;
    averageDifficulty: number;
}

export function getSchedulerStats(cards: BloomCard[]): SchedulerStats {
    const srsState = getSRSState();
    const now = new Date();

    let dueCards = 0;
    let newCards = 0;
    let masteredCards = 0;
    let totalDifficulty = 0;
    let cardCount = 0;

    for (const card of cards) {
        if (!card?.srsId) {
            newCards++;
            continue;
        }

        const state = srsState.get(card.srsId);
        if (!state) {
            newCards++;
            continue;
        }

        cardCount++;
        totalDifficulty += state.difficulty;

        const dueDate = new Date(state.nextDue);
        if (now >= dueDate) {
            dueCards++;
        }

        if (state.stability > 30) {
            masteredCards++;
        }
    }

    return {
        totalCards: cards.length,
        dueCards,
        newCards,
        masteredCards,
        averageDifficulty: cardCount > 0 ? totalDifficulty / cardCount : 0.5
    };
}
