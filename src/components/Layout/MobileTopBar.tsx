import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface MobileTopBarProps {
    title?: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
    children?: React.ReactNode;
}

import { Logo } from '../Common/Logo';

export const MobileTopBar: React.FC<MobileTopBarProps> = ({
    title,
    actions,
    className,
    children
}) => {
    return (
        <div className={twMerge(clsx(
            "xl:hidden sticky top-0 z-40 w-full bg-bg-base/95 backdrop-blur-md flex items-center justify-between shadow-sm",
            "pt-[max(20px,env(safe-area-inset-top))] pb-3 px-4", // Safe area padding (min 20px) + standard padding
            "min-h-[calc(3rem+max(20px,env(safe-area-inset-top)))]", // Ensure min height covers status bar
            "border-b border-border-custom",
            className
        ))}>
            <div className="flex items-center gap-3">
                {children} {/* Back Button or other left-aligned items */}

                {/* Logo & Title Combo */}
                <div className="flex items-center gap-2">
                    <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
                    {title && (
                        <h1 className="text-lg font-bold text-text-primary tracking-tight">
                            {title}
                        </h1>
                    )}
                </div>
            </div>
            <div className="flex items-center gap-2">
                {actions}
            </div>
        </div>
    );
};
