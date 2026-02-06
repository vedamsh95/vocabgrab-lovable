import { getAllSets, addStudySet } from "./storage";
import type { StudySet } from "../types/schema";

import { supabase } from "./auth";

// Helper: Check if we can sync (Limit 100)
const canSyncToCloud = async (userId: string): Promise<boolean> => {
    try {
        const { count, error } = await supabase
            .from('study_sets')
            .select('id', { count: 'exact', head: true }) // optimized count query
            .eq('user_id', userId);

        if (error) {
            console.warn("Check Limit Failed:", error);
            return false;
        }

        return (count || 0) < 100;
    } catch (e) {
        return false;
    }
};

export const studySetService = {
    getUserSets: async (userId: string): Promise<StudySet[]> => {
        // 1. Get Local sets
        const localSets = getAllSets(userId);

        // 2. Background Sync Check (Fire and forget, or simple merge logic could go here)
        // For now, we trust Local First. 
        // In a real robust app, we'd fetch from cloud and merge changes.

        return Promise.resolve(localSets);
    },

    createSet: async (set: Partial<StudySet>, userId: string): Promise<StudySet> => {
        if (!set.id) throw new Error("Set ID required for local storage");

        // 1. Save Local (Immediate UI Update)
        addStudySet(set as StudySet, userId);

        // 2. Cloud Sync (Background)
        // Check limit first
        canSyncToCloud(userId).then(allowed => {
            if (allowed) {
                supabase.from('study_sets').upsert({
                    id: set.id,
                    user_id: userId,
                    title: set.title || 'Untitled',
                    target_language: set.targetLanguage || 'Unknown',
                    data: set, // Full JSON dump
                    is_synced: true,
                    updated_at: new Date().toISOString()
                }).then(({ error }) => {
                    if (error) console.error("Cloud Sync Failed:", error);
                });
            } else {
                console.warn("Cloud Sync Skipped: Limit (100) Reached");
            }
        });

        return Promise.resolve(set as StudySet);
    }

    // Todo: Add delete/update wrappers if needed by other components
};
