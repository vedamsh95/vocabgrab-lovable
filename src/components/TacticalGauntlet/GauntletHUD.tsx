import React from 'react';
import { Activity, TrendingUp, TrendingDown } from 'lucide-react';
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
    const scoreColor = score.pragmatic >= 8 ? 'text-emerald-400' :
        score.pragmatic >= 5 ? 'text-yellow-400' : 'text-red-400';

    const pulseColor = loading ? 'text-purple-400 animate-pulse' : 'text-slate-500';

    return (
        <div className="bg-[#0f111a] border-b border-white/10 p-4 sticky top-0 z-50 backdrop-blur-xl bg-opacity-90">
            <div className="flex justify-between items-center max-w-5xl mx-auto">

                {/* Left: Phase Indicator */}
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Operation Phase</span>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <h2 className="text-xl font-black text-white tracking-tight">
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
                                isActive ? "bg-emerald-500 w-12 shadow-[0_0_10px_rgba(16,185,129,0.5)]" :
                                    isPast ? "bg-emerald-900" : "bg-white/10"
                            )} />
                        );
                    })}
                </div>

                {/* Right: Vibe Score & Pulse */}
                <div className="flex items-center gap-6">

                    {/* Vibe Score */}
                    <div className="text-right">
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Vibe / Trust</div>
                        <div className={clsx("text-xl font-mono font-bold flex items-center justify-end gap-2", scoreColor)}>
                            {score.pragmatic}/10
                            {score.pragmatic >= 5 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                        </div>
                    </div>

                    {/* AI Pulse */}
                    <div className="border-l border-white/10 pl-6">
                        <div className="w-10 h-10 rounded-full bg-black/40 border border-white/10 flex items-center justify-center relative overflow-hidden">
                            {/* Fake EKG Line */}
                            <Activity size={20} className={pulseColor} />
                            {loading && (
                                <div className="absolute inset-0 bg-purple-500/10 animate-ping" />
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default GauntletHUD;
