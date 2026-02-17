import React from 'react';
import { twMerge } from 'tailwind-merge';
import { BRAND_COLORS } from '../../lib/brandColors';

interface VocabGrabIconProps {
    className?: string;
    size?: number; // Pixel size, default 64
}

export const VocabGrabIcon: React.FC<VocabGrabIconProps> = ({ className, size = 64 }) => {
    // Colors
    const darkColor = BRAND_COLORS.bgBase;
    const accentColor = BRAND_COLORS.primary;
    const subCharColor = BRAND_COLORS.offWhite;

    // Scaling factor based on default size of 64px
    // We design on a 64x64 viewBox

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            className={twMerge("select-none shadow-xl rounded-[14px]", className)} // Rounded-2xl equivalent for squircle-ish look via CSS radius if bg is applied outside, but we'll draw it inside.
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <style>
                    {`
                        .icon-text { font-family: 'Quantico', sans-serif; font-weight: 700; }
                        .icon-sub { font-family: 'Quantico', sans-serif; font-weight: 400; opacity: 0.8; }
                    `}
                </style>
                {/* Apple-style Squircle Clip Path (approximate) */}
                <clipPath id="squircle">
                    <rect x="0" y="0" width="64" height="64" rx="14" ry="14" />
                </clipPath>
            </defs>

            {/* Background Container */}
            <rect
                x="0"
                y="0"
                width="64"
                height="64"
                rx="14"
                fill={darkColor}
                className="shadow-2xl"
            />

            {/* Content Group - Centered */}
            <g transform="translate(10, 8)">
                {/* V Group */}
                <g transform="translate(0, 0)">
                    <text
                        className="icon-text"
                        fill={darkColor}
                        stroke={accentColor}
                        strokeWidth="1.2"
                        fontSize="32"
                        x="11"
                        y="32"
                        textAnchor="middle"
                    >
                        V
                    </text>
                    <text
                        className="icon-sub"
                        fill={subCharColor}
                        fontSize="8"
                        x="11"
                        y="44"
                        textAnchor="middle"
                    >
                        В
                    </text>
                </g>

                {/* G Group */}
                <g transform="translate(22, 0)">
                    <text
                        className="icon-text"
                        fill={accentColor}
                        stroke={darkColor}
                        strokeWidth="1.2"
                        fontSize="32"
                        x="11"
                        y="32"
                        textAnchor="middle"
                    >
                        G
                    </text>
                    <text
                        className="icon-sub"
                        fill={subCharColor}
                        fontSize="8"
                        x="11"
                        y="44"
                        textAnchor="middle"
                    >
                        Γ
                    </text>
                </g>
            </g>
        </svg>
    );
};
