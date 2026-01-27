import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, HelpCircle } from 'lucide-react';
import { supabase } from '../../lib/auth';

const DockProfileMenu: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
    const navigate = useNavigate();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    const updatePosition = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            // Position above the button, centered horizontally relative to button
            // But we actually want it slightly to the right or left? 
            // In the dock, let's center it above the icon.
            setMenuPosition({
                top: rect.top - 40, // Increased padding above button (40px) to clear dock completely
                left: rect.left + rect.width / 2
            });
        }
    };

    useEffect(() => {
        if (isOpen) {
            updatePosition();
            window.addEventListener('resize', updatePosition);
            window.addEventListener('scroll', updatePosition);
            return () => {
                window.removeEventListener('resize', updatePosition);
                window.removeEventListener('scroll', updatePosition);
            };
        }
    }, [isOpen]);

    const menuItems = [
        {
            icon: <User size={18} />,
            label: 'Profile',
            onClick: () => {
                setIsOpen(false);
                navigate('/profile');
            }
        },
        {
            icon: <HelpCircle size={18} />,
            label: 'Help',
            onClick: () => {
                setIsOpen(false);
                navigate('/guide');
            }
        },
        {
            icon: <LogOut size={18} className="text-red-400" />,
            label: 'Log Out',
            onClick: handleLogout,
            className: 'text-red-400 hover:bg-red-500/10'
        }
    ];

    return (
        <>
            <button
                ref={buttonRef}
                onClick={() => setIsOpen(!isOpen)}
                className="flex flex-col items-center justify-center gap-1 min-w-[48px] text-text-muted hover:text-text-primary transition-colors group"
            >
                <div className={`p-2 rounded-2xl transition-all border border-border-default ${isOpen ? 'bg-primary text-white border-primary' : 'bg-bg-elevated hover:bg-bg-surface'}`}>
                    <User className="w-6 h-6" />
                </div>
            </button>

            {createPortal(
                <AnimatePresence>
                    {isOpen && (
                        <>
                            {/* Backdrop to close */}
                            <div
                                className="fixed inset-0 z-[140]" // High Z-Index
                                onClick={() => setIsOpen(false)}
                            />

                            {/* Menu */}
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                transition={{ duration: 0.15, ease: "easeOut" }}
                                style={{
                                    position: 'fixed',
                                    top: menuPosition.top,
                                    left: menuPosition.left,
                                    x: "-50%", // Center horizontal
                                    y: "-100%", // Move up by its own height
                                }}
                                className="w-48 bg-bg-surface border border-border-default rounded-2xl shadow-xl overflow-hidden z-[150] p-1.5"
                            >
                                <div className="flex flex-col gap-0.5">
                                    {menuItems.map((item, index) => (
                                        <button
                                            key={index}
                                            onClick={item.onClick}
                                            className={`flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-colors hover:bg-bg-elevated text-text-secondary hover:text-text-primary text-left ${item.className || ''}`}
                                        >
                                            {item.icon}
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </>
    );
};

export default DockProfileMenu;
