import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/auth';
import { getAllSets, overwriteAllSets, updateStudySet } from '../lib/storage';
import type { StudySet } from '../types/schema';

// Limit sync to 100 sets to prevent abuse/perf issues
const SYNC_LIMIT = 100;

export const useStudySetSync = (userId: string | undefined) => {
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
    const [syncError, setSyncError] = useState<string | null>(null);
    const [sets, setSets] = useState<StudySet[]>([]);

    // Load local sets immediately
    const refreshLocalSets = useCallback(() => {
        if (userId) {
            const local = getAllSets(userId);
            setSets(local);
        } else {
            setSets([]);
        }
    }, [userId]);

    // Initial load
    useEffect(() => {
        refreshLocalSets();

        // Listen for local updates
        const handler = () => refreshLocalSets();
        window.addEventListener('storage-update', handler);
        return () => window.removeEventListener('storage-update', handler);
    }, [refreshLocalSets]);

    // The Sync Engine
    const triggerSync = useCallback(async () => {
        if (!userId) return;
        setIsSyncing(true);
        setSyncError(null);

        try {
            // 1. Fetch Cloud Data
            const { data: cloudSets, error } = await supabase
                .from('study_sets')
                .select('*')
                .eq('user_id', userId);

            if (error) throw error;

            // 2. Fetch Local Data
            const localSets = getAllSets(userId);

            // 3. Merge Logic (Last Write Wins)
            const cloudMap = new Map(cloudSets?.map(s => [s.id, s]) || []);
            const localMap = new Map(localSets.map(s => [s.id, s]));

            const mergedSets: StudySet[] = [];

            // Set of all IDs
            const allIds = new Set([...cloudMap.keys(), ...localMap.keys()]);
            const upsertQueue: any[] = [];

            allIds.forEach(id => {
                const cloud = cloudMap.get(id);
                // Parse cloud content because it's JSONB
                const cloudContent = cloud ? (typeof cloud.content === 'string' ? JSON.parse(cloud.content) : cloud.content) : null;
                const cloudItem = cloud ? { ...cloudContent, id: cloud.id, userId: cloud.user_id, isSynced: true, lastModified: cloud.updated_at } : null;

                const local = localMap.get(id);

                if (cloudItem && local) {
                    // Conflict! Check timestamp
                    const cloudTime = new Date(cloudItem.lastModified || 0).getTime();
                    const localTime = new Date(local.lastModified || 0).getTime();

                    if (localTime > cloudTime) {
                        // Local is newer -> Push to Cloud
                        mergedSets.push({ ...local, isSynced: true });
                        upsertQueue.push(convertToRow(local, userId));
                    } else {
                        // Cloud is newer -> Pull to Local
                        mergedSets.push({ ...cloudItem });
                    }
                } else if (cloudItem) {
                    // Cloud only -> Pull to Local (Sync it)
                    mergedSets.push(cloudItem);
                } else if (local) {
                    // Local only
                    if (local.isSynced) {
                        // Marked for sync -> Push to Cloud
                        upsertQueue.push(convertToRow(local, userId));
                        mergedSets.push({ ...local, isSynced: true });
                    } else {
                        // Keep local
                        mergedSets.push(local);
                    }
                }
            });

            // 4. Update Cloud (Batch limit check)
            if (upsertQueue.length > 0) {
                // Check limit
                const currentCloudCount = cloudSets?.length || 0;
                const newAdditions = upsertQueue.filter(q => !cloudMap.has(q.id)).length;

                if (currentCloudCount + newAdditions > SYNC_LIMIT) {
                    throw new Error(`Sync failed: Cloud limit reached (${SYNC_LIMIT} sets). Unsync some sets to continue.`);
                }

                const { error: upsertError } = await supabase
                    .from('study_sets')
                    .upsert(upsertQueue);

                if (upsertError) throw upsertError;
            }

            // 5. Update Local Storage with final merged state
            overwriteAllSets(userId, mergedSets);
            setSets(mergedSets);
            setLastSyncTime(new Date());

        } catch (err: any) {
            console.error("Sync failed:", err);
            setSyncError(err.message || "Sync failed");
        } finally {
            setIsSyncing(false);
        }
    }, [userId]);

    return {
        sets,
        isSyncing,
        lastSyncTime,
        syncError,
        triggerSync
    };
};

// Helper: Convert App Type to DB Row
const convertToRow = (set: StudySet, userId: string) => {
    // Strip content fields for the 'content' JSONB column
    const { id, title, userId: uid, isSynced, lastModified, ...content } = set;

    return {
        id,
        user_id: userId,
        title,
        content: content, // Full object minus ID/Title is stored in JSONB
        updated_at: new Date().toISOString()
    };
};
