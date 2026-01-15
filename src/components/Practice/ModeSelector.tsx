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
        color: 'info',
        gradient: 'from-info/20 to-prosody/10',
        border: 'border-info/50',
        text: 'text-info'
    },
    {
        id: 'stress' as const,
        name: 'Stress Mode',
        icon: Zap,
        emoji: '⚡',
        description: 'High-stakes negotiation',
        detail: 'Conflict & pressure',
        color: 'warning',
        gradient: 'from-warning/20 to-blueprint/10',
        border: 'border-warning/50',
        text: 'text-warning'
    },
    {
        id: 'social_sim' as const,
        name: 'Social Sim',
        icon: Brain,
        emoji: '🧠',
        description: 'Psychology & strategy',
        detail: 'Read the room',
        color: 'roleplay',
        gradient: 'from-roleplay/20 to-reading/10',
        border: 'border-roleplay/50',
        text: 'text-roleplay'
    }
];

const ModeSelector: React.FC<ModeSelectorProps> = ({ selectedMode, onModeChange }) => {
    return (
        <div className="mb-8">
            <h2 className="text-sm font-bold text-text-muted uppercase tracking-widest mb-4 flex items-center gap-2">
                🎭 Choose Your Training Mode
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {MODES.map((mode) => {
                    const isSelected = selectedMode === mode.id;
                    return (
                        <button
                            key={mode.id}
                            onClick={() => onModeChange(mode.id)}
                            className={clsx(
                                "relative p-5 rounded-2xl border-2 transition-all duration-300 text-left group overflow-hidden",
                                isSelected
                                    ? `bg-gradient-to-br ${mode.gradient} ${mode.border} shadow-lg scale-[1.02]`
                                    : "bg-bg-elevated border-border-default hover:border-border-strong hover:bg-bg-surface"
                            )}
                        >
                            {/* Background glow effect */}
                            {isSelected && (
                                <div className={clsx(
                                    "absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-30",
                                    mode.color === 'info' && "bg-info",
                                    mode.color === 'warning' && "bg-warning",
                                    mode.color === 'roleplay' && "bg-roleplay"
                                )} />
                            )}

                            <div className="relative z-10">
                                {/* Icon + Emoji Row */}
                                <div className="flex items-center justify-between mb-3">
                                    <div className={clsx(
                                        "w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all",
                                        isSelected
                                            ? `bg-bg-base/50 ${mode.text}`
                                            : "bg-bg-elevated text-text-muted group-hover:text-text-primary"
                                    )}>
                                        {mode.emoji}
                                    </div>

                                    {isSelected && (
                                        <div className={clsx(
                                            "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                            mode.text,
                                            `bg-bg-base/50`
                                        )}>
                                            Active
                                        </div>
                                    )}
                                </div>

                                {/* Title */}
                                <h3 className={clsx(
                                    "text-lg font-bold mb-1 transition-colors",
                                    isSelected ? "text-text-primary" : "text-text-secondary group-hover:text-text-primary"
                                )}>
                                    {mode.name}
                                </h3>

                                {/* Description */}
                                <p className={clsx(
                                    "text-sm transition-colors",
                                    isSelected ? mode.text : "text-text-muted"
                                )}>
                                    {mode.description}
                                </p>

                                {/* Detail tag */}
                                <div className="mt-3">
                                    <span className={clsx(
                                        "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border",
                                        isSelected
                                            ? `${mode.text} border-current/30 bg-bg-base/30`
                                            : "text-text-disabled border-border-subtle"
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
