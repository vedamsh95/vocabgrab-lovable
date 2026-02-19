import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Logo } from '../Common/Logo';

interface PageHeaderProps {
    title: string;
    subtitle?: string | React.ReactNode;
    backUrl?: string;
    backLabel?: string;
    actions?: React.ReactNode;
    className?: string;
    useBackHistory?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    subtitle,
    backUrl,
    backLabel,
    actions,
    className,
    useBackHistory = false
}) => {
    const navigate = useNavigate();

    const handleBack = () => {
        if (useBackHistory) {
            navigate(-1);
        }
    };

    return (
        <header className={twMerge(clsx(
            "hidden xl:block sticky top-0 z-30 w-full", // HIDDEN on mobile/tablet, Visible on Desktop
            "bg-transparent", // User requested transparent header for entire website
            className
        ))}>
            <div className="w-full h-20 md:h-24 flex md:grid md:grid-cols-3 justify-between items-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto gap-2">

                {/* Left Section: Back Button + Title */}
                <div className="flex items-center gap-2 md:gap-3 min-w-0 order-1 flex-1 md:flex-none">
                    {/* Back Button */}
                    {(backUrl || useBackHistory) && (
                        backUrl ? (
                            <Link
                                to={backUrl}
                                className="p-1.5 -ml-1 rounded-full text-text-muted hover:text-text-primary hover:bg-white/10 transition-colors shrink-0"
                                title={backLabel || "Go Back"}
                            >
                                <ArrowLeft size={18} />
                            </Link>
                        ) : (
                            <button
                                onClick={handleBack}
                                className="p-1.5 -ml-1 rounded-full text-text-muted hover:text-text-primary hover:bg-white/10 transition-colors shrink-0"
                                title={backLabel || "Go Back"}
                            >
                                <ArrowLeft size={18} />
                            </button>
                        )
                    )}

                    {/* Title */}
                    <div className="flex flex-col min-w-0">
                        <h1 className="text-sm md:text-base font-bold text-text-primary truncate leading-tight">
                            {title}
                        </h1>
                        {subtitle && (
                            <div className="text-[10px] md:text-xs text-text-muted truncate">
                                {subtitle}
                            </div>
                        )}
                    </div>
                </div>

                {/* Center Section: Logo (Mobile: Right, Order 3) */}
                <div className="flex items-center justify-end md:justify-center order-3 md:order-none">
                    {/* Mobile Logo */}
                    <div className="md:hidden scale-110 transform origin-right">
                        <Logo iconClassName="w-6 h-6" showText={false} />
                    </div>
                    {/* Desktop Logo */}
                    <div className="hidden md:block scale-125 transform origin-center">
                        <Logo iconClassName="w-10 h-10" showText={false} />
                    </div>
                </div>

                {/* Right Section: Actions (Mobile: Center, Order 2) */}
                <div className="flex items-center justify-center md:justify-end gap-2 md:gap-3 order-2 md:order-none">
                    {actions}
                </div>
            </div>
        </header>
    );
};
