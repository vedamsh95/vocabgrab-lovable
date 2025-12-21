// Analytics Storage Module
// Persists AI generation logs to localStorage

import type { AIGenerationLog } from '../types/schema';

const STORAGE_KEY = 'lang_app_ai_analytics';

/**
 * Get all AI generation logs
 */
export const getAnalyticsLogs = (): AIGenerationLog[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Failed to load analytics logs", e);
        return [];
    }
};

/**
 * Log a new AI generation event
 */
export const logAIGeneration = (entry: Omit<AIGenerationLog, 'id' | 'timestamp'>): void => {
    try {
        const logs = getAnalyticsLogs();
        const newEntry: AIGenerationLog = {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            ...entry
        };
        logs.push(newEntry);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    } catch (e) {
        console.error("Failed to log AI generation", e);
    }
};

/**
 * Clear all analytics logs
 */
export const clearAnalyticsLogs = (): void => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
        console.error("Failed to clear analytics logs", e);
    }
};

/**
 * Get analytics summary by module
 */
export const getAnalyticsSummary = () => {
    const logs = getAnalyticsLogs();

    const summary = {
        totalCostUSD: 0,
        totalTokens: 0,
        byModule: {} as Record<string, { cost: number; tokens: number; count: number }>,
        byDay: [] as { date: string; cost: number; tokens: number }[]
    };

    const dayMap: Record<string, { cost: number; tokens: number }> = {};

    for (const log of logs) {
        summary.totalCostUSD += log.estimatedCostUSD;
        summary.totalTokens += log.totalTokens;

        // By Module
        if (!summary.byModule[log.module]) {
            summary.byModule[log.module] = { cost: 0, tokens: 0, count: 0 };
        }
        summary.byModule[log.module].cost += log.estimatedCostUSD;
        summary.byModule[log.module].tokens += log.totalTokens;
        summary.byModule[log.module].count += 1;

        // By Day
        const day = log.timestamp.split('T')[0];
        if (!dayMap[day]) {
            dayMap[day] = { cost: 0, tokens: 0 };
        }
        dayMap[day].cost += log.estimatedCostUSD;
        dayMap[day].tokens += log.totalTokens;
    }

    // Convert dayMap to sorted array
    summary.byDay = Object.entries(dayMap)
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => a.date.localeCompare(b.date));

    return summary;
};
