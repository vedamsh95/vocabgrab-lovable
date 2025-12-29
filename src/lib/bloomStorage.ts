// BloomScroll Storage - Manages bloom packs and SRS state in localStorage

import type { BloomPack } from '../types/schema';

const BLOOM_PACKS_KEY = 'lang_app_bloom_packs';
const BLOOM_SRS_KEY = 'lang_app_bloom_srs';

// ==========================================
// BLOOM PACKS STORAGE
// ==========================================

export const getBloomPacks = (): BloomPack[] => {
    try {
        const stored = localStorage.getItem(BLOOM_PACKS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Failed to load bloom packs", e);
        return [];
    }
};

export const saveBloomPack = (pack: BloomPack): void => {
    try {
        const packs = getBloomPacks();
        const existingIndex = packs.findIndex(p => p.id === pack.id);
        if (existingIndex >= 0) {
            packs[existingIndex] = pack;
        } else {
            packs.push(pack);
        }
        localStorage.setItem(BLOOM_PACKS_KEY, JSON.stringify(packs));
    } catch (e) {
        console.error("Failed to save bloom pack", e);
    }
};

export const deleteBloomPack = (packId: string): void => {
    try {
        const packs = getBloomPacks().filter(p => p.id !== packId);
        localStorage.setItem(BLOOM_PACKS_KEY, JSON.stringify(packs));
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

export const getSRSState = (): Map<string, BloomSRSState> => {
    try {
        const stored = localStorage.getItem(BLOOM_SRS_KEY);
        if (!stored) return new Map();
        const arr: BloomSRSState[] = JSON.parse(stored);
        return new Map(arr.map(s => [s.srsId, s]));
    } catch (e) {
        console.error("Failed to load SRS state", e);
        return new Map();
    }
};

export const updateSRSState = (srsId: string, correct: boolean): void => {
    try {
        const state = getSRSState();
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

        if (correct) {
            existing.correctCount++;
            existing.stability = Math.min(existing.stability * 2.5, 365);
            existing.difficulty = Math.max(existing.difficulty * 0.9, 0.1);
        } else {
            existing.incorrectCount++;
            existing.stability = 1; // Reset
            existing.difficulty = Math.min(existing.difficulty * 1.2, 1);
        }

        // Calculate next due date
        const nextDue = new Date(now);
        nextDue.setDate(nextDue.getDate() + Math.round(existing.stability));
        existing.nextDue = nextDue.toISOString();

        state.set(srsId, existing);
        localStorage.setItem(BLOOM_SRS_KEY, JSON.stringify([...state.values()]));
    } catch (e) {
        console.error("Failed to update SRS state", e);
    }
};

export const clearSRSState = (): void => {
    localStorage.removeItem(BLOOM_SRS_KEY);
};
