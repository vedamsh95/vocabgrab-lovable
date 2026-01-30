import React from 'react';
import { useUsageStore } from '../../store/useUsageStore';
import { clsx } from 'clsx';
import { Lock, Zap } from 'lucide-react';

interface UsageBadgeProps {
    feature: 'ai_generations' | 'roleplay_turns' | 'roleplay_scenarios' | 'forensic_reports' | 'prosody_generations' | 'prosody_analysis';
    label?: string;
    compact?: boolean;
}

export const UsageBadge: React.FC<UsageBadgeProps> = ({ feature, label, compact }) => {
    const { usage, getLimit, getRemaining } = useUsageStore();

    if (!usage) return null;

    const limit = getLimit(feature);
    const current = usage[feature as keyof typeof usage] as number;
    const remaining = getRemaining(feature);
    const percent = Math.min(100, (current / limit) * 100);

    // Color logic
    let colorClass = "text-success bg-success/10 border-success/20";
    if (percent > 75) colorClass = "text-warning bg-warning/10 border-warning/20";
    if (percent >= 100) colorClass = "text-error bg-error/10 border-error/20";

    if (compact) {
        return (
            <div className={clsx("flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium border", colorClass)}>
                <Zap size={12} />
                <span>{remaining} left</span>
            </div>
        );
    }

    return (
        <div className={clsx("flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all hover:bg-opacity-20", colorClass)}>
            <div className="flex flex-col">
                <span className="text-xs opacity-80 uppercase tracking-wider">{label || "Credits"}</span>
                <div className="flex items-center gap-1.5 leading-none">
                    <span className="font-bold">{remaining}</span>
                    <span className="text-[10px] opacity-60">/ {limit}</span>
                </div>
            </div>
            {percent >= 100 && <Lock size={14} />}
        </div>
    );
};
