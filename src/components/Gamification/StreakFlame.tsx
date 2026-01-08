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
        <div className="flex items-center gap-4 bg-black/20 rounded-full px-4 py-1.5 border border-white/5 backdrop-blur-sm">
            {/* Streak Indicator */}
            <div className="flex items-center gap-1.5" title="Daily Streak">
                <div className={clsx(
                    "relative transition-all duration-500",
                    state.streak.current > 0 ? "text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]" : "text-slate-600"
                )}>
                    <Flame size={18} fill={state.streak.current > 0 ? "currentColor" : "none"} className={clsx(state.streak.current > 0 && "animate-pulse")} />
                    {state.streak.current > 0 && (
                        <div className="absolute inset-0 blur-sm bg-orange-500/50 animate-pulse rounded-full" />
                    )}
                </div>
                <span className={clsx(
                    "font-bold font-mono text-sm",
                    state.streak.current > 0 ? "text-white" : "text-slate-600"
                )}>
                    {state.streak.current}
                </span>
            </div>

            <div className="w-px h-4 bg-white/10" />

            {/* XP Counter */}
            <div className="flex items-center gap-1.5 min-w-[80px]" title="Total XP">
                <Trophy size={14} className="text-yellow-500" />
                <span className={clsx(
                    "font-bold font-mono text-sm text-slate-300 transition-all",
                    animating && "text-yellow-400 scale-110"
                )}>
                    {state.xp.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-500 font-bold">XP</span>
            </div>
        </div>
    );
};

export default StreakFlame;
