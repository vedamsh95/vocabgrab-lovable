import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, X, BookOpen, Activity, Brain, Zap, FileText, Database, Table, Layers, GraduationCap, MessagesSquare, ShieldAlert } from 'lucide-react';
import { supabase } from '../../lib/auth';

const AppDrawer: React.FC<{ customTrigger?: React.ReactNode }> = ({ customTrigger }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false); // Add state
    const navigate = useNavigate();

    // Check Admin Status
    React.useEffect(() => {
        checkAdmin();
    }, [isOpen]); // Check when drawer opens

    const checkAdmin = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
        if (data?.is_admin) setIsAdmin(true);
    };

    const features = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, path: '/dashboard', color: 'text-info', bg: 'bg-info/10', border: 'border-info/20' },
        { id: 'vocab', label: 'Vocab Table', icon: Table, path: '/vocab', color: 'text-accent', bg: 'bg-accent/10', border: 'border-accent/20' },
        { id: 'flashcards', label: 'Flash Cards', icon: Layers, path: '/flashcards', color: 'text-reading', bg: 'bg-reading/10', border: 'border-reading/20' },
        { id: 'library', label: 'Library', icon: BookOpen, path: '/library', color: 'text-prosody', bg: 'bg-prosody/10', border: 'border-prosody/20' },
        { id: 'blueprints', label: 'Blueprints', icon: GraduationCap, path: '/blueprints', color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' },
        { id: 'practice', label: 'Practice Arena', icon: Zap, path: '/practice', color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20' },
        { id: 'roleplay', label: 'Roleplay Arena', icon: MessagesSquare, path: '/roleplay', color: 'text-roleplay', bg: 'bg-roleplay/10', border: 'border-roleplay/20' },
        { id: 'prosody', label: 'Prosody Lab', icon: Activity, path: '/prosody', color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' },
        { id: 'grammar', label: 'Cheat Codes', icon: Brain, path: '/cheat-codes', color: 'text-error', bg: 'bg-error/10', border: 'border-error/20' },
        { id: 'reader', label: 'Reading Lounge', icon: FileText, path: '/reader', color: 'text-blueprint', bg: 'bg-blueprint/10', border: 'border-blueprint/20' },
        { id: 'import', label: 'Import Studio', icon: Database, path: '/import?mode=ai', color: 'text-secondary', bg: 'bg-secondary/10', border: 'border-secondary/20' },
    ];

    if (isAdmin) {
        features.push({ id: 'admin', label: 'Admin Panel', icon: ShieldAlert, path: '/admin', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' });
    }

    const handleNavigate = (path: string) => {
        setIsOpen(false);
        navigate(path);
    };

    return (
        <>
            {customTrigger ? (
                <div onClick={() => setIsOpen(true)}>
                    {customTrigger}
                </div>
            ) : (
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-full p-4 rounded-xl bg-bg-elevated hover:bg-white/10 border border-border-default hover:border-primary/30 transition-all flex items-center justify-between group"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary-muted text-primary">
                            <LayoutGrid size={20} />
                        </div>
                        <span className="text-sm font-bold text-text-secondary group-hover:text-text-primary uppercase tracking-wider">All Apps</span>
                    </div>
                    <div className="text-text-muted group-hover:text-primary transition-colors">
                        <LayoutGrid size={16} />
                    </div>
                </button>
            )}

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6 bg-bg-overlay backdrop-blur-xl"
                        onClick={() => setIsOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-bg-surface border-t sm:border border-border-default rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 max-w-5xl w-full shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto"
                            onClick={e => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setIsOpen(false)}
                                className="absolute top-4 right-4 sm:top-6 sm:right-6 p-3 rounded-full bg-bg-elevated hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
                            >
                                <X size={24} />
                            </button>

                            <h2 className="text-2xl font-bold text-text-primary mb-8 flex items-center gap-3">
                                <LayoutGrid className="text-primary" />
                                App Drawer
                            </h2>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {features.map(feat => (
                                    <button
                                        key={feat.id}
                                        onClick={() => handleNavigate(feat.path)}
                                        className={`p-4 rounded-xl border ${feat.border} ${feat.bg} hover:bg-opacity-20 transition-all flex flex-col items-center gap-3 group text-center h-40 justify-center relative overflow-hidden`}
                                    >
                                        <div className={`p-4 rounded-2xl bg-bg-base/50 ${feat.color} group-hover:scale-110 transition-transform mb-2`}>
                                            <feat.icon size={32} />
                                        </div>
                                        <span className="text-sm font-bold text-text-secondary group-hover:text-text-primary">{feat.label}</span>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default AppDrawer;
