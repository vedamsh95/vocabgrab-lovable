import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabase';

interface XPRecord {
    date: string; // ISO date string YYYY-MM-DD
    amount: number;
}

interface ProgressState {
    // User Context
    userId: string | null;

    streak: {
        count: number;
        lastLoginDate: string | null;
    };
    xp: {
        total: number;
        history: XPRecord[];
    };
    learnedWords: string[];
    dailyGoal: {
        targetMinutes: number;
        currentMinutes: number;
        lastUpdated: string; // ISO Date YYYY-MM-DD
    };

    // Actions
    setUser: (userId: string) => void;
    checkStreak: () => void;
    addXP: (amount: number) => void;
    markWordLearned: (wordId: string) => void;
    getWeeklyActivity: () => number[]; // Returns array of 7 numbers (last 7 days XP)
    addReadingTime: (minutes: number) => void;
    syncWithCloud: () => Promise<void>;
}

const getDefaultState = () => ({
    userId: null as string | null,
    streak: { count: 0, lastLoginDate: null },
    xp: { total: 0, history: [] as XPRecord[] },
    learnedWords: [] as string[],
    dailyGoal: {
        targetMinutes: 10,
        currentMinutes: 0,
        lastUpdated: new Date().toISOString().split('T')[0],
    },
});

export const useProgressStore = create<ProgressState>()(
    persist(
        (set, get) => ({
            ...getDefaultState(),

            setUser: (userId: string) => {
                const currentUserId = get().userId;
                if (currentUserId !== userId) {
                    // User changed - reset all progress to prevent data leakage
                    const newState = {
                        ...getDefaultState(),
                        userId,
                    };
                    set(newState);
                    // Trigger sync for new user
                    get().syncWithCloud();
                }
            },

            checkStreak: () => {
                const today = new Date().toISOString().split('T')[0];
                const { streak, userId } = get();

                if (!userId) return; // No user, no streak tracking

                if (streak.lastLoginDate === today) return; // Already logged in today

                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];

                let newStreak = streak;

                if (streak.lastLoginDate === yesterdayStr) {
                    newStreak = {
                        count: streak.count + 1,
                        lastLoginDate: today,
                    };
                } else {
                    newStreak = {
                        count: 1,
                        lastLoginDate: today,
                    };
                }

                set({ streak: newStreak });

                // Sync to Cloud
                supabase.from('profiles').upsert({
                    id: userId,
                    streak: newStreak.count,
                    last_seen: new Date().toISOString()
                }).then(({ error }) => {
                    if (error) console.error('Streak Sync Error:', error);
                });
            },

            addXP: (amount: number) => {
                const today = new Date().toISOString().split('T')[0];
                const { userId } = get();

                set((state) => {
                    const newHistory = [...state.xp.history];
                    const todayRecordIndex = newHistory.findIndex(r => r.date === today);

                    if (todayRecordIndex >= 0) {
                        newHistory[todayRecordIndex].amount += amount;
                    } else {
                        newHistory.push({ date: today, amount });
                    }

                    const newTotal = state.xp.total + amount;

                    // Sync to Cloud (Fire and Forget)
                    if (userId) {
                        supabase.from('profiles').upsert({
                            id: userId,
                            xp: newTotal,
                            last_seen: new Date().toISOString()
                        }).then(({ error }) => {
                            if (error) console.error('XP Sync Error:', error);
                        });
                    }

                    return {
                        xp: {
                            total: newTotal,
                            history: newHistory,
                        }
                    };
                });
            },

            markWordLearned: (wordId: string) => {
                set((state) => {
                    if (state.learnedWords.includes(wordId)) return state;
                    return { learnedWords: [...state.learnedWords, wordId] };
                });
            },

            getWeeklyActivity: () => {
                const { xp } = get();
                const activity: number[] = [];

                for (let i = 6; i >= 0; i--) {
                    const d = new Date();
                    d.setDate(d.getDate() - i);
                    const dateStr = d.toISOString().split('T')[0];
                    const record = xp.history.find(r => r.date === dateStr);
                    activity.push(record ? record.amount : 0);
                }

                return activity;
            },

            addReadingTime: (minutes: number) => {
                const today = new Date().toISOString().split('T')[0];
                set((state) => {
                    // Reset if new day
                    if (state.dailyGoal.lastUpdated !== today) {
                        return {
                            dailyGoal: {
                                targetMinutes: 10,
                                currentMinutes: minutes,
                                lastUpdated: today,
                            }
                        };
                    }
                    // Accumulate
                    return {
                        dailyGoal: {
                            ...state.dailyGoal,
                            currentMinutes: state.dailyGoal.currentMinutes + minutes
                        }
                    };
                });
            },

            syncWithCloud: async () => {
                const { userId } = get();
                if (!userId) return;

                try {
                    const { data, error } = await supabase
                        .from('profiles')
                        .select('xp, streak')
                        .eq('id', userId)
                        .single();

                    if (data && !error) {
                        set((state) => {
                            let newXp = state.xp.total;
                            let newStreak = state.streak.count;
                            let updated = false;

                            // Cloud Wins if Higher (Prevents overwrite regression)
                            if ((data.xp || 0) > newXp) {
                                newXp = data.xp;
                                updated = true;
                            }
                            if ((data.streak || 0) > newStreak) {
                                newStreak = data.streak;
                                updated = true;
                            }

                            if (!updated) return state;

                            return {
                                ...state,
                                xp: { ...state.xp, total: newXp },
                                streak: { ...state.streak, count: newStreak }
                            };
                        });
                    }
                } catch (e) {
                    console.error('Cloud Sync Failed:', e);
                }
            }
        }),
        {
            name: 'user-progress',
        }
    )
);
