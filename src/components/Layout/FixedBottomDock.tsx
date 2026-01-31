import { NavLink } from 'react-router-dom';
import { MessagesSquare, Sparkles, Book, Home, LayoutGrid } from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

export const FixedBottomDock: React.FC<{ onOpenMore?: () => void }> = ({ onOpenMore }) => {
    // Hide dock on purely immersive screens if needed (e.g. specialized game modes), 
    // but typically we keep it for navigation. 
    // For now, we show it everywhere as the anchor.

    const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {

        return (
            <NavLink
                to={to}
                className={({ isActive }) => clsx(
                    "flex flex-col items-center justify-center w-full h-full gap-1 active:scale-90 transition-transform",
                    isActive ? "text-primary" : "text-text-muted hover:text-text-primary"
                )}
            >
                {({ isActive }) => (
                    <>
                        <div className="relative">
                            <Icon
                                size={24}
                                strokeWidth={isActive ? 2.5 : 2}
                                className={clsx("transition-colors", isActive && "drop-shadow-sm")}
                            />
                            {isActive && (
                                <motion.div
                                    layoutId="dock-indicator"
                                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full"
                                />
                            )}
                        </div>
                        <span className="text-[10px] font-medium tracking-tight">
                            {label}
                        </span>
                    </>
                )}
            </NavLink>
        );
    };

    return (
        <div className="xl:hidden fixed bottom-0 left-0 right-0 z-50 bg-bg-base/90 backdrop-blur-xl border-t border-border-default pb-[env(safe-area-inset-bottom)]">
            <div className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
                <NavItem to="/dashboard" icon={Home} label="Home" />
                <NavItem to="/roleplay" icon={MessagesSquare} label="Roleplay" />
                <NavItem to="/bloom" icon={Sparkles} label="Bloom" />
                <NavItem to="/library" icon={Book} label="Library" />

                <button
                    onClick={onOpenMore}
                    className="flex flex-col items-center justify-center w-full h-full gap-1 active:scale-90 transition-transform text-text-muted hover:text-text-primary"
                >
                    <LayoutGrid size={24} strokeWidth={2} />
                    <span className="text-[10px] font-medium tracking-tight">More</span>
                </button>
            </div>
        </div>
    );
};
