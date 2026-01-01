
import DOMPurify from 'dompurify';

/**
 * Sanitize a string of HTML using DOMPurify
 */
export const sanitizeHtml = (dirty: string): string => {
    return DOMPurify.sanitize(dirty);
};

/**
 * Recursively sanitize all string properties in an object or array.
 * Useful for cleaning JSON data structures from untrusted sources.
 */
export const sanitizeRecursive = <T>(obj: T): T => {
    if (typeof obj === 'string') {
        return sanitizeHtml(obj) as unknown as T;
    }

    if (Array.isArray(obj)) {
        return obj.map(item => sanitizeRecursive(item)) as unknown as T;
    }

    if (obj !== null && typeof obj === 'object') {
        const result: any = {};
        for (const [key, value] of Object.entries(obj)) {
            result[key] = sanitizeRecursive(value);
        }
        return result as T;
    }

    return obj;
};
