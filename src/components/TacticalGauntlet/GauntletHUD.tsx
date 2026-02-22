
import React from 'react';
import { Activity } from 'lucide-react';
import { type GauntletPhaseType, GAUNTLET_PHASES } from '../../types/tactical_gauntlet';
import { clsx } from 'clsx';

interface GauntletHUDProps {
    currentPhase: GauntletPhaseType;
    score: {
        pragmatic: number;
        efficiency: number;
    };
    loading: boolean;
}

const GauntletHUD: React.FC<GauntletHUDProps> = ({ currentPhase, score, loading }) => {
    // Determine color based on pragmatic score (0-10)
    const scoreColor = score.pragmatic >= 8 ? 'text-success' :
        score.pragmatic >= 5 ? 'text-warning' : 'text-error';

    const pulseColor = loading ? 'text-accent animate-pulse' : 'text-text-muted';

    return (
        <div className="bg-bg-surface border-b border-border-default p-4 sticky top-0 z-50 backdrop-blur-xl bg-opacity-90">
            <div className="flex justify-between items-center max-w-5xl mx-auto">

                {/* Left: Phase Indicator */}
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Operation Phase</span>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            <h2 className="text-xl font-black text-text-primary tracking-tight">
                                {GAUNTLET_PHASES[currentPhase].label.toUpperCase()}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Center: Phase Tracker (Pills) */}
                <div className="hidden md:flex gap-1">
                    {Object.keys(GAUNTLET_PHASES).map((phaseKey) => {
                        const phase = phaseKey as GauntletPhaseType;
                        const isActive = phase === currentPhase;
                        const isPast = Object.keys(GAUNTLET_PHASES).indexOf(phase) < Object.keys(GAUNTLET_PHASES).indexOf(currentPhase);

                        return (
                            <div key={phase} className={clsx(
                                "h-1 w-8 rounded-full transition-all duration-500",
                                isActive ? "bg-primary w-12 shadow-[0_0_10px_rgba(16,185,129,0.5)]" :
                                    isPast ? "bg-primary-hover" : "bg-bg-elevated"
                            )} />
                        );
                    })}
                </div>

                {/* Right: Vibe Score & Pulse */}
                <div className="flex items-center gap-6">

                    {/* Social HP / Patience Bar */}
                    <div className="text-right flex flex-col items-end gap-1.5 min-w-[120px]">
                        <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-1.5">
                            Social HP <span className={clsx("font-mono text-xs", scoreColor)}>{score.pragmatic}/10</span>
                        </div>
                        <div className="h-2 w-full bg-border-subtle rounded-full overflow-hidden flex">
                            <div
                                className={clsx("h-full transition-all duration-500", score.pragmatic >= 8 ? 'bg-success' : score.pragmatic >= 5 ? 'bg-warning' : 'bg-error')}
                                style={{ width: `${(Math.max(0, score.pragmatic) / 10) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* AI Pulse */}
                    <div className="border-l border-border-default pl-6">
                        <div className="w-10 h-10 rounded-full bg-bg-elevated border border-border-default flex items-center justify-center relative overflow-hidden">
                            {/* Fake EKG Line */}
                            <Activity size={20} className={pulseColor} />
                            {loading && (
                                <div className="absolute inset-0 bg-accent/10 animate-ping" />
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default GauntletHUD;
