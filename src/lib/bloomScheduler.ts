// BloomScroll Scheduler - Hybrid Interleaved Scheduling (HIS)
// Prioritizes cards based on SRS due dates and learning pools

import type { BloomCard } from '../types/schema';
import { getSRSState, type BloomSRSState } from './bloomStorage';

// ==========================================
// SCHEDULER CONFIGURATION
// ==========================================

interface SchedulerConfig {
    criticalPoolRatio: number;    // % of due/overdue cards
    curriculumPoolRatio: number;  // % of new cards
    engagementPoolRatio: number;  // % of fun/culture cards
    maxNewCardsPerSession: number;
    sessionSize: number;          // Total cards per session
}

const DEFAULT_CONFIG: SchedulerConfig = {
    criticalPoolRatio: 0.5,       // 50% due for review
    curriculumPoolRatio: 0.3,     // 30% new content
    engagementPoolRatio: 0.2,     // 20% engagement cards
    maxNewCardsPerSession: 10,
    sessionSize: 50
};

// Card types that count as "engagement" (palate cleansers)
const ENGAGEMENT_TYPES = ['culture_drop', 'dialogue_slice', 'say_it_right'];

// ==========================================
// SCHEDULING FUNCTIONS
// ==========================================

interface ScheduledCard extends BloomCard {
    priority: number;
    pool: 'critical' | 'curriculum' | 'engagement';
}

/**
 * Calculate priority score for a card based on SRS state
 * Higher score = more urgent to review
 */
function calculatePriority(card: BloomCard, srsState: Map<string, BloomSRSState>): number {
    if (!card.srsId) return 0.5; // Default priority for cards without SRS

    const state = srsState.get(card.srsId);
    if (!state) return 0.7; // New cards get moderate priority

    const now = new Date();
    const dueDate = new Date(state.nextDue);
    const daysSinceDue = (now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24);

    if (daysSinceDue > 0) {
        // Overdue: higher priority based on how overdue
        return Math.min(1, 0.8 + (daysSinceDue * 0.05));
    } else {
        // Not due yet: lower priority
        return Math.max(0, 0.3 - (Math.abs(daysSinceDue) * 0.02));
    }
}

/**
 * Categorize a card into one of the three pools
 */
function categorizeCard(card: BloomCard, srsState: Map<string, BloomSRSState>): 'critical' | 'curriculum' | 'engagement' {
    // Engagement pool: culture/fun types
    if (ENGAGEMENT_TYPES.includes(card.type)) {
        return 'engagement';
    }

    // Check if card is due for review
    if (card.srsId) {
        const state = srsState.get(card.srsId);
        if (state) {
            const now = new Date();
            const dueDate = new Date(state.nextDue);
            if (now >= dueDate) {
                return 'critical';
            }
        }
    }

    // New or not-yet-due cards go to curriculum
    return 'curriculum';
}

/**
 * Main scheduling function - applies HIS algorithm
 */
export function scheduleCards(
    allCards: BloomCard[],
    config: Partial<SchedulerConfig> = {}
): BloomCard[] {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    const srsState = getSRSState();

    // Categorize all cards into pools
    const criticalPool: ScheduledCard[] = [];
    const curriculumPool: ScheduledCard[] = [];
    const engagementPool: ScheduledCard[] = [];

    for (const card of allCards) {
        if (!card) continue;

        const pool = categorizeCard(card, srsState);
        const priority = calculatePriority(card, srsState);

        const scheduledCard: ScheduledCard = { ...card, priority, pool };

        switch (pool) {
            case 'critical':
                criticalPool.push(scheduledCard);
                break;
            case 'curriculum':
                curriculumPool.push(scheduledCard);
                break;
            case 'engagement':
                engagementPool.push(scheduledCard);
                break;
        }
    }

    // Sort critical pool by priority (most urgent first)
    criticalPool.sort((a, b) => b.priority - a.priority);

    // Shuffle curriculum and engagement pools
    shuffleArray(curriculumPool);
    shuffleArray(engagementPool);

    // Calculate how many from each pool
    const targetCritical = Math.floor(cfg.sessionSize * cfg.criticalPoolRatio);
    const targetCurriculum = Math.min(
        Math.floor(cfg.sessionSize * cfg.curriculumPoolRatio),
        cfg.maxNewCardsPerSession
    );
    const targetEngagement = Math.floor(cfg.sessionSize * cfg.engagementPoolRatio);

    // Take cards from each pool
    const selectedCritical = criticalPool.slice(0, targetCritical);
    const selectedCurriculum = curriculumPool.slice(0, targetCurriculum);
    const selectedEngagement = engagementPool.slice(0, targetEngagement);

    // If we don't have enough critical cards, fill with curriculum
    const criticalShortage = targetCritical - selectedCritical.length;
    if (criticalShortage > 0) {
        const extraCurriculum = curriculumPool.slice(targetCurriculum, targetCurriculum + criticalShortage);
        selectedCurriculum.push(...extraCurriculum);
    }

    // Interleave the pools (critical, then engagement break, then curriculum pattern)
    const result = interleavePoolsSmartly(selectedCritical, selectedCurriculum, selectedEngagement);

    return result;
}

/**
 * Smart interleaving: 
 * - Every 3-4 critical cards, insert an engagement card
 * - Mix curriculum cards throughout
 */
function interleavePoolsSmartly(
    critical: ScheduledCard[],
    curriculum: ScheduledCard[],
    engagement: ScheduledCard[]
): BloomCard[] {
    const result: BloomCard[] = [];
    let critIdx = 0, currIdx = 0, engIdx = 0;
    let cardsSinceEngagement = 0;

    const totalCards = critical.length + curriculum.length + engagement.length;

    for (let i = 0; i < totalCards; i++) {
        // Every 4 cards, try to insert engagement
        if (cardsSinceEngagement >= 4 && engIdx < engagement.length) {
            result.push(engagement[engIdx++]);
            cardsSinceEngagement = 0;
            continue;
        }

        // Alternate between critical and curriculum (2:1 ratio)
        if (critIdx < critical.length && (currIdx >= curriculum.length || i % 3 !== 2)) {
            result.push(critical[critIdx++]);
            cardsSinceEngagement++;
        } else if (currIdx < curriculum.length) {
            result.push(curriculum[currIdx++]);
            cardsSinceEngagement++;
        } else if (critIdx < critical.length) {
            result.push(critical[critIdx++]);
            cardsSinceEngagement++;
        } else if (engIdx < engagement.length) {
            result.push(engagement[engIdx++]);
            cardsSinceEngagement = 0;
        }
    }

    return result;
}

/**
 * Fisher-Yates shuffle
 */
function shuffleArray<T>(array: T[]): void {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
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

        // Consider "mastered" if stability > 30 days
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
