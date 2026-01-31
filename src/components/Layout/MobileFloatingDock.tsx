import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Book, Upload, Sparkles, Menu } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { VocabGrabIcon } from '../Common/VocabGrabIcon';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface MobileFloatingDockProps {
    onOpenDrawer: () => void;
}

export const MobileFloatingDock: React.FC<MobileFloatingDockProps> = ({ onOpenDrawer }) => {
    const location = useLocation();

    // Determine current active section for highlight logic
    const isActive = (path: string) => {
        if (path === '/dashboard') return location.pathname === '/dashboard';
        return location.pathname.startsWith(path);
    };

    return (
        <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-[400px]"
        >
            <div className="glass-panel rounded-full px-2 py-2 flex items-center justify-between shadow-2xl shadow-black/20 border border-white/10 relative overflow-hidden">

                {/* Background Glass Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

                {/* Main Nav Items */}
                <div className="flex items-center justify-around w-full gap-1">
                    <DockItem
                        to="/dashboard"
                        icon={<Home className="w-5 h-5" />}
                        label="Home"
                        active={isActive('/dashboard')}
                    />

                    <DockItem
                        to="/library"
                        icon={<Book className="w-5 h-5" />}
                        label="Library"
                        active={isActive('/library')}
                    />

                    {/* Central Action Button (VocabGrab) */}
                    <Link to="/bloom" className="relative group shrink-0 mx-2">
                        <motion.div
                            className={cn(
                                "w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-primary/30 border-2 transition-all",
                                isActive('/bloom')
                                    ? "bg-primary border-primary-light scale-110"
                                    : "bg-bg-elevated border-border-default hover:border-primary/50"
                            )}
                            whileTap={{ scale: 0.9 }}
                            whileHover={{ scale: 1.05 }}
                        >
                            {isActive('/bloom') ? (
                                <Sparkles className="w-7 h-7 text-white fill-white/20 animate-pulse" />
                            ) : (
                                <VocabGrabIcon size={28} className="opacity-90" />
                            )}
                        </motion.div>
                    </Link>

                    <DockItem
                        to="/import?mode=ai"
                        icon={<Upload className="w-5 h-5" />}
                        label="Import"
                        active={isActive('/import')}
                    />

                    <button
                        onClick={onOpenDrawer}
                        className={cn(
                            "flex flex-col items-center justify-center p-3 rounded-full transition-all relative group",
                            "text-text-muted hover:text-text-primary hover:bg-white/5"
                        )}
                    >
                        <Menu className="w-5 h-5" />
                        {/* Manual "More" label is hidden to keep it minimal, relying on icon */}
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

const DockItem = ({ to, icon, active }: { to: string, icon: React.ReactNode, label?: string, active: boolean }) => (
    <Link
        to={to}
        className={cn(
            "flex flex-col items-center justify-center p-3 rounded-full transition-all relative group flex-1",
            active ? "text-primary bg-primary/10" : "text-text-muted hover:text-text-primary hover:bg-white/5"
        )}
    >
        {icon}
        {active && (
            <motion.div
                layoutId="floating-dock-dot"
                className="absolute bottom-1 w-1 h-1 bg-primary rounded-full"
            />
        )}
    </Link>
);

export default MobileFloatingDock;
