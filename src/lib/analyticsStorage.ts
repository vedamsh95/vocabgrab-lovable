// Analytics Storage Module
// Persists AI generation logs to localStorage

import type { AIGenerationLog } from '../types/schema';

export type AIModule = 'prosody_lab' | 'bloom_scroll' | 'roleplay_arena' | 'library';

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

/**
 * Token profile for an action type
 */
export interface ActionTokenProfile {
    action: string;
    avgInputTokens: number;
    avgOutputTokens: number;
    avgTotalTokens: number;
    avgCostUSD: number;
    sampleCount: number;
}

/**
 * Get average input/output tokens per action from historical logs
 * Useful for cost forecasting based on actual usage patterns
 */
export const getAverageTokensPerAction = (): Record<string, ActionTokenProfile> => {
    const logs = getAnalyticsLogs();

    // Group by action
    const actionGroups: Record<string, AIGenerationLog[]> = {};
    for (const log of logs) {
        if (!actionGroups[log.action]) {
            actionGroups[log.action] = [];
        }
        actionGroups[log.action].push(log);
    }

    // Calculate averages for each action
    const result: Record<string, ActionTokenProfile> = {};

    for (const [action, actionLogs] of Object.entries(actionGroups)) {
        const count = actionLogs.length;
        if (count === 0) continue;

        const totalInput = actionLogs.reduce((sum, l) => sum + l.promptTokens, 0);
        const totalOutput = actionLogs.reduce((sum, l) => sum + l.candidatesTokens, 0);
        const totalTokens = actionLogs.reduce((sum, l) => sum + l.totalTokens, 0);
        const totalCost = actionLogs.reduce((sum, l) => sum + l.estimatedCostUSD, 0);

        result[action] = {
            action,
            avgInputTokens: Math.round(totalInput / count),
            avgOutputTokens: Math.round(totalOutput / count),
            avgTotalTokens: Math.round(totalTokens / count),
            avgCostUSD: totalCost / count,
            sampleCount: count
        };
    }

    return result;
};

/**
 * Get token profile for a specific action, or null if no data
 */
export const getActionTokenProfile = (action: string): ActionTokenProfile | null => {
    const profiles = getAverageTokensPerAction();
    return profiles[action] || null;
};
