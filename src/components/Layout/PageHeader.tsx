import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Logo from '../Common/Logo';

interface PageHeaderProps {
    title: string;
    subtitle?: string | React.ReactNode;
    backUrl?: string; // If provided, shows a simple back button to this URL
    backLabel?: string;
    actions?: React.ReactNode;
    className?: string;
    useBackHistory?: boolean; // If true, back button pops history instead of Link
    showLogo?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    subtitle,
    backUrl,
    backLabel,
    actions,
    className,
    useBackHistory = false,
    showLogo = false
}) => {
    const navigate = useNavigate();

    const handleBack = () => {
        if (useBackHistory) {
            navigate(-1);
        }
    };

    return (
        <header className={twMerge(clsx(
            "sticky top-0 z-30 w-full",
            "bg-bg-surface/80 backdrop-blur-md border-b border-border-subtle",
            className
        ))}>
            <div className="w-full h-16 md:h-20 flex items-center justify-between px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                {/* Left Section: Back / Logo / Title */}
                <div className="flex items-center gap-4 md:gap-6 min-w-0">

                    {/* Back Button Logic */}
                    {(backUrl || useBackHistory) && (
                        backUrl ? (
                            <Link
                                to={backUrl}
                                className="p-2 -ml-2 rounded-full text-text-muted hover:text-text-primary hover:bg-white/10 transition-colors"
                                title={backLabel || "Go Back"}
                            >
                                <ArrowLeft size={20} />
                            </Link>
                        ) : (
                            <button
                                onClick={handleBack}
                                className="p-2 -ml-2 rounded-full text-text-muted hover:text-text-primary hover:bg-white/10 transition-colors"
                                title={backLabel || "Go Back"}
                            >
                                <ArrowLeft size={20} />
                            </button>
                        )
                    )}

                    {showLogo && <Logo size="small" showText={false} />}

                    {/* Title Content */}
                    <div className="flex flex-col min-w-0">
                        <h1 className="text-lg md:text-xl font-bold text-text-primary truncate leading-tight">
                            {title}
                        </h1>
                        {subtitle && (
                            <div className="text-xs md:text-sm text-text-muted truncate mt-0.5">
                                {subtitle}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Section: Actions */}
                {actions && (
                    <div className="flex items-center gap-2 md:gap-3 shrink-0 ml-4">
                        {actions}
                    </div>
                )}
            </div>
        </header>
    );
};
