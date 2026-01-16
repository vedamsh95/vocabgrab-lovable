import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface PageLayoutProps {
    children: React.ReactNode;
    variant?: 'centered' | 'narrow' | 'full';
    className?: string;
    noPadding?: boolean;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
    children,
    variant = 'centered',
    className,
    noPadding = false,
}) => {
    // Determine max-width based on variant
    const widthClass = {
        centered: 'max-w-7xl',
        narrow: 'max-w-4xl',
        full: 'w-full'
    }[variant];

    return (
        <div className={twMerge(clsx(
            "w-full mx-auto min-h-full",
            // Variant specific widths
            widthClass,
            // Horizontal padding (responsive)
            !noPadding && variant !== 'full' && "px-4 sm:px-6 lg:px-8",
            // Top padding for spacing below header (prevents content sticking to header)
            // !noPadding && !noTopPadding && "pt-4 md:pt-6", // Removed to fix header gap
            // Bottom padding for bottom nav bar (clear 30px spacing requested)
            !noPadding && "pb-32 lg:pb-12",
            // For full width, we might still want some padding depending on content
            !noPadding && variant === 'full' && "px-0",
            // Additional custom classes
            className
        ))}>
            {children}
        </div>
    );
};
