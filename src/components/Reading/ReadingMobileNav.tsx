import React from 'react';
import { BookOpen, Info, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

interface ReadingMobileNavProps {
    activeTab: 'reader' | 'reference' | 'lab';
    setActiveTab: (tab: 'reader' | 'reference' | 'lab') => void;
    hasSelection: boolean;
}

export const ReadingMobileNav: React.FC<ReadingMobileNavProps> = ({
    activeTab,
    setActiveTab,
    hasSelection
}) => {
    return (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-bg-surface/90 backdrop-blur-xl border-t border-border-default pb-safe">
            <div className="flex justify-around items-center p-2">
                <NavButton
                    icon={<BookOpen size={20} />}
                    label="Reader"
                    isActive={activeTab === 'reader'}
                    onClick={() => setActiveTab('reader')}
                />

                <NavButton
                    icon={<Info size={20} />}
                    label="Reference"
                    isActive={activeTab === 'reference'}
                    onClick={() => setActiveTab('reference')}
                    badge={hasSelection}
                />

                <NavButton
                    icon={<Zap size={20} />}
                    label="Lab"
                    isActive={activeTab === 'lab'}
                    onClick={() => setActiveTab('lab')}
                    badge={hasSelection}
                />
            </div>
        </div>
    );
};

const NavButton = ({
    icon,
    label,
    isActive,
    onClick,
    badge
}: {
    icon: React.ReactNode,
    label: string,
    isActive: boolean,
    onClick: () => void,
    badge?: boolean
}) => (
    <button
        onClick={onClick}
        className={clsx(
            "flex flex-col items-center gap-1 p-2 rounded-xl transition-all relative w-20",
            isActive ? "text-primary bg-primary/10" : "text-text-muted hover:text-text-primary"
        )}
    >
        <div className="relative">
            {icon}
            {badge && !isActive && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-bg-surface animate-pulse" />
            )}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
        {isActive && (
            <motion.div
                layoutId="nav-pill"
                className="absolute inset-0 border border-primary/20 rounded-xl"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
        )}
    </button>
);
