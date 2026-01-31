import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/auth';
import { getAllSets, overwriteAllSets } from '../lib/storage';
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
        if (!userId) {
            setSyncError("Please sign in to sync");
            return;
        }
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
                const cloudItem = cloud ? { ...cloudContent, id: cloud.id, userId: cloud.user_id, title: cloud.title, isSynced: true, lastModified: cloud.updated_at } : null;

                const local = localMap.get(id);

                if (cloudItem && local) {
                    // Conflict! Check timestamp
                    const cloudTime = new Date(cloudItem.lastModified || 0).getTime();
                    const localTime = new Date(local.lastModified || 0).getTime();

                    if (localTime > cloudTime) {
                        // Local is newer -> Push to Cloud
                        let mergedLocal = { ...local, isSynced: true };

                        // Auto-Recovery: If local title is missing (due to previous bug), try to recover from cloud
                        if (!mergedLocal.title && cloudItem?.title) {
                            mergedLocal.title = cloudItem.title;
                        }
                        // Fallback: Prevent sync crash if title is still missing
                        if (!mergedLocal.title) {
                            mergedLocal.title = "Untitled Set";
                        }

                        mergedSets.push(mergedLocal);
                        upsertQueue.push(convertToRow(mergedLocal, userId));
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
                        // Ensure title exists before pushing
                        if (!local.title) {
                            local.title = "Untitled Set";
                        }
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

    const toggleSync = useCallback(async (setId: string, shouldSync: boolean) => {
        if (!userId) return;

        // 1. Update Local State & Storage immediately (Optimistic)
        const currentSets = getAllSets(userId);
        const updatedSets = currentSets.map(s => s.id === setId ? { ...s, isSynced: shouldSync } : s);
        overwriteAllSets(userId, updatedSets);
        setSets(updatedSets);

        // 2. Perform Cloud Action
        try {
            if (shouldSync) {
                // Syncing: Push to cloud
                const set = updatedSets.find(s => s.id === setId);
                if (set) {
                    // Check limit before pushing? 
                    // For single toggle, we trust the database trigger or error, but let's be safe
                    const { count } = await supabase.from('study_sets').select('*', { count: 'exact', head: true }).eq('user_id', userId);
                    if ((count || 0) >= SYNC_LIMIT) {
                        throw new Error(`Cloud storage full (${SYNC_LIMIT} sets). Desync other sets first.`);
                    }

                    const { error } = await supabase.from('study_sets').upsert(convertToRow(set, userId));
                    if (error) throw error;
                }
            } else {
                // Desyncing: Remove from cloud
                const { error } = await supabase.from('study_sets').delete().match({ id: setId, user_id: userId });
                if (error) throw error;
            }
        } catch (err: any) {
            console.error("Toggle sync failed:", err);
            setSyncError(err.message);
            // Revert on error
            overwriteAllSets(userId, currentSets);
            setSets(currentSets);
        }
    }, [userId]);

    return {
        sets,
        isSyncing,
        lastSyncTime,
        syncError,
        triggerSync,
        toggleSync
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
