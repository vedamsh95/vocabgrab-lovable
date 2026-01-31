import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface MobileTopBarProps {
    title?: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
    children?: React.ReactNode;
}

export const MobileTopBar: React.FC<MobileTopBarProps> = ({
    title,
    actions,
    className,
    children
}) => {
    return (
        <div className={twMerge(clsx(
            "xl:hidden sticky top-0 z-40 w-full px-4 py-3 bg-bg-base/80 backdrop-blur-md flex items-center justify-between",
            "border-b border-border-custom", // Optional separator
            className
        ))}>
            <div className="flex items-center gap-3">
                {children} {/* For Back Button or Logo */}
                {title && (
                    <h1 className="text-lg font-bold text-text-primary tracking-tight">
                        {title}
                    </h1>
                )}
            </div>
            <div className="flex items-center gap-2">
                {actions}
            </div>
        </div>
    );
};
