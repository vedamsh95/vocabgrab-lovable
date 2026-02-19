/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./src/components/Landing/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: ['class', '[data-theme="dark"]'],
    theme: {
        extend: {
            fontFamily: {
                display: ['Cinzel', 'serif'],
                sans: ['Manrope', 'sans-serif'],
                arabic: ['"Noto Naskh Arabic"', 'serif'],
                jp: ['"Noto Sans JP"', 'sans-serif'],
                // Keep existing fonts just in case
                inter: ['Inter', 'sans-serif'],
                serif_old: ['Fraunces', 'serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                // Existing app colors (preserved for dashboard)
                background: "var(--color-bg-base)",
                glass: "var(--color-glass)",
                "glass-border": "var(--color-glass-border)",
                "interactive-hover": "var(--color-int-hover)",
                "interactive-active": "var(--color-int-active)",
                bg: {
                    base: "var(--color-bg-base)",
                    surface: "var(--color-bg-surface)",
                    elevated: "var(--color-bg-elevated)",
                },
                text: {
                    primary: "var(--color-text-primary)",
                    secondary: "var(--color-text-secondary)",
                    muted: "var(--color-text-muted)",
                },
                primary: {
                    DEFAULT: "var(--color-primary)",
                    hover: "var(--color-primary-hover)",
                    active: "var(--color-primary-active)",
                    muted: "var(--color-primary-muted)",
                },
                accent: {
                    DEFAULT: "var(--color-accent)",
                },

                // New Landing Page Colors
                almond: {
                    50: '#FDFBF7',  // Very light cream
                    100: '#F5EDE2', // Almond cream base
                    200: '#E8D5C4', // Darker almond for borders
                    900: '#3A2E24', // Deep brown for subtle text
                },
                emerald: {
                    50: '#ECFDF5',
                    100: '#D1FAE5',
                    200: '#A7F3D0', // Standard Tailwind 200, but user asked for #D1FAE5 for border? Wait, user said "02... with a #D1FAE5 (emerald-200) border". #D1FAE5 is usually emerald-100. Let me check the user request closely.
                    // User: "Section Numbers ... #10B981 (emerald-500) with a #D1FAE5 (emerald-200) border."
                    // #D1FAE5 is indeed Tailwind's emerald-100. Tailwind emerald-200 is #A7F3D0.
                    // I will explicitly set emerald-200 to #D1FAE5 as requested to match their naming, OR I will set emerald-200 to #D1FAE5 and leave 100 as is (maybe lighter?).
                    // Actually, if emerald-100 is #D1FAE5, I should just use that. But they called it emerald-200. I'll define 200 as #D1FAE5 to be safe and explicit, or update the comment.
                    // Let's look at my current config: 100: '#D1FAE5'. 
                    // So I already have the HEX. I just need to make sure I use the right class. 
                    // The user said "emerald-200 border" but gave the hex for emerald-100. I'll stick to the hex values.
                    // I will add emerald-700: #047857.
                    400: '#34D399',
                    500: '#10B981', // Main CTA
                    600: '#059669', // Hover CTA
                    700: '#047857', // Verbs/Actions
                },
                ink: {
                    900: '#111827', // Almost black for high contrast text
                    800: '#1F2937',
                    700: '#374151',
                    500: '#6B7280',
                },
                clay: '#E27D60',
                azure: '#41729F',
            },
            animation: {
                // Existing
                'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'shimmer': 'shimmer 2s linear infinite',
                // New
                'float-slow': 'float 20s ease-in-out infinite',
                'float-medium': 'float 15s ease-in-out infinite',
                'float-fast': 'float 10s ease-in-out infinite',
                'pulse-bar': 'pulse-bar 1s ease-in-out infinite alternate',
                'fade-in-up': 'fadeInUp 1s ease-out forwards',
                'typing': 'typing 2s steps(40, end)',
                'blink': 'blink 1s step-end infinite',
                'swipe-out': 'swipeOut 0.5s ease-out forwards',
                'breathe': 'breathe 3s ease-in-out infinite',
            },
            keyframes: {
                // Existing
                shimmer: {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(100%)' }
                },
                // New
                float: {
                    '0%, 100%': { transform: 'translateY(0) translateX(0) rotate(0deg)' },
                    '33%': { transform: 'translateY(-20px) translateX(10px) rotate(2deg)' },
                    '66%': { transform: 'translateY(15px) translateX(-15px) rotate(-1deg)' },
                },
                'pulse-bar': {
                    '0%': { transform: 'scaleY(0.2)', opacity: '0.5' },
                    '100%': { transform: 'scaleY(1)', opacity: '1' },
                },
                fadeInUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                typing: {
                    '0%': { width: '0' },
                    '100%': { width: '100%' },
                },
                blink: {
                    '0%, 100%': { borderColor: 'transparent' },
                    '50%': { borderColor: '#10B981' },
                },
                swipeOut: {
                    '0%': { transform: 'translateX(0) rotate(0)', opacity: '1' },
                    '100%': { transform: 'translateX(120%) rotate(15deg)', opacity: '0' },
                },
                breathe: {
                    '0%, 100%': { transform: 'scale(1)', boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.3), 0 4px 6px -2px rgba(16, 185, 129, 0.15)' },
                    '50%': { transform: 'scale(1.02)', boxShadow: '0 20px 25px -5px rgba(16, 185, 129, 0.4), 0 10px 10px -5px rgba(16, 185, 129, 0.2)' },
                }
            }
        },
        plugins: [],
    }
}
