import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Layers, Upload, Book, Pilcrow, GraduationCap, Activity, MessagesSquare, Sparkles, ChevronDown, Menu, Sun, Moon, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GlobalTranslationHandler } from '../Common/GlobalTranslationHandler';
import { loadDictionary } from '../../lib/dictionary';
import { FixedBottomDock } from './FixedBottomDock';
import { AppDrawerModal } from './AppDrawerModal';
import { Logo } from '../Common/Logo';
import DockProfileMenu from '../Navigation/DockProfileMenu';
import { initializeStorage } from '../../lib/storage';


function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const DockItem: React.FC<{ to: string; icon: React.ReactNode; label: string; isActive: boolean }> = ({ to, icon, label, isActive }) => {
    return (
        <Link to={to} className="relative group flex flex-col items-center justify-center gap-1 min-w-[64px]">
            <motion.div
                className={cn(
                    "p-2 rounded-2xl transition-all duration-300",
                    isActive ? "bg-primary-muted text-primary shadow-lg shadow-primary/10" : "text-text-muted hover:text-text-primary hover:bg-bg-elevated"
                )}
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
            >
                {icon}
            </motion.div>
            <span className={cn(
                "text-xs font-bold transition-colors whitespace-nowrap hidden sm:block",
                isActive ? "text-primary" : "text-text-muted group-hover:text-text-secondary"
            )}>
                {label}
            </span>
            {isActive && (
                <motion.div
                    layoutId="dock-dot"
                    className="absolute -bottom-1 w-1 h-1 rounded-full bg-primary"
                />
            )}
        </Link>
    )
};

import { supabase } from '../../lib/auth';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const location = useLocation();
    // Only apply strict full-screen layout for the main feed, not the importer
    const isBloomMode = location.pathname === '/bloom';
    const [isDockExpanded, setIsDockExpanded] = React.useState(true);
    const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
    const [isAdmin, setIsAdmin] = React.useState(false);
    const isDraggingRef = React.useRef(false);

    React.useEffect(() => {
        loadDictionary();
        supabase.auth.getUser().then(({ data }) => {
            if (data.user) {
                initializeStorage(data.user.id);
                setIsAdmin(data.user.user_metadata?.is_admin === true);
            }
        });
    }, []);

    // Theme Logic
    const [theme, setTheme] = React.useState<'dark' | 'light'>(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') as 'dark' | 'light' || 'dark';
        }
        return 'dark';
    });

    React.useEffect(() => {
        const root = window.document.documentElement;
        // Remove both to prevent sticky states if we add more themes later
        root.removeAttribute('data-theme');

        if (theme === 'light') {
            root.setAttribute('data-theme', 'light');
        } else {
            // Default dark mode (no attribute needed based on CSS, but good for clarity if we change base)
            root.removeAttribute('data-theme');
        }

        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };





    return (
        <div className={cn(
            "min-h-screen w-full max-w-full overflow-x-hidden bg-bg-base text-text-secondary font-sans selection:bg-primary/30",
            // Global Safe Area Padding (Bottom 80px + safe area to clear dock)
            "pb-[calc(80px+env(safe-area-inset-bottom))]",
            isBloomMode ? "h-screen overflow-hidden py-0" : "" // Bloom mode handles its own layout
        )}>
            {/* Global Translation Handler - Renders floating translate button on selection */}
            <GlobalTranslationHandler />

            {/* Gamification HUD - REMOVED per user request */}

            <div className={cn(
                "pb-24", // Default padding for dock
                isBloomMode && "pb-0 h-full"
            )}>
                {children}
            </div>

            {/* Desktop Floating Dock - Hidden on mobile */}
            <div className="hidden lg:block fixed bottom-6 left-1/2 -translate-x-1/2 z-[100]">
                <AnimatePresence mode="wait">
                    {isDockExpanded ? (
                        <motion.div
                            key="full-dock"
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 100, opacity: 0 }}
                            className="bg-bg-surface/90 backdrop-blur-xl border border-border-default px-4 py-3 sm:px-6 rounded-3xl flex items-center gap-2 sm:gap-4 shadow-2xl shadow-black/20 overflow-x-auto max-w-[95vw] no-scrollbar"
                        >
                            <DockItem to="/dashboard" icon={<div className="w-6 h-6 flex items-center justify-center"><Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" /></div>} label="Home" isActive={location.pathname === '/dashboard'} />
                            <DockItem to="/study" icon={<Layers className="w-6 h-6" />} label="Vocabulary" isActive={location.pathname.startsWith('/study')} />
                            <DockItem to="/reading" icon={<BookOpen className="w-6 h-6" />} label="Reading" isActive={location.pathname.startsWith('/reading')} />
                            <DockItem to="/cheat-codes" icon={<Pilcrow className="w-6 h-6" />} label="Cheat Codes" isActive={location.pathname.startsWith('/cheat-codes')} />
                            <DockItem to="/blueprints" icon={<GraduationCap className="w-6 h-6" />} label="Blueprints" isActive={location.pathname.startsWith('/blueprints')} />
                            <DockItem to="/roleplay" icon={<MessagesSquare className="w-6 h-6" />} label="Arena" isActive={location.pathname.startsWith('/roleplay')} />
                            <DockItem to="/prosody" icon={<Activity className="w-6 h-6" />} label="Prosody" isActive={location.pathname.startsWith('/prosody')} />
                            {isAdmin && (
                                <DockItem to="/admin" icon={<ShieldAlert className="w-6 h-6" />} label="Admin" isActive={location.pathname.startsWith('/admin')} />
                            )}
                            <DockItem to="/bloom" icon={<Sparkles className="w-6 h-6" />} label="BloomScroll" isActive={location.pathname.startsWith('/bloom')} />
                            <div className="w-px h-8 bg-border-default mx-2 shrink-0" />
                            <DockItem to="/library" icon={<Book className="w-6 h-6" />} label="Library" isActive={location.pathname.startsWith('/library')} />
                            <DockItem to="/import" icon={<Upload className="w-6 h-6" />} label="Import" isActive={location.pathname.startsWith('/import')} />

                            <div className="w-px h-8 bg-border-default mx-2 shrink-0" />

                            {/* Profile Menu (Includes Help & Logout) */}
                            <DockProfileMenu />

                            <button
                                onClick={() => setIsDockExpanded(false)}
                                className="flex flex-col items-center justify-center gap-1 min-w-[48px] text-text-muted hover:text-text-primary transition-colors"
                            >
                                <div className="p-2 rounded-2xl bg-bg-elevated hover:bg-bg-surface transition-all border border-border-default">
                                    <ChevronDown className="w-6 h-6" />
                                </div>
                            </button>

                            {/* Theme Toggle */}
                            <button
                                onClick={toggleTheme}
                                className="flex flex-col items-center justify-center gap-1 min-w-[48px] text-text-muted hover:text-text-primary transition-colors group"
                            >
                                <div className="p-2 rounded-2xl bg-bg-elevated hover:bg-bg-surface transition-all border border-border-default">
                                    <AnimatePresence mode="wait" initial={false}>
                                        <motion.div
                                            key={theme}
                                            initial={{ y: -10, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            exit={{ y: 10, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            {theme === 'dark' ? (
                                                <Moon className="w-5 h-5 text-indigo-400 fill-indigo-400/20" />
                                            ) : (
                                                <Sun className="w-5 h-5 text-amber-500 fill-amber-500/20" />
                                            )}
                                        </motion.div>
                                    </AnimatePresence>
                                </div>
                            </button>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="minimized-dock"
                            drag
                            dragMomentum={false}
                            onDragStart={() => { isDraggingRef.current = true; }}
                            onDragEnd={() => {
                                // Reset after a short delay to allow tap to check the flag
                                setTimeout(() => { isDraggingRef.current = false; }, 50);
                            }}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            whileHover={{ scale: 1.1 }}
                            whileDrag={{ scale: 1.2 }}
                            whileTap={{ scale: 0.95 }}
                            onTap={() => {
                                if (!isDraggingRef.current) {
                                    setIsDockExpanded(true);
                                }
                            }}
                            className="glass-panel p-3 rounded-full cursor-pointer shadow-2xl shadow-primary/20 border border-primary-border bg-bg-surface hover:bg-bg-elevated"
                        >
                            <Menu className="w-6 h-6 text-primary" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Mobile Fixed Dock - Replaces Floating Dock for Native Feel */}
            <FixedBottomDock onOpenMore={() => setIsDrawerOpen(true)} />

            {/* App Drawer Modal - Mobile only (Triggered from Top Bar or Settings now) */}
            <AppDrawerModal
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                theme={theme}
                onToggleTheme={toggleTheme}
            />
        </div >
    );
};

export default AppLayout;
