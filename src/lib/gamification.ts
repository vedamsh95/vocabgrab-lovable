import { supabase } from './auth';

// ... existing interfaces ...

interface Quest {
    id: string;
    type: 'logic_swap' | 'syntax_lab' | 'review_rusty' | 'xp_gain';
    target: number;
    current: number;
    completed: boolean;
    description: string;
    xpReward: number;
}

export interface GamificationState {
    xp: number;
    streak: {
        current: number;
        best: number;
        lastActionDate: string | null; // ISO Date "YYYY-MM-DD"
    };
    dailyQuests: {
        date: string; // "YYYY-MM-DD"
        quests: Quest[];
    };
}

const STORAGE_KEY_PREFIX = 'lang_app_gamification_';

const getStorageKey = (userId: string) => `${STORAGE_KEY_PREFIX}${userId}`;

const DEFAULT_STATE: GamificationState = {
    xp: 0,
    streak: {
        current: 0,
        best: 0,
        lastActionDate: null
    },
    dailyQuests: {
        date: '',
        quests: []
    }
};

const QUEST_TEMPLATES: Omit<Quest, 'id' | 'current' | 'completed' | 'date'>[] = [
    { type: 'logic_swap', target: 5, description: "Perform 5 Logic Swaps", xpReward: 50 },
    { type: 'syntax_lab', target: 3, description: "Solve 3 Syntax Puzzles", xpReward: 100 },
    { type: 'review_rusty', target: 2, description: "Polish 2 Rusty Drills", xpReward: 75 },
    { type: 'xp_gain', target: 200, description: "Earn 200 XP", xpReward: 50 }
];

// --- Supabase Sync Helpers ---

const pushToSupabase = async (state: GamificationState, userId: string) => {
    try {
        const { error } = await supabase.from('profiles').upsert({
            id: userId,
            xp: state.xp,
            streak: state.streak.current,
            last_seen: new Date().toISOString()
        });
        if (error) console.error('Supabase XP Sync Error:', error.message);
    } catch (e) {
        console.error('Supabase XP Sync Exception:', e);
    }
};

/**
 * Loads the latest XP/Streak from Supabase and merges with local state.
 * Call this on app mount (e.g., in Dashboard or App Layout).
 */
export const syncGamificationState = async (userId: string) => {
    if (!userId) return;
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('xp, streak')
            .eq('id', userId)
            .single();

        if (data && !error) {
            const local = getGamificationState(userId);
            let needsUpdate = false;

            // Merge Strategy: Max wins (prevents overwrite if local is ahead)
            if ((data.xp || 0) > local.xp) {
                local.xp = data.xp;
                needsUpdate = true;
            }
            if ((data.streak || 0) > local.streak.current) {
                local.streak.current = data.streak;
                needsUpdate = true;
            }

            if (needsUpdate) {
                // Save locally but don't push back to avoid echo loop
                saveState(local, userId, false);
            }
        }
    } catch (e) {
        console.error("Supabase Sync Failed:", e);
    }
};

// -----------------------------

export const getGamificationState = (userId?: string): GamificationState => {
    if (!userId) return DEFAULT_STATE;
    try {
        const stored = localStorage.getItem(getStorageKey(userId));
        if (!stored) return checkDailyReset(DEFAULT_STATE, userId);
        return checkDailyReset(JSON.parse(stored), userId);
    } catch (e) {
        console.error("Failed to load gamification state", e);
        return DEFAULT_STATE;
    }
};

const saveState = (state: GamificationState, userId: string, pushToServer = true) => {
    if (!userId) return;
    try {
        localStorage.setItem(getStorageKey(userId), JSON.stringify(state));
        // Dispatch event for UI updates
        window.dispatchEvent(new Event('gamification-update'));

        // Auto-Sync to Cloud
        if (pushToServer) {
            pushToSupabase(state, userId);
        }
    } catch (e) {
        console.error("Failed to save gamification state", e);
    }
};

const getToday = () => new Date().toISOString().split('T')[0];

const checkDailyReset = (state: GamificationState, userId: string): GamificationState => {
    const today = getToday();

    // Check if new day for Quests
    if (state.dailyQuests.date !== today) {
        // Generate new quests
        const newQuests: Quest[] = [];
        // Pick 3 random quests
        const templates = [...QUEST_TEMPLATES].sort(() => 0.5 - Math.random()).slice(0, 3);
        templates.forEach(t => {
            newQuests.push({
                ...t,
                id: crypto.randomUUID(),
                current: 0,
                completed: false
            });
        });

        state.dailyQuests = {
            date: today,
            quests: newQuests
        };
        saveState(state, userId);
    }

    return state;
};

export const addXP = (amount: number, userId?: string) => {
    if (!userId) return;
    const state = getGamificationState(userId);
    state.xp += amount;

    // Update Streak
    const today = getToday();
    const lastDate = state.streak.lastActionDate;

    if (lastDate !== today) {
        // It's a new day of activity
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (lastDate === yesterdayStr) {
            // Continued streak
            state.streak.current += 1;
        } else if (!lastDate) {
            // First day ever
            state.streak.current = 1;
        } else {
            // Broken streak
            state.streak.current = 1;
        }

        if (state.streak.current > state.streak.best) {
            state.streak.best = state.streak.current;
        }
        state.streak.lastActionDate = today;
    }

    saveState(state, userId);
    updateQuestProgress('xp_gain', amount, userId); // Auto-update XP quests
};

export const updateQuestProgress = (type: Quest['type'], amount: number = 1, userId?: string) => {
    if (!userId) return;
    const state = getGamificationState(userId);
    let updated = false;

    state.dailyQuests.quests.forEach(q => {
        if (q.type === type && !q.completed) {
            q.current = Math.min(q.current + amount, q.target);
            if (q.current >= q.target) {
                q.completed = true;
                state.xp += q.xpReward; // Bonus XP for quest
            }
            updated = true;
        }
    });

    if (updated) {
        saveState(state, userId);
    }
};
