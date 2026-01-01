/**
 * client-side Rate Limiter
 * Uses localStorage to persist request timestamps, preventing
 * accidental abuse or quota exhaustion across page reloads.
 */

const STORAGE_KEY = 'lang_app_rate_limit';

interface RateLimitStore {
    [key: string]: number[]; // timestamps
}

interface RateLimitResult {
    allowed: boolean;
    waitTimeMs: number;
}

/**
 * Check if an action is allowed based on rate limits.
 * Uses a Sliding Window algorithm.
 * 
 * @param key Unique identifier for the action (e.g., 'groq_completion')
 * @param limit Max requests allowed in the window
 * @param windowMs Time window in milliseconds
 * @returns Object containing allowed status and wait time if blocked
 */
export const checkRateLimit = (
    key: string,
    limit: number,
    windowMs: number
): RateLimitResult => {
    try {
        const now = Date.now();
        const rawStore = localStorage.getItem(STORAGE_KEY);
        const store: RateLimitStore = rawStore ? JSON.parse(rawStore) : {};

        // Get existing timestamps for this key
        let timestamps = store[key] || [];

        // 1. Filter out timestamps outside the window
        timestamps = timestamps.filter(t => now - t < windowMs);

        // 2. Check if limit is exceeded
        if (timestamps.length >= limit) {
            const oldest = timestamps[0];
            const waitTimeMs = (oldest + windowMs) - now;
            return { allowed: false, waitTimeMs };
        }

        // 3. Record new request
        timestamps.push(now);
        store[key] = timestamps;

        // 4. Save back to storage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(store));

        return { allowed: true, waitTimeMs: 0 };
    } catch (e) {
        console.warn("Rate limiter failed, defaulting to allowed:", e);
        return { allowed: true, waitTimeMs: 0 };
    }
};

/**
 * Clear rate limit history for a specific key
 */
export const clearRateLimit = (key: string) => {
    try {
        const rawStore = localStorage.getItem(STORAGE_KEY);
        if (!rawStore) return;

        const store: RateLimitStore = JSON.parse(rawStore);
        delete store[key];

        localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
        console.error("Failed to clear rate limit:", e);
    }
};
