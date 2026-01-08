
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

const STORAGE_KEY = 'lang_app_gamification';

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

export const getGamificationState = (): GamificationState => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return checkDailyReset(DEFAULT_STATE);
        return checkDailyReset(JSON.parse(stored));
    } catch (e) {
        console.error("Failed to load gamification state", e);
        return DEFAULT_STATE;
    }
};

const saveState = (state: GamificationState) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        // Dispatch event for UI updates
        window.dispatchEvent(new Event('gamification-update'));
    } catch (e) {
        console.error("Failed to save gamification state", e);
    }
};

const getToday = () => new Date().toISOString().split('T')[0];

const checkDailyReset = (state: GamificationState): GamificationState => {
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

        // Check Streak Logic
        // If lastActionDate was NOT yesterday and NOT today, streak is broken
        // But we don't reset strictly on load, we check during "action".
        // Actually, for display purposes, if it's been > 1 day, streak is at risk.
        // We'll update the streak logic purely on action to be forgiving.

        state.dailyQuests = {
            date: today,
            quests: newQuests
        };
        saveState(state);
    }

    return state;
};

export const addXP = (amount: number) => {
    const state = getGamificationState();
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
            // Broken streak (unless lastDate was today, which is caught by initial check)
            // If lastActionDate was BEFORE yesterday, reset.
            state.streak.current = 1;
        }

        if (state.streak.current > state.streak.best) {
            state.streak.best = state.streak.current;
        }
        state.streak.lastActionDate = today;
    }

    saveState(state);
    updateQuestProgress('xp_gain', amount); // Auto-update XP quests
};

export const updateQuestProgress = (type: Quest['type'], amount: number = 1) => {
    const state = getGamificationState();
    let updated = false;

    state.dailyQuests.quests.forEach(q => {
        if (q.type === type && !q.completed) {
            q.current = Math.min(q.current + amount, q.target);
            if (q.current >= q.target) {
                q.completed = true;
                state.xp += q.xpReward; // Bonus XP for quest
                // Could emit a 'Quest Completed' toast event here
            }
            updated = true;
        }
    });

    if (updated) {
        saveState(state);
    }
};
