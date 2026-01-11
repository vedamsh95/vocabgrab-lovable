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
        totalInputTokens: 0,
        totalOutputTokens: 0,
        byModule: {} as Record<string, { cost: number; tokens: number; count: number }>,
        byModel: {} as Record<string, { cost: number; tokens: number; count: number }>,
        byAction: {} as Record<string, { cost: number; tokens: number; count: number }>,
        byDay: [] as { date: string; cost: number; tokens: number; inputTokens: number; outputTokens: number; count: number }[],
        // Projections
        avgDailyCost: 0,
        projectedMonthlyCost: 0,
        avgTokensPerCall: 0
    };

    const dayMap: Record<string, { cost: number; tokens: number; inputTokens: number; outputTokens: number; count: number }> = {};

    for (const log of logs) {
        summary.totalCostUSD += log.estimatedCostUSD;
        summary.totalTokens += log.totalTokens;
        summary.totalInputTokens += log.promptTokens;
        summary.totalOutputTokens += log.candidatesTokens;

        // By Module
        if (!summary.byModule[log.module]) {
            summary.byModule[log.module] = { cost: 0, tokens: 0, count: 0 };
        }
        summary.byModule[log.module].cost += log.estimatedCostUSD;
        summary.byModule[log.module].tokens += log.totalTokens;
        summary.byModule[log.module].count += 1;

        // By Model
        const modelName = log.model.replace('models/', '');
        if (!summary.byModel[modelName]) {
            summary.byModel[modelName] = { cost: 0, tokens: 0, count: 0 };
        }
        summary.byModel[modelName].cost += log.estimatedCostUSD;
        summary.byModel[modelName].tokens += log.totalTokens;
        summary.byModel[modelName].count += 1;

        // By Action
        if (!summary.byAction[log.action]) {
            summary.byAction[log.action] = { cost: 0, tokens: 0, count: 0 };
        }
        summary.byAction[log.action].cost += log.estimatedCostUSD;
        summary.byAction[log.action].tokens += log.totalTokens;
        summary.byAction[log.action].count += 1;

        // By Day
        const day = log.timestamp.split('T')[0];
        if (!dayMap[day]) {
            dayMap[day] = { cost: 0, tokens: 0, inputTokens: 0, outputTokens: 0, count: 0 };
        }
        dayMap[day].cost += log.estimatedCostUSD;
        dayMap[day].tokens += log.totalTokens;
        dayMap[day].inputTokens += log.promptTokens;
        dayMap[day].outputTokens += log.candidatesTokens;
        dayMap[day].count += 1;
    }

    // Convert dayMap to sorted array
    summary.byDay = Object.entries(dayMap)
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => a.date.localeCompare(b.date));

    // Calculate projections
    if (summary.byDay.length > 0) {
        const totalDays = summary.byDay.length;
        summary.avgDailyCost = summary.totalCostUSD / totalDays;
        summary.projectedMonthlyCost = summary.avgDailyCost * 30;
        summary.avgTokensPerCall = logs.length > 0 ? summary.totalTokens / logs.length : 0;
    }

    return summary;
};
