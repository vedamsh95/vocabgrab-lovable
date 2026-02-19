/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: ['class', '[data-theme="dark"]'], // Respects data-theme attribute for dark mode
    theme: {
        extend: {
            colors: {
                background: "var(--color-bg-base)", // Mapping legacy
                glass: "var(--color-glass)",
                "glass-border": "var(--color-glass-border)",
                "interactive-hover": "var(--color-int-hover)",
                "interactive-active": "var(--color-int-active)",

                // Mapped from index.css variables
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
                    hover: "var(--color-accent-hover)",
                },
                error: {
                    DEFAULT: "var(--color-error)",
                    muted: "var(--color-error-muted)",
                    border: "var(--color-error-border)",
                },
                border: {
                    default: "var(--color-border-default)",
                    subtle: "var(--color-border-subtle)",
                    strong: "var(--color-border-strong)",
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                serif: ['Fraunces', 'serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            animation: {
                'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'shimmer': 'shimmer 2s linear infinite',
            },
            keyframes: {
                shimmer: {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(100%)' }
                }
            }
        },
    },
    plugins: [],
}
