// BloomScroll Storage - Manages bloom packs and SRS state in localStorage
// All data is user-scoped to prevent data leakage between users

import type { BloomPack } from '../types/schema';

// User-scoped storage key helpers
const getBloomPacksKey = (userId: string) => `user_${userId}_bloom_packs`;
const getBloomSrsKey = (userId: string) => `user_${userId}_bloom_srs`;

// ==========================================
// BLOOM PACKS STORAGE
// ==========================================

export const getBloomPacks = (userId: string): BloomPack[] => {
    if (!userId) return [];
    try {
        const stored = localStorage.getItem(getBloomPacksKey(userId));
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Failed to load bloom packs", e);
        return [];
    }
};

export const saveBloomPack = (pack: BloomPack, userId: string): void => {
    if (!userId) return;
    try {
        const packs = getBloomPacks(userId);
        const existingIndex = packs.findIndex(p => p.id === pack.id);
        if (existingIndex >= 0) {
            packs[existingIndex] = pack;
        } else {
            packs.push(pack);
        }
        localStorage.setItem(getBloomPacksKey(userId), JSON.stringify(packs));
    } catch (e) {
        console.error("Failed to save bloom pack", e);
    }
};

export const deleteBloomPack = (packId: string, userId: string): void => {
    if (!userId) return;
    try {
        const packs = getBloomPacks(userId).filter(p => p.id !== packId);
        localStorage.setItem(getBloomPacksKey(userId), JSON.stringify(packs));
    } catch (e) {
        console.error("Failed to delete bloom pack", e);
    }
};

// ==========================================
// SRS STATE STORAGE
// ==========================================

export interface BloomSRSState {
    srsId: string;
    difficulty: number;      // 0-1
    stability: number;       // Days
    lastSeen: string;        // ISO timestamp
    nextDue: string;         // ISO timestamp
    correctCount: number;
    incorrectCount: number;
}

export const getSRSState = (userId: string): Map<string, BloomSRSState> => {
    if (!userId) return new Map();
    try {
        const stored = localStorage.getItem(getBloomSrsKey(userId));
        if (!stored) return new Map();
        const arr: BloomSRSState[] = JSON.parse(stored);
        return new Map(arr.map(s => [s.srsId, s]));
    } catch (e) {
        console.error("Failed to load SRS state", e);
        return new Map();
    }
};

export const updateSRSState = (srsId: string, correct: boolean, userId: string): BloomSRSState | null => {
    // Legacy wrapper for backwards compatibility
    return updateSRSStateAdvanced(srsId, correct ? 'easy' : 'again', userId);
};

export const updateSRSStateAdvanced = (srsId: string, grade: 'easy' | 'good' | 'hard' | 'again', userId: string): BloomSRSState | null => {
    if (!userId) return null;
    try {
        const state = getSRSState(userId);
        const existing = state.get(srsId) || {
            srsId,
            difficulty: 0.5,
            stability: 1,
            lastSeen: new Date().toISOString(),
            nextDue: new Date().toISOString(),
            correctCount: 0,
            incorrectCount: 0
        };

        const now = new Date();
        existing.lastSeen = now.toISOString();

        // Simplified FSRS-like logic
        switch (grade) {
            case 'easy': // Double Tap
                existing.correctCount++;
                existing.stability = Math.min(existing.stability * 2.5, 365);
                existing.difficulty = Math.max(existing.difficulty * 0.9, 0.1);
                break;
            case 'good': // Long Press + Scroll (Effective Review)
                existing.correctCount++;
                existing.stability = Math.min(existing.stability * 1.5, 365);
                // Difficulty stays same
                break;
            case 'hard': // Struggle
                existing.stability = Math.max(existing.stability * 0.8, 1);
                existing.difficulty = Math.min(existing.difficulty * 1.1, 1);
                break;
            case 'again': // Swipe Left / Forgot
                existing.incorrectCount++;
                existing.stability = 1; // Reset
                existing.difficulty = Math.min(existing.difficulty * 1.2, 1);
                break;
        }

        // Calculate next due date
        const nextDue = new Date(now);
        nextDue.setDate(nextDue.getDate() + Math.round(existing.stability));
        existing.nextDue = nextDue.toISOString();

        state.set(srsId, existing);
        localStorage.setItem(getBloomSrsKey(userId), JSON.stringify([...state.values()]));

        return existing;
    } catch (e) {
        console.error("Failed to update SRS state", e);
        return null;
    }
};

export const clearSRSState = (userId: string): void => {
    if (!userId) return;
    localStorage.removeItem(getBloomSrsKey(userId));
};
