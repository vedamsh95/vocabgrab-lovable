// ModeSelector - Card-based mode selection for RoleplayArena

import React from 'react';
import { clsx } from 'clsx';
import { MessageCircle, Zap, Brain } from 'lucide-react';

export type RoleplayMode = 'standard' | 'stress' | 'social_sim';

interface ModeSelectorProps {
    selectedMode: RoleplayMode;
    onModeChange: (mode: RoleplayMode) => void;
}

const MODES = [
    {
        id: 'standard' as const,
        name: 'Standard',
        icon: MessageCircle,
        emoji: '😊',
        description: 'Relaxed conversation practice',
        detail: 'No pressure, just practice',
        color: 'blue',
        gradient: 'from-blue-500/20 to-cyan-500/10',
        border: 'border-blue-500/50',
        text: 'text-blue-400'
    },
    {
        id: 'stress' as const,
        name: 'Stress Mode',
        icon: Zap,
        emoji: '⚡',
        description: 'High-stakes negotiation',
        detail: 'Conflict & pressure',
        color: 'amber',
        gradient: 'from-amber-500/20 to-orange-500/10',
        border: 'border-amber-500/50',
        text: 'text-amber-400'
    },
    {
        id: 'social_sim' as const,
        name: 'Social Sim',
        icon: Brain,
        emoji: '🧠',
        description: 'Psychology & strategy',
        detail: 'Read the room',
        color: 'purple',
        gradient: 'from-purple-500/20 to-pink-500/10',
        border: 'border-purple-500/50',
        text: 'text-purple-400'
    }
];

const ModeSelector: React.FC<ModeSelectorProps> = ({ selectedMode, onModeChange }) => {
    return (
        <div className="mb-8">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                🎭 Choose Your Training Mode
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {MODES.map((mode) => {
                    const isSelected = selectedMode === mode.id;
                    const Icon = mode.icon;

                    return (
                        <button
                            key={mode.id}
                            onClick={() => onModeChange(mode.id)}
                            className={clsx(
                                "relative p-5 rounded-2xl border-2 transition-all duration-300 text-left group overflow-hidden",
                                isSelected
                                    ? `bg-gradient-to-br ${mode.gradient} ${mode.border} shadow-lg scale-[1.02]`
                                    : "bg-white/5 border-white/10 hover:border-white/30 hover:bg-white/10"
                            )}
                        >
                            {/* Background glow effect */}
                            {isSelected && (
                                <div className={clsx(
                                    "absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-30",
                                    mode.color === 'blue' && "bg-blue-500",
                                    mode.color === 'amber' && "bg-amber-500",
                                    mode.color === 'purple' && "bg-purple-500"
                                )} />
                            )}

                            <div className="relative z-10">
                                {/* Icon + Emoji Row */}
                                <div className="flex items-center justify-between mb-3">
                                    <div className={clsx(
                                        "w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all",
                                        isSelected
                                            ? `bg-black/30 ${mode.text}`
                                            : "bg-white/10 text-slate-400 group-hover:text-white"
                                    )}>
                                        {mode.emoji}
                                    </div>

                                    {isSelected && (
                                        <div className={clsx(
                                            "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                            mode.text,
                                            `bg-black/30`
                                        )}>
                                            Active
                                        </div>
                                    )}
                                </div>

                                {/* Title */}
                                <h3 className={clsx(
                                    "text-lg font-bold mb-1 transition-colors",
                                    isSelected ? "text-white" : "text-slate-300 group-hover:text-white"
                                )}>
                                    {mode.name}
                                </h3>

                                {/* Description */}
                                <p className={clsx(
                                    "text-sm transition-colors",
                                    isSelected ? mode.text : "text-slate-500"
                                )}>
                                    {mode.description}
                                </p>

                                {/* Detail tag */}
                                <div className="mt-3">
                                    <span className={clsx(
                                        "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border",
                                        isSelected
                                            ? `${mode.text} border-current/30 bg-black/20`
                                            : "text-slate-600 border-white/10"
                                    )}>
                                        {mode.detail}
                                    </span>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default ModeSelector;
