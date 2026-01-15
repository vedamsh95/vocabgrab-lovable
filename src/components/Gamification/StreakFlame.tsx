import React, { useEffect, useState } from 'react';
import { Flame, Trophy } from 'lucide-react';
import { getGamificationState } from '../../lib/gamification';
import { clsx } from 'clsx';

const StreakFlame: React.FC = () => {
    const [state, setState] = useState(getGamificationState());
    const [animating, setAnimating] = useState(false);

    useEffect(() => {
        const handleUpdate = () => {
            const newState = getGamificationState();
            if (newState.xp > state.xp) {
                setAnimating(true);
                setTimeout(() => setAnimating(false), 1000);
            }
            setState(newState);
        };

        window.addEventListener('gamification-update', handleUpdate);
        return () => window.removeEventListener('gamification-update', handleUpdate);
    }, [state.xp]);

    return (
        <div className="flex items-center gap-4 bg-bg-base/50 rounded-full px-4 py-1.5 border border-border-subtle backdrop-blur-sm">
            {/* Streak Indicator */}
            <div className="flex items-center gap-1.5" title="Daily Streak">
                <div className={clsx(
                    "relative transition-all duration-500",
                    state.streak.current > 0 ? "text-warning drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" : "text-text-disabled"
                )}>
                    <Flame size={18} fill={state.streak.current > 0 ? "currentColor" : "none"} className={clsx(state.streak.current > 0 && "animate-pulse")} />
                    {state.streak.current > 0 && (
                        <div className="absolute inset-0 blur-sm bg-warning/50 animate-pulse rounded-full" />
                    )}
                </div>
                <span className={clsx(
                    "font-bold font-mono text-sm",
                    state.streak.current > 0 ? "text-text-primary" : "text-text-disabled"
                )}>
                    {state.streak.current}
                </span>
            </div>

            <div className="w-px h-4 bg-border-default" />

            {/* XP Counter */}
            <div className="flex items-center gap-1.5 min-w-[80px]" title="Total XP">
                <Trophy size={14} className="text-warning" />
                <span className={clsx(
                    "font-bold font-mono text-sm text-text-secondary transition-all",
                    animating && "text-warning scale-110"
                )}>
                    {state.xp.toLocaleString()}
                </span>
                <span className="text-[10px] text-text-muted font-bold">XP</span>
            </div>
        </div>
    );
};

export default StreakFlame;
