import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, X, BookOpen, Activity, Brain, Zap, FileText, Database, Table, Layers, GraduationCap, MessagesSquare } from 'lucide-react';

const AppDrawer: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    const features = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, path: '/dashboard', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
        { id: 'vocab', label: 'Vocab Table', icon: Table, path: '/vocab', color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20' },
        { id: 'flashcards', label: 'Flash Cards', icon: Layers, path: '/flashcards', color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/20' },
        { id: 'library', label: 'Library', icon: BookOpen, path: '/library', color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
        { id: 'blueprints', label: 'Blueprints', icon: GraduationCap, path: '/blueprints', color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/20' },
        { id: 'practice', label: 'Practice Arena', icon: Zap, path: '/practice', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
        { id: 'roleplay', label: 'Roleplay Arena', icon: MessagesSquare, path: '/roleplay', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
        { id: 'prosody', label: 'Prosody Lab', icon: Activity, path: '/prosody', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
        { id: 'grammar', label: 'Cheat Codes', icon: Brain, path: '/cheat-codes', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
        { id: 'reader', label: 'Reading Lounge', icon: FileText, path: '/reader', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
        { id: 'import', label: 'Import Studio', icon: Database, path: '/import?mode=ai', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
    ];

    const handleNavigate = (path: string) => {
        setIsOpen(false);
        navigate(path);
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="w-full p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-500/30 transition-all flex items-center justify-between group"
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                        <LayoutGrid size={20} />
                    </div>
                    <span className="text-sm font-bold text-slate-300 group-hover:text-white uppercase tracking-wider">All Apps</span>
                </div>
                <div className="text-slate-500 group-hover:text-emerald-400 transition-colors">
                    <LayoutGrid size={16} />
                </div>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6 bg-black/60 backdrop-blur-xl"
                        onClick={() => setIsOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-[#0a0c14] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 max-w-5xl w-full shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto"
                            onClick={e => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setIsOpen(false)}
                                className="absolute top-4 right-4 sm:top-6 sm:right-6 p-3 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                            >
                                <X size={24} />
                            </button>

                            <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                                <LayoutGrid className="text-emerald-500" />
                                App Drawer
                            </h2>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {features.map(feat => (
                                    <button
                                        key={feat.id}
                                        onClick={() => handleNavigate(feat.path)}
                                        className={`p-4 rounded-xl border ${feat.border} ${feat.bg} hover:bg-opacity-20 transition-all flex flex-col items-center gap-3 group text-center h-40 justify-center relative overflow-hidden`}
                                    >
                                        <div className={`p-4 rounded-2xl bg-black/20 ${feat.color} group-hover:scale-110 transition-transform mb-2`}>
                                            <feat.icon size={32} />
                                        </div>
                                        <span className="text-sm font-bold text-slate-200 group-hover:text-white">{feat.label}</span>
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
