import React from 'react';
import { twMerge } from 'tailwind-merge';
import { BRAND_COLORS } from '../../lib/brandColors';

interface VocabGrabLogoProps {
    className?: string;
    size?: 'small' | 'medium' | 'large';
    type?: 'full' | 'icon'; // Added type prop
}

export const VocabGrabLogo: React.FC<VocabGrabLogoProps> = ({ className, size = 'medium', type = 'full' }) => {
    // Size mapping
    const dimensions = {
        small: { width: 140, height: 40 },
        medium: { width: 220, height: 60 },
        large: { width: 320, height: 90 }
    };

    // Adjust dimensions if icon only
    const activeDimensions = type === 'icon'
        ? { width: dimensions[size].height, height: dimensions[size].height } // Square if icon
        : dimensions[size];

    const { width, height } = activeDimensions;

    // Colors
    const darkColor = BRAND_COLORS.bgBase;
    const accentColor = BRAND_COLORS.primary;
    const subCharColor = BRAND_COLORS.offWhite;

    // Character mapping for "Vocab" and "Grab"
    // "Vocab" chars: V, o, c, a, b -> В, Ô, K, అ, B
    // "Grab" chars: G, r, a, b -> Γ, Р, ア, 比
    const vocabData = [
        { char: 'V', sub: 'В', x: 0 },
        { char: 'o', sub: 'Ô', x: 0.8 },
        { char: 'c', sub: 'K', x: 1.6 },
        { char: 'a', sub: 'అ', x: 2.3 },
        { char: 'b', sub: 'B', x: 3.1 }
    ];

    const grabData = [
        { char: 'G', sub: 'Γ', x: -0.1 },
        { char: 'r', sub: 'Р', x: 0.7 },
        { char: 'a', sub: 'ア', x: 1.15 }, // Even closer adjustment
        { char: 'b', sub: '比', x: 1.8 }   // Follows shift
    ];

    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 260 70"
            className={twMerge("select-none", className)}
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <style>
                    {`
                        .logo-text { font-family: 'Quantico', sans-serif; font-weight: 700; }
                        .sub-char { 
                            font-family: 'Quantico', sans-serif; 
                            font-weight: 400; 
                            opacity: 0.8;
                            fill: ${subCharColor};
                            transition: fill 0.3s ease;
                        }
                        :global([data-theme="light"]) .sub-char {
                            fill: ${darkColor};
                        }
                        /* Fallback for when :global isn't supported in this context (inline SVG) */
                        [data-theme="light"] .sub-char {
                            fill: ${darkColor};
                        }
                    `}
                </style>
            </defs>

            {/* "Vocab" Group */}
            {type === 'full' && (
                <g transform="translate(5, 45)">
                    {vocabData.map((item, i) => (
                        <g key={`v-${i}`} transform={`translate(${item.x * 32}, 0)`}>
                            {/* Main Letter */}
                            <text
                                className="logo-text"
                                fill={darkColor}
                                stroke={accentColor}
                                strokeWidth="1.5"
                                fontSize="42"
                            >
                                {item.char}
                            </text>
                            {/* Sub Character */}
                            <text
                                className="sub-char"
                                fontSize="10"
                                x="10"
                                y="18"
                                textAnchor="middle"
                            >
                                {item.sub}
                            </text>
                        </g>
                    ))}
                </g>
            )}

            {/* Icon Only Mode (Simple V) */}
            {type === 'icon' && (
                <g transform="translate(10, 45)">
                    <text
                        className="logo-text"
                        fill={darkColor}
                        stroke={accentColor}
                        strokeWidth="1.5"
                        fontSize="42"
                    >
                        V
                    </text>
                </g>
            )}

            {/* "Grab" Group */}
            <g transform="translate(135, 45)">
                {grabData.map((item, i) => (
                    <g key={`g-${i}`} transform={`translate(${item.x * 32}, 0)`}>
                        {/* Main Letter */}
                        <text
                            className="logo-text"
                            fill={accentColor}
                            stroke={darkColor}
                            strokeWidth="1.5"
                            fontSize="42"
                        >
                            {item.char}
                        </text>
                        {/* Sub Character */}
                        <text
                            className="sub-char"
                            fontSize="10"
                            x="10"
                            y="18"
                            textAnchor="middle"
                        >
                            {item.sub}
                        </text>
                    </g>
                ))}
            </g>
        </svg>
    );
};
