import React, { useState, useEffect } from 'react';
import {
    Target,
    Brain,
    Eye,
    EyeOff,
    CheckCircle,
    AlertTriangle,
    SkipBack
} from 'lucide-react';
import { useTacticalGauntlet } from '../../hooks/useTacticalGauntlet';
import GauntletHUD from './GauntletHUD';
import { GAUNTLET_PHASES, type GauntletPhaseType, type StrategicCategory } from '../../types/tactical_gauntlet';
import { clsx } from 'clsx';
import TTSButton from '../Common/TTSButton';

import type { TacticalGauntletData } from '../../types/schema';

interface TacticalGauntletProps {
    scenario: any;
    targetLanguage: string;
    gauntletData?: TacticalGauntletData;
}

const TacticalGauntlet: React.FC<TacticalGauntletProps> = ({ scenario, targetLanguage, gauntletData }) => {
    const { state, startGauntlet, handleOptionSelect, scrubToPhase } = useTacticalGauntlet(scenario, targetLanguage, gauntletData);
    const [xRayEnabled, setXRayEnabled] = useState(false);

    // Auto-start if inactive
    useEffect(() => {
        if (!state.active) {
            startGauntlet();
        }
    }, [state.active, startGauntlet]);

    const currentTurn = state.turns[state.currentPhase];
    const isLoading = state.loading;

    // Helper to get color by category
    const getCategoryColor = (cat: StrategicCategory) => {
        switch (cat) {
            case 'AGGRESSIVE': return 'red';
            case 'DIPLOMATIC': return 'emerald';
            case 'DIRECT': return 'blue';
            case 'EVASIVE': return 'yellow';
            case 'ANAL YTICAL': return 'purple';
            default: return 'slate';
        }
    };

    if (state.error) {
        return (
            <div className="p-8 border border-red-500/50 bg-red-500/10 rounded-2xl text-center">
                <AlertTriangle className="mx-auto text-red-500 mb-4" size={48} />
                <h3 className="text-xl font-bold text-white mb-2">Connection Lost</h3>
                <p className="text-red-300 mb-4">{state.error}</p>
                <button onClick={startGauntlet} className="px-6 py-2 bg-red-600 rounded-lg text-white font-bold">
                    Retry Gauntlet
                </button>
            </div>
        );
    }

    return (
        <div className="bg-[#0f111a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative min-h-[600px] flex flex-col">

            {/* 1. HUD */}
            <GauntletHUD currentPhase={state.currentPhase} score={state.score} loading={isLoading} />

            {/* 2. Main Action Area */}
            <div className="flex-1 p-6 md:p-10 relative">

                {/* Background Grid/Effect */}
                {/* Replaced external image with CSS radial gradient for noise-like texture/CSP compliance */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#0f111a] via-[#1a1d2b] to-[#0f111a] opacity-80 pointer-events-none" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-4xl mx-auto relative z-10 space-y-12">

                    {/* AI TURN DISPLAY */}
                    <div className="space-y-4 animate-in slide-in-from-left duration-500">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center overflow-hidden">
                                <span className="text-2xl">🤖</span>
                            </div>
                            <div>
                                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                                    {(scenario.ai_persona as any)?.name || "The Opponent"}
                                </div>
                                <div className="flex items-center gap-2 text-slate-400 text-xs italic">
                                    <span>{(scenario.ai_persona as any)?.disposition || "Neutral"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Speech Bubble */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 relative group">
                            <div className="absolute -left-2 top-8 w-4 h-4 bg-[#1e2029] border-l border-b border-white/10 transform rotate-45" />

                            {isLoading && !currentTurn ? (
                                <div className="space-y-3">
                                    <div className="h-4 bg-white/10 rounded animate-pulse w-3/4" />
                                    <div className="h-4 bg-white/10 rounded animate-pulse w-1/2" />
                                </div>
                            ) : (
                                <>
                                    <h3 className="text-2xl md:text-3xl font-medium text-white leading-relaxed font-serif">
                                        "{currentTurn?.ai_dialogue}"
                                    </h3>
                                    <div className="mt-4 flex justify-end">
                                        <TTSButton text={currentTurn?.ai_dialogue || ""} language={targetLanguage} />
                                    </div>

                                    {/* Subtext Reveal */}
                                    {xRayEnabled && currentTurn?.ai_internal_thought && (
                                        <div className="mt-6 pt-4 border-t border-white/10 animate-in fade-in slide-in-from-top-2">
                                            <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">
                                                <Brain size={12} /> Subtext Analysis
                                            </div>
                                            <p className="text-indigo-200 italic font-mono text-sm">
                                                ({currentTurn.ai_internal_thought})
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    {/* USER TURN: TACTICAL VECTORS */}
                    <div className="space-y-6 animate-in slide-in-from-bottom duration-700 delay-200">
                        <div className="flex justify-between items-end">
                            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Target size={16} /> Tactical Options
                            </h4>

                            {/* X-Ray Toggle */}
                            <button
                                onClick={() => setXRayEnabled(!xRayEnabled)}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border",
                                    xRayEnabled
                                        ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                                        : "bg-white/5 text-slate-400 border-white/10 hover:bg-white/10"
                                )}
                            >
                                {xRayEnabled ? <Eye size={14} /> : <EyeOff size={14} />}
                                {xRayEnabled ? "X-Ray Active" : "X-Ray Off"}
                            </button>
                        </div>

                        <div className="grid md:grid-cols-3 gap-4">
                            {isLoading && !currentTurn ? (
                                // Skeleton Loaders
                                [1, 2, 3].map(i => (
                                    <div key={i} className="h-48 bg-white/5 rounded-xl animate-pulse" />
                                ))
                            ) : (
                                currentTurn?.options?.map((option) => {
                                    const color = getCategoryColor(option.category);
                                    const isSelected = currentTurn.selected_option_id === option.id;

                                    return (
                                        <button
                                            key={option.id}
                                            onClick={() => handleOptionSelect(option)}
                                            disabled={!!currentTurn.selected_option_id}
                                            className={clsx(
                                                "relative p-5 rounded-xl text-left border transition-all duration-300 flex flex-col h-full group",
                                                isSelected
                                                    ? `bg-${color}-900/20 border-${color}-400 ring-1 ring-${color}-400`
                                                    : "bg-[#151722] border-white/10 hover:border-white/30 hover:-translate-y-1 hover:shadow-xl"
                                            )}
                                        >
                                            {/* Header */}
                                            <div className="flex justify-between items-start mb-3">
                                                <span className={clsx(
                                                    "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded",
                                                    `bg-${color}-500/10 text-${color}-400 border border-${color}-500/20`
                                                )}>
                                                    {option.category}
                                                </span>
                                                {isSelected && <CheckCircle className={`text-${color}-400`} size={18} />}
                                            </div>

                                            <h5 className="font-bold text-white mb-1 group-hover:text-emerald-300 transition-colors">
                                                {option.label}
                                            </h5>

                                            <p className="text-slate-300 text-sm italic mb-4 flex-1">
                                                "{option.ammo}"
                                            </p>

                                            {/* X-Ray Content (Only if enabled OR selected) */}
                                            {(xRayEnabled || isSelected) && (
                                                <div className="pt-3 border-t border-white/10 mt-auto text-xs space-y-2 animate-in fade-in">
                                                    <div className="text-slate-500">
                                                        <span className="font-bold text-slate-400">Logic:</span> {option.logic_x_ray}
                                                    </div>
                                                    <div className={clsx(
                                                        "font-mono font-bold",
                                                        (option.score_impact?.pragmatic || 0) > 0 ? "text-emerald-400" : "text-red-400"
                                                    )}>
                                                        Impact: {(option.score_impact?.pragmatic || 0) > 0 ? "+" : ""}{option.score_impact?.pragmatic || 0}
                                                    </div>
                                                </div>
                                            )}
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Time Traveler's Scrubber */}
            <div className="bg-black/40 border-t border-white/10 p-4 relative z-20">
                <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest hidden md:block">
                        Timeline
                    </div>

                    <div className="flex flex-1 justify-center items-center gap-2">
                        {Object.keys(GAUNTLET_PHASES).map((phaseKey, idx) => {
                            const phase = phaseKey as GauntletPhaseType;
                            const hasVisited = !!state.turns[phase];
                            const isActive = state.currentPhase === phase;

                            return (
                                <React.Fragment key={phase}>
                                    <button
                                        onClick={() => hasVisited && scrubToPhase(phase)}
                                        disabled={!hasVisited}
                                        className={clsx(
                                            "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                                            isActive ? "bg-white text-black scale-110 shadow-lg" :
                                                hasVisited ? "bg-white/10 text-white hover:bg-white/20" :
                                                    "bg-white/5 text-slate-600 cursor-not-allowed"
                                        )}
                                    >
                                        {idx + 1}
                                    </button>
                                    {idx < 4 && <div className="w-4 h-0.5 bg-white/5 md:w-8" />}
                                </React.Fragment>
                            )
                        })}
                    </div>

                    <button
                        onClick={() => startGauntlet()} // Reset
                        className="text-slate-500 hover:text-white transition-colors p-2"
                        title="Reset Timeline"
                    >
                        <SkipBack size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TacticalGauntlet;
