/**
 * Error Logger Utility
 * Stores errors in localStorage for now, ready for future database integration.
 */

export interface ErrorLog {
    id: string;
    component: string;
    message: string;
    stack?: string;
    timestamp: number;
    route: string;
    severity: 'critical' | 'warning' | 'info';
    metadata?: Record<string, unknown>;
}

const STORAGE_KEY = 'app_error_logs';
const MAX_LOGS = 100; // Keep last 100 errors

/**
 * Generate a unique ID for each error
 */
const generateId = (): string => {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Get current route path
 */
const getCurrentRoute = (): string => {
    return typeof window !== 'undefined' ? window.location.pathname : 'unknown';
};

/**
 * Get all stored error logs
 */
export const getErrorLogs = (): ErrorLog[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
};

/**
 * Clear all error logs
 */
export const clearErrorLogs = (): void => {
    localStorage.removeItem(STORAGE_KEY);
};

/**
 * Get error count
 */
export const getErrorCount = (): number => {
    return getErrorLogs().length;
};

/**
 * Get errors by component
 */
export const getErrorsByComponent = (component: string): ErrorLog[] => {
    return getErrorLogs().filter(log => log.component === component);
};

/**
 * Log an error to storage
 */
export const logError = (
    component: string,
    error: Error | string,
    severity: 'critical' | 'warning' | 'info' = 'critical',
    metadata?: Record<string, unknown>
): ErrorLog => {
    const errorLog: ErrorLog = {
        id: generateId(),
        component,
        message: typeof error === 'string' ? error : error.message,
        stack: typeof error === 'object' ? error.stack : undefined,
        timestamp: Date.now(),
        route: getCurrentRoute(),
        severity,
        metadata
    };

    // Store in localStorage
    try {
        const logs = getErrorLogs();
        logs.unshift(errorLog); // Add to beginning

        // Keep only the last MAX_LOGS entries
        const trimmedLogs = logs.slice(0, MAX_LOGS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedLogs));
    } catch (e) {
        console.error('Failed to store error log:', e);
    }

    // Also log to console for debugging
    console.error(`[${severity.toUpperCase()}] ${component}:`, error);

    return errorLog;
};

/**
 * Export logs for database sync (future use)
 * This function returns logs and clears them, ready to be sent to a backend
 */
export const exportAndClearLogs = (): ErrorLog[] => {
    const logs = getErrorLogs();
    clearErrorLogs();
    return logs;
};

/**
 * Hook placeholder for future database integration
 * When Supabase/DB is connected, this function will push logs to the server
 */
export const syncLogsToDatabase = async (): Promise<boolean> => {
    // TODO: Implement when database is connected
    // const logs = exportAndClearLogs();
    // await supabase.from('error_logs').insert(logs);
    console.info('[ErrorLogger] Database sync not yet implemented');
    return false;
};
