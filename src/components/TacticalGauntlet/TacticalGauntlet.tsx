import React, { useState, useEffect } from 'react';
import {
    Target,
    Brain,
    Eye,
    EyeOff,
    CheckCircle,
    AlertTriangle,
    SkipBack,
    ArrowRight,
    Trophy
} from 'lucide-react';
import { useTacticalGauntlet } from '../../hooks/useTacticalGauntlet';
import GauntletHUD from './GauntletHUD';
import { GAUNTLET_PHASES, type GauntletPhaseType, type StrategicCategory } from '../../types/tactical_gauntlet';
import { clsx } from 'clsx';
import TTSButton from '../Common/TTSButton';

import type { TacticalGauntletData, RoleplayMission } from '../../types/schema';

interface TacticalGauntletProps {
    scenario: RoleplayMission;
    targetLanguage: string;
    nativeLanguage?: string;
    gauntletData?: TacticalGauntletData;
}

const TacticalGauntlet: React.FC<TacticalGauntletProps> = ({ scenario, targetLanguage, nativeLanguage = "English", gauntletData }) => {
    const { state, startGauntlet, handleOptionSelect, advanceToNextPhase, scrubToPhase } = useTacticalGauntlet(scenario, targetLanguage, nativeLanguage, gauntletData);
    const [finishing, setFinishing] = useState(false); // Local state to show scorecard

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

    if (finishing) {
        // VIBE SCORECARD VIEW
        const score = state.score.pragmatic;
        let vibeLabel = "";
        let vibeDesc = "";
        let vibeColor = "";

        if (score >= 9) {
            vibeLabel = "The Native Ghost";
            vibeDesc = "You moved through the conversation like a local. The AI didn't even realize you weren't one of them.";
            vibeColor = "text-purple-400 border-purple-500/50 bg-purple-500/10";
        } else if (score >= 6) {
            vibeLabel = "The Fluent Actor";
            vibeDesc = "Smooth. You handled the pressure and used the right hacks. A solid performance.";
            vibeColor = "text-emerald-400 border-emerald-500/50 bg-emerald-500/10";
        } else {
            vibeLabel = "The Textbook Tourist";
            vibeDesc = "Technically correct, but socially stiff. You got the words right, but missed the music.";
            vibeColor = "text-blue-400 border-blue-500/50 bg-blue-500/10";
        }

        return (
            <div className="bg-[#0f111a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl min-h-[600px] flex flex-col items-center justify-center p-8 text-center animate-in zoom-in duration-500">
                <div className="mb-6 relative">
                    <div className="absolute inset-0 bg-white/20 blur-3xl rounded-full" />
                    <Trophy size={80} className="text-yellow-400 relative z-10" />
                </div>

                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Gauntlet Complete</h2>
                <h1 className="text-4xl md:text-6xl font-black text-white mb-6">
                    {score}<span className="text-slate-600 text-2xl">/10</span>
                </h1>

                <div className={clsx("px-8 py-4 rounded-2xl border mb-6 max-w-md", vibeColor)}>
                    <div className="text-sm font-bold uppercase tracking-wider opacity-70 mb-1">Vibe Verification</div>
                    <div className="text-2xl font-bold">{vibeLabel}</div>
                </div>

                <p className="text-slate-400 text-lg max-w-lg leading-relaxed mb-12">
                    {vibeDesc}
                </p>

                <div className="flex gap-4">
                    <button
                        onClick={() => { setFinishing(false); startGauntlet(); }}
                        className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-all border border-white/5"
                    >
                        Try Again
                    </button>
                    <button
                        // No action for now, maybe navigate away
                        onClick={() => setFinishing(false)}
                        className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-emerald-400 hover:text-black transition-all"
                    >
                        Return to Blueprint
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-[#0f111a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative min-h-[400px] md:min-h-[600px] flex flex-col">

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
                                    <h3 className="text-lg md:text-2xl lg:text-3xl font-medium text-white leading-relaxed font-serif">
                                        "{currentTurn?.ai_dialogue}"
                                    </h3>

                                    {/* AI Translation (Reveal Mode) */}
                                    {state.turnComplete && currentTurn?.ai_dialogue_translation && (
                                        <p className="mt-2 text-indigo-300/80 italic text-lg font-serif">
                                            "{currentTurn.ai_dialogue_translation}"
                                        </p>
                                    )}

                                    <div className="mt-4 flex justify-end">
                                        <TTSButton text={currentTurn?.ai_dialogue || ""} language={targetLanguage} />
                                    </div>

                                    {/* Subtext Reveal */}
                                    {state.turnComplete && currentTurn?.ai_internal_thought && (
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

                            {/* Turn Indicator / X-Ray Status */}
                            <div className={clsx(
                                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border",
                                state.turnComplete
                                    ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.3)] animate-pulse"
                                    : "bg-white/5 text-slate-500 border-white/10"
                            )}>
                                {state.turnComplete ? (
                                    <>
                                        <Eye size={14} /> Analysis Active
                                    </>
                                ) : (
                                    <>
                                        <EyeOff size={14} /> Selecting...
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-3 md:gap-4 md:grid-cols-3">
                            {isLoading && !currentTurn ? (
                                // Skeleton Loaders
                                [1, 2, 3].map(i => (
                                    <div key={i} className="h-48 bg-white/5 rounded-xl animate-pulse" />
                                ))
                            ) : (
                                currentTurn?.options?.map((option) => {
                                    const isSelected = currentTurn.selected_option_id === option.id;
                                    const showDetails = state.turnComplete;

                                    const color = showDetails ? getCategoryColor(option.category) : 'slate';

                                    return (
                                        <button
                                            key={option.id}
                                            onClick={() => !state.turnComplete && handleOptionSelect(option)}
                                            disabled={!!state.turnComplete && !isSelected}
                                            className={clsx(
                                                "relative p-5 rounded-xl text-left border transition-all duration-300 flex flex-col h-full group",
                                                isSelected || (showDetails && isSelected)
                                                    ? `bg-${color}-900/20 border-${color}-400 ring-1 ring-${color}-400`
                                                    : !showDetails
                                                        ? "bg-[#151722] border-white/10 hover:border-white/30 hover:-translate-y-1 hover:shadow-xl hover:bg-white/5"
                                                        : "bg-[#0a0c14] border-white/5 opacity-50 grayscale"
                                            )}
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                {showDetails ? (
                                                    <span className={clsx(
                                                        "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded animate-in zoom-in duration-300",
                                                        `bg-${color}-500/10 text-${color}-400 border border-${color}-500/20`
                                                    )}>
                                                        {option.category}
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded bg-white/5 text-slate-500 border border-white/10">
                                                        ???
                                                    </span>
                                                )}

                                                {isSelected && <CheckCircle className={`text-${color}-400`} size={18} />}
                                            </div>

                                            {showDetails ? (
                                                <h5 className="font-bold text-white mb-1 animate-in fade-in slide-in-from-bottom-2">
                                                    {option.label}
                                                </h5>
                                            ) : (
                                                <h5 className="font-bold text-slate-500 mb-1 blur-[2px] select-none group-hover:blur-sm transition-all">
                                                    Hidden Archetype
                                                </h5>
                                            )}

                                            <div className="mb-4 flex-1">
                                                <p className={clsx("text-sm italic", showDetails ? "text-slate-300" : "text-white font-medium text-lg")}>
                                                    "{option.ammo}"
                                                </p>
                                                {/* Option Translation (Reveal Mode) */}
                                                {showDetails && option.translation && (
                                                    <p className="mt-1 text-xs text-slate-500 italic border-l-2 border-slate-700 pl-2">
                                                        {option.translation}
                                                    </p>
                                                )}
                                            </div>

                                            {showDetails && isSelected && (
                                                <div className="pt-3 border-t border-white/10 mt-auto text-xs space-y-2 animate-in fade-in zoom-in duration-500">
                                                    <div className="text-slate-500">
                                                        <span className="font-bold text-slate-400">Logic:</span> {option.logic_x_ray}
                                                    </div>
                                                    <div className={clsx(
                                                        "font-mono font-bold flex justify-between items-center",
                                                        (option.score_impact?.pragmatic || 0) > 1 ? "text-emerald-400" : (option.score_impact?.pragmatic || 0) === 1 ? "text-yellow-400" : "text-red-400"
                                                    )}>
                                                        <span>Impact:</span>
                                                        <span className="text-lg">
                                                            {(option.score_impact?.pragmatic || 0) > 0 ? "+" : ""}{option.score_impact?.pragmatic || 0}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </button>
                                    );
                                })
                            )}
                        </div>

                        {/* NEXT PHASE BUTTON (Only shown when turn is complete) */}
                        {state.turnComplete && (
                            <div className="flex justify-end pt-4 animate-in slide-in-from-bottom-4 fade-in duration-500">
                                <button
                                    onClick={() => {
                                        if (state.currentPhase === 'CLOSE') {
                                            setFinishing(true);
                                        } else {
                                            advanceToNextPhase();
                                        }
                                    }}
                                    className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-emerald-400 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(52,211,153,0.5)] transform hover:scale-105"
                                >
                                    {state.currentPhase === 'CLOSE' ? "View Scorecard" : "Next Phase"}
                                    <ArrowRight size={20} />
                                </button>
                            </div>
                        )}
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
