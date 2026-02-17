/**
 * Brand Colors — centralized color constants for Canvas/3D/non-CSS contexts.
 * These mirror the design tokens in index.css so 3D materials and Canvas API
 * calls stay in sync with the rest of the design system.
 */
export const BRAND_COLORS = {
    // Primary
    primary: '#10b981',
    primaryLight: '#a7f3d0',
    primaryLighter: '#ecfdf5',

    // Status
    error: '#ef4444',
    errorDark: '#e11d48',
    errorRose: '#f43f5e',
    warning: '#d97706',
    warningDark: '#78350f',
    info: '#3b82f6',
    infoLight: '#60a5fa',
    infoLighter: '#93c5fd',

    // Accent
    yellow: '#eab308',
    yellowLight: '#fef08a',
    gold: '#fbbf24',
    pink: '#f472b6',

    // Neutrals
    white: '#ffffff',
    offWhite: '#F9F7F2',
    slateDark: '#1e293b',
    slate: '#334155',
    slateLight: '#64748b',
    grayLight: '#e5e7eb',
    grayMid: '#9ca3af',
    green: '#22c55e',

    // Surfaces
    bgBase: '#0a0c14',
} as const;

export type BrandColorKey = keyof typeof BRAND_COLORS;
