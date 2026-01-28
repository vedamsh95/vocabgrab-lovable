import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Book, Upload, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { VocabGrabIcon } from '../Common/VocabGrabIcon';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface MobileNavItemProps {
    to: string;
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
}

const MobileNavItem: React.FC<MobileNavItemProps> = ({ to, icon, label, isActive }) => {
    return (
        <Link to={to} className="relative group flex flex-col items-center justify-center gap-1 flex-1 touch-target">
            <motion.div
                className={cn(
                    "p-2 rounded-2xl transition-all duration-300",
                    isActive ? "bg-primary-muted text-primary shadow-lg shadow-primary/10" : "text-text-muted"
                )}
                whileTap={{ scale: 0.95 }}
            >
                {icon}
            </motion.div>
            <span className={cn(
                "text-[10px] font-bold transition-colors whitespace-nowrap",
                isActive ? "text-primary" : "text-text-muted"
            )}>
                {label}
            </span>
            {isActive && (
                <motion.div
                    layoutId="mobile-nav-dot"
                    className="absolute -bottom-1 w-1 h-1 rounded-full bg-primary"
                />
            )}
        </Link>
    );
};

interface MobileBottomNavProps {
    onOpenDrawer: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenDrawer }) => {
    const location = useLocation();

    return (
        <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] bg-bg-surface/90 backdrop-blur-xl border-t border-border-default px-2 py-2 pb-safe flex items-center justify-around shadow-2xl shadow-black/20"
        >
            <MobileNavItem
                to="/dashboard"
                icon={<Home className="w-6 h-6" />}
                label="Home"
                isActive={location.pathname === '/dashboard'}
            />
            <MobileNavItem
                to="/library"
                icon={<Book className="w-6 h-6" />}
                label="Library"
                isActive={location.pathname.startsWith('/library')}
            />
            <MobileNavItem
                to="/import?mode=ai"
                icon={<Upload className="w-6 h-6" />}
                label="Import"
                isActive={location.pathname.startsWith('/import')}
            />
            <MobileNavItem
                to="/bloom"
                icon={<Sparkles className="w-6 h-6" />}
                label="Bloom"
                isActive={location.pathname.startsWith('/bloom')}
            />

            {/* App Drawer Button - Emerald Primary */}
            <button
                onClick={onOpenDrawer}
                className="relative group flex flex-col items-center justify-center gap-1 flex-1 touch-target"
            >
                <motion.div
                    className="p-1 rounded-2xl bg-transparent active:scale-95 transition-transform"
                    whileTap={{ scale: 0.95 }}
                >
                    <VocabGrabIcon size={32} className="shadow-lg shadow-black/20" />
                </motion.div>
                <span className="text-[10px] font-bold text-primary whitespace-nowrap">
                    More
                </span>
            </button>
        </motion.div>
    );
};

export default MobileBottomNav;
