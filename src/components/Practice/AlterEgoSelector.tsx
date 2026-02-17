// AlterEgoSelector - Pre-session persona picker for Social Simulator
// User selects their Alter-Ego before starting the roleplay

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { ChevronRight, Plus, User, Sparkles, X, Check } from 'lucide-react';
import {
    PRESET_PERSONAS,
    getLocalPersonaForLanguage,
    createCustomPersona,
} from '../../types/behavioral_forensics';
import type { AlterEgo, CustomPersonaInput, SocialSimDifficulty } from '../../types/behavioral_forensics';

interface Props {
    targetLanguage: string;
    onSelect: (persona: AlterEgo, difficulty: SocialSimDifficulty) => void;
    onCancel?: () => void;
}

const AlterEgoSelector: React.FC<Props> = ({ targetLanguage, onSelect, onCancel }) => {
    const [difficulty, setDifficulty] = useState<SocialSimDifficulty>('Intermediate');
    const [showCustomForm, setShowCustomForm] = useState(false);
    const [customInput, setCustomInput] = useState<CustomPersonaInput>({
        name: '',
        description: '',
        icon: '🎭',
        politeness_level: 5,
        directness: 5,
        uses_native_hacks: false,
        custom_instructions: '',
        example_phrases: []
    });

    // Get personas with language-specific Local variant
    const diplomat = PRESET_PERSONAS.find(p => p.id === 'diplomat')! as AlterEgo;
    const crusader = PRESET_PERSONAS.find(p => p.id === 'crusader')! as AlterEgo;
    const local = getLocalPersonaForLanguage(targetLanguage);

    const personas = [diplomat, crusader, local];

    const handleSelectPersona = (persona: AlterEgo) => {
        onSelect(persona, difficulty);
    };

    const handleCreateCustom = () => {
        if (!customInput.name || !customInput.description) return;
        const custom = createCustomPersona(customInput);
        onSelect(custom, difficulty);
    };

    const emojiOptions = ['🎭', '🦊', '🐺', '🎩', '👤', '🌟', '⚡', '🔥', '💎', '🎯'];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/90 backdrop-blur-md">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-3xl glass-panel rounded-3xl border border-white/10 overflow-hidden"
            >
                {/* Header */}
                <div className="p-6 border-b border-white/5 bg-gradient-to-r from-purple-500/10 to-emerald-500/10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
                                <User size={24} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">Choose Your Alter-Ego</h2>
                                <p className="text-sm text-slate-400">Select the persona you'll embody in this simulation</p>
                            </div>
                        </div>
                        {onCancel && (
                            <button
                                onClick={onCancel}
                                className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Difficulty Selector */}
                <div className="px-6 pt-6 pb-2">
                    <div className="flex items-center justify-center bg-white/5 p-1 rounded-xl">
                        {(['Beginner', 'Intermediate', 'Advanced'] as SocialSimDifficulty[]).map((level) => (
                            <button
                                key={level}
                                onClick={() => setDifficulty(level)}
                                className={clsx(
                                    "flex-1 py-2 rounded-lg text-sm font-bold transition-all",
                                    difficulty === level
                                        ? "bg-purple-500 text-white shadow-lg"
                                        : "text-slate-400 hover:text-white hover:bg-white/5"
                                )}
                            >
                                {level}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Persona Cards */}
                <div className="p-6">
                    <AnimatePresence mode="wait">
                        {!showCustomForm ? (
                            <motion.div
                                key="personas"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="grid grid-cols-1 md:grid-cols-3 gap-4"
                            >
                                {personas.filter((p): p is AlterEgo => !!p).map((persona, index) => (
                                    <motion.button
                                        key={persona.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        onClick={() => handleSelectPersona(persona)}
                                        className={clsx(
                                            "group relative p-5 rounded-2xl border text-left transition-all duration-300 hover:scale-[1.02]",
                                            persona.id === 'diplomat' && "bg-blue-500/10 border-blue-500/30 hover:border-blue-400/60 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]",
                                            persona.id === 'crusader' && "bg-red-500/10 border-red-500/30 hover:border-red-400/60 hover:shadow-[0_0_30px_rgba(239,68,68,0.15)]",
                                            persona.id === 'local' && "bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-400/60 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]"
                                        )}
                                    >
                                        {/* Icon */}
                                        <div className="text-4xl mb-3">{persona.icon}</div>

                                        {/* Name & Description */}
                                        <h3 className="font-bold text-white text-lg mb-1">{persona.name}</h3>
                                        <p className="text-xs text-slate-400 leading-relaxed mb-4">{persona.description}</p>

                                        {/* Stats */}
                                        <div className="space-y-2 mb-4">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] uppercase tracking-wider text-slate-500 w-20">Politeness</span>
                                                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-blue-400 rounded-full transition-all"
                                                        style={{ width: `${persona.behavior_profile.politeness_level * 10}%` }}
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] uppercase tracking-wider text-slate-500 w-20">Directness</span>
                                                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-red-400 rounded-full transition-all"
                                                        style={{ width: `${persona.behavior_profile.directness * 10}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Example Phrases */}
                                        <div className="flex flex-wrap gap-1">
                                            {persona.behavior_profile.example_phrases.slice(0, 2).map((phrase, i) => (
                                                <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10">
                                                    "{phrase}"
                                                </span>
                                            ))}
                                        </div>

                                        {/* CTA Arrow */}
                                        <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ChevronRight className="text-white" size={20} />
                                        </div>
                                    </motion.button>
                                ))}

                                {/* Custom Persona Button */}
                                <motion.button
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    onClick={() => setShowCustomForm(true)}
                                    className="col-span-full p-4 rounded-2xl border-2 border-dashed border-white/20 hover:border-purple-500/50 text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2"
                                >
                                    <Plus size={18} />
                                    <span className="font-medium">Create Custom Persona</span>
                                </motion.button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="custom-form"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="space-y-4"
                            >
                                {/* Back Button */}
                                <button
                                    onClick={() => setShowCustomForm(false)}
                                    className="text-sm text-slate-400 hover:text-white flex items-center gap-1 mb-4"
                                >
                                    ← Back to presets
                                </button>

                                {/* Icon Picker */}
                                <div>
                                    <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">Icon</label>
                                    <div className="flex gap-2 flex-wrap">
                                        {emojiOptions.map(emoji => (
                                            <button
                                                key={emoji}
                                                onClick={() => setCustomInput(prev => ({ ...prev, icon: emoji }))}
                                                className={clsx(
                                                    "w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all",
                                                    customInput.icon === emoji
                                                        ? "bg-purple-500/30 border border-purple-500/50"
                                                        : "bg-white/5 border border-white/10 hover:bg-white/10"
                                                )}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Name */}
                                <div>
                                    <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">Persona Name</label>
                                    <input
                                        type="text"
                                        value={customInput.name}
                                        onChange={e => setCustomInput(prev => ({ ...prev, name: e.target.value }))}
                                        placeholder="e.g., The Charmer"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 focus:border-purple-500/50"
                                    />
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">Description</label>
                                    <textarea
                                        value={customInput.description}
                                        onChange={e => setCustomInput(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="Describe how this persona behaves..."
                                        rows={2}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 focus:border-purple-500/50 resize-none"
                                    />
                                </div>

                                {/* Sliders */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 flex justify-between">
                                            <span>Politeness</span>
                                            <span className="text-blue-400">{customInput.politeness_level}/10</span>
                                        </label>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={customInput.politeness_level}
                                            onChange={e => setCustomInput(prev => ({ ...prev, politeness_level: parseInt(e.target.value) }))}
                                            className="w-full accent-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 flex justify-between">
                                            <span>Directness</span>
                                            <span className="text-red-400">{customInput.directness}/10</span>
                                        </label>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={customInput.directness}
                                            onChange={e => setCustomInput(prev => ({ ...prev, directness: parseInt(e.target.value) }))}
                                            className="w-full accent-red-500"
                                        />
                                    </div>
                                </div>

                                {/* Native Hacks Toggle */}
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <div
                                        onClick={() => setCustomInput(prev => ({ ...prev, uses_native_hacks: !prev.uses_native_hacks }))}
                                        className={clsx(
                                            "w-10 h-6 rounded-full p-0.5 transition-colors",
                                            customInput.uses_native_hacks ? "bg-emerald-500" : "bg-white/20"
                                        )}
                                    >
                                        <div className={clsx(
                                            "w-5 h-5 rounded-full bg-white transition-transform",
                                            customInput.uses_native_hacks && "translate-x-4"
                                        )} />
                                    </div>
                                    <span className="text-sm text-slate-300">Uses Native Hacks / Slang</span>
                                </label>

                                {/* Custom Instructions */}
                                <div>
                                    <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">
                                        Special Instructions (Optional)
                                    </label>
                                    <textarea
                                        value={customInput.custom_instructions}
                                        onChange={e => setCustomInput(prev => ({ ...prev, custom_instructions: e.target.value }))}
                                        placeholder="e.g., Always try to find common ground before making requests..."
                                        rows={2}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 focus:border-purple-500/50 resize-none"
                                    />
                                </div>

                                {/* Create Button */}
                                <button
                                    onClick={handleCreateCustom}
                                    disabled={!customInput.name || !customInput.description}
                                    className={clsx(
                                        "w-full py-3 rounded-xl font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition-all",
                                        customInput.name && customInput.description
                                            ? "bg-purple-500 text-white hover:bg-purple-600"
                                            : "bg-white/10 text-slate-500 cursor-not-allowed"
                                    )}
                                >
                                    <Check size={18} />
                                    Create & Use Persona
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Footer Tip */}
                <div className="px-6 py-4 border-t border-border-default bg-bg-elevated">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Sparkles size={12} className="text-purple-400" />
                        <span>Your persona affects how the AI judges your performance and what tactical options you'll receive.</span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AlterEgoSelector;
