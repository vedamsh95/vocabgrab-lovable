import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Layers, Pilcrow, GraduationCap, Activity, MessagesSquare, BarChart3, X, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface AppDrawerModalProps {
    isOpen: boolean;
    onClose: () => void;
    theme: 'dark' | 'light';
    onToggleTheme: () => void;
}

interface DrawerItemProps {
    to: string;
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const DrawerItem: React.FC<DrawerItemProps> = ({ to, icon, label, isActive, onClick }) => {
    return (
        <Link
            to={to}
            onClick={onClick}
            className={cn(
                "flex flex-col items-center justify-center gap-2 p-4 rounded-2xl transition-all touch-target",
                isActive
                    ? "bg-primary-muted text-primary border border-primary/20"
                    : "bg-bg-elevated hover:bg-bg-surface text-text-muted hover:text-text-primary border border-border-default"
            )}
        >
            <div className="p-2">
                {icon}
            </div>
            <span className="text-xs font-bold whitespace-nowrap">{label}</span>
        </Link>
    );
};

export const AppDrawerModal: React.FC<AppDrawerModalProps> = ({ isOpen, onClose, theme, onToggleTheme }) => {
    const location = useLocation();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-[150] bg-bg-overlay backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 z-[160] bg-bg-surface rounded-t-3xl border-t border-border-default p-6 pb-safe max-h-[80vh] overflow-y-auto"
                    >
                        {/* Handle Bar */}
                        <div className="flex justify-center mb-4">
                            <div className="w-12 h-1 rounded-full bg-border-default" />
                        </div>

                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-text-primary">More Options</h2>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-xl bg-bg-elevated hover:bg-bg-surface text-text-muted hover:text-text-primary transition-colors touch-target"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Navigation Grid */}
                        <div className="grid grid-cols-3 gap-3 mb-6">
                            <DrawerItem
                                to="/study"
                                icon={<Layers className="w-6 h-6" />}
                                label="Vocabulary"
                                isActive={location.pathname === '/study'}
                                onClick={onClose}
                            />
                            <DrawerItem
                                to="/reading"
                                icon={<BookOpen className="w-6 h-6" />}
                                label="Reading"
                                isActive={location.pathname === '/reading'}
                                onClick={onClose}
                            />
                            <DrawerItem
                                to="/cheat-codes"
                                icon={<Pilcrow className="w-6 h-6" />}
                                label="Cheat Codes"
                                isActive={location.pathname === '/cheat-codes'}
                                onClick={onClose}
                            />
                            <DrawerItem
                                to="/blueprints"
                                icon={<GraduationCap className="w-6 h-6" />}
                                label="Blueprints"
                                isActive={location.pathname === '/blueprints'}
                                onClick={onClose}
                            />
                            <DrawerItem
                                to="/roleplay"
                                icon={<MessagesSquare className="w-6 h-6" />}
                                label="Arena"
                                isActive={location.pathname === '/roleplay'}
                                onClick={onClose}
                            />
                            <DrawerItem
                                to="/prosody"
                                icon={<Activity className="w-6 h-6" />}
                                label="Prosody"
                                isActive={location.pathname === '/prosody'}
                                onClick={onClose}
                            />
                            <DrawerItem
                                to="/analytics"
                                icon={<BarChart3 className="w-6 h-6" />}
                                label="Analytics"
                                isActive={location.pathname === '/analytics'}
                                onClick={onClose}
                            />
                        </div>

                        {/* Theme Toggle */}
                        <div className="border-t border-border-default pt-4">
                            <button
                                onClick={() => { onToggleTheme(); onClose(); }}
                                className="w-full flex items-center justify-between p-4 rounded-2xl bg-bg-elevated hover:bg-bg-surface border border-border-default transition-all touch-target"
                            >
                                <span className="text-sm font-bold text-text-primary">Theme</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-text-muted capitalize">{theme} Mode</span>
                                    <div className="p-2 rounded-xl bg-bg-surface">
                                        {theme === 'dark' ? (
                                            <Moon className="w-5 h-5 text-indigo-400" />
                                        ) : (
                                            <Sun className="w-5 h-5 text-amber-500" />
                                        )}
                                    </div>
                                </div>
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default AppDrawerModal;
