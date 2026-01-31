import React, { useState } from 'react';

import { Brain, Zap, ChevronRight, X, Wrench, Book } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface GrammarHack {
    ruleName: string;
    explanation: string;
    nativeShortcut: string;
}

interface GrammarToolboxProps {
    hacks: GrammarHack[];
}

export const GrammarToolbox: React.FC<GrammarToolboxProps> = ({ hacks }) => {
    const [selectedHack, setSelectedHack] = useState<GrammarHack | null>(null);

    // If no hacks, show empty state
    if (!hacks || hacks.length === 0) {
        return (
            <div className="p-8 border border-dashed border-border-default rounded-xl text-center text-text-muted bg-bg-surface/50">
                <Wrench className="mx-auto mb-2 opacity-50" size={24} />
                <p>No specific grammar tools available for this blueprint.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-border-default pb-4">
                <Brain className="text-pink-400" size={24} />
                <h3 className="text-lg font-bold text-text-primary">Native Toolbox</h3>
            </div>

            {/* Tool Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {hacks.map((hack, i) => (
                    <button
                        key={i}
                        onClick={() => setSelectedHack(hack)}
                        className="flex items-center justify-between p-4 rounded-xl bg-bg-elevated border border-border-subtle hover:border-pink-500/30 hover:bg-bg-elevated-hover transition-all text-left group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-pink-500/10 flex items-center justify-center text-pink-400 group-hover:scale-110 transition-transform">
                                <Zap size={18} />
                            </div>
                            <div>
                                <h4 className="font-bold text-text-primary text-sm group-hover:text-pink-400 transition-colors line-clamp-1">{hack.ruleName}</h4>
                                <p className="text-[10px] text-text-muted uppercase tracking-wider">Tap to equip</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                ))}
            </div>

            {/* Detail Sheet/Modal */}
            <AnimatePresence>
                {selectedHack && (
                    <motion.div
                        initial={{ opacity: 0, y: 100 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 100 }}
                        className="fixed inset-0 z-[60] flex flex-col justify-end pointer-events-none"
                    >
                        {/* Backdrop */}
                        <div
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
                            onClick={() => setSelectedHack(null)}
                        />

                        {/* Sheet */}
                        <motion.div
                            className="bg-bg-base border-t border-border-default rounded-t-3xl p-6 md:p-8 max-w-2xl mx-auto w-full max-h-[85vh] overflow-y-auto relative pointer-events-auto shadow-2xl"
                        >
                            <div className="w-12 h-1.5 bg-border-default rounded-full mx-auto mb-6" />

                            <div className="flex justify-between items-start mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 rounded-xl bg-pink-500/10 text-pink-400">
                                        <Wrench size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-text-primary">{selectedHack.ruleName}</h3>
                                        <p className="text-xs font-bold text-pink-400 uppercase tracking-widest">Grammar Hack</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedHack(null)}
                                    className="p-2 bg-bg-elevated rounded-full text-text-muted hover:text-text-primary transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-bg-elevated rounded-xl p-5 border border-border-default">
                                    <h5 className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-widest mb-3">
                                        <Book size={14} /> The Logic
                                    </h5>
                                    <SmartList text={selectedHack.explanation} color="pink" />
                                </div>

                                <div className="bg-gradient-to-br from-pink-500/10 to-purple-600/10 rounded-xl p-6 border border-pink-500/20 relative overflow-hidden">
                                    <div className="relative z-10">
                                        <h5 className="flex items-center gap-2 text-xs font-bold text-pink-400 uppercase tracking-widest mb-2">
                                            <Zap size={14} /> Native Shortcut
                                        </h5>
                                        <SmartList text={selectedHack.nativeShortcut} color="emerald" className="text-lg font-medium text-text-primary" />
                                    </div>
                                    <Zap className="absolute -bottom-4 -right-4 text-pink-500/5 rotate-12" size={120} />
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedHack(null)}
                                className="w-full mt-8 py-4 bg-text-primary text-bg-base font-bold rounded-xl hover:opacity-90 transition-opacity"
                            >
                                Got it
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// Reusing SmartList from BlueprintView (will need to be exported or duplicated)
// Ideally, move SmartList to Common/SmartList.tsx
// For now, I will assume I need to duplicate or extract it.
// I'll extract it to a shared component first.

import { SmartList } from '../Common/SmartList';
