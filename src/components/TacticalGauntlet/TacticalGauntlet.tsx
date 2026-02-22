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
    Trophy,
    Shield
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

    const [activeTacticOption, setActiveTacticOption] = useState<any | null>(null);
    const [jumbledWords, setJumbledWords] = useState<string[]>([]);
    const [selectedWords, setSelectedWords] = useState<string[]>([]);

    // Auto-start if inactive
    useEffect(() => {
        if (!state.active) {
            startGauntlet();
        }
    }, [state.active, startGauntlet]);

    useEffect(() => {
        setActiveTacticOption(null);
        setJumbledWords([]);
        setSelectedWords([]);
    }, [state.currentPhase]);

    const onInitialTacticSelect = (option: any) => {
        setActiveTacticOption(option);
        const sentence = (option as any).ammo || (option as any).text || "";
        const words = sentence.split(" ").filter((w: string) => w.trim() !== "");
        const shuffled = [...words].sort(() => Math.random() - 0.5);
        setJumbledWords(shuffled);
        setSelectedWords([]);
    };

    const handleWordSelect = (word: string, index: number) => {
        setSelectedWords([...selectedWords, word]);
        const newJumbled = [...jumbledWords];
        newJumbled.splice(index, 1);
        setJumbledWords(newJumbled);
    };

    const handleWordDeselect = (word: string, index: number) => {
        const newSelected = [...selectedWords];
        newSelected.splice(index, 1);
        setSelectedWords(newSelected);
        setJumbledWords([...jumbledWords, word]);
    };

    const handleWordSubmit = () => {
        if (activeTacticOption) {
            handleOptionSelect(activeTacticOption);
        }
    };

    const handleRevealSolution = () => {
        if (!activeTacticOption) return;
        const sentence = (activeTacticOption as any).ammo || (activeTacticOption as any).text || "";
        const words = sentence.split(" ").filter((w: string) => w.trim() !== "");
        setSelectedWords(words);
        setJumbledWords([]);
    };

    const currentTurn = state.turns[state.currentPhase];
    const isLoading = state.loading;

    // To use semantic tokens, I should probably change the logic to return the full class or map it.
    // But for now, I'll update the function to return semantic color names if I can use them, 
    // BUT dynamic construction `bg-${color}-900` won't work with `success` if I haven't defined `bg-success-900`.
    // My semantic tokens are `success`, `error`, etc. They don't have shade numbers usually unless I added them.
    // So I need to refactor the dynamic class construction.

    const getOptionStyles = (cat: StrategicCategory, isSelected: boolean, showDetails: boolean) => {
        // Default state (hidden)
        if (!showDetails) {
            return isSelected
                ? "bg-bg-elevated border-border-default hover:border-border-default hover:-translate-y-1 hover:shadow-xl hover:bg-bg-elevated-hover"
                : "bg-bg-elevated border-border-subtle hover:border-border-default hover:-translate-y-1 hover:shadow-xl hover:bg-bg-elevated-hover";
        }

        // Detailed state (revealed)
        switch (cat) {
            case 'AGGRESSIVE':
                return isSelected ? "bg-error/20 border-error ring-1 ring-error" : "bg-bg-elevated border-error/50";
            case 'DIPLOMATIC':
                return isSelected ? "bg-success/20 border-success ring-1 ring-success" : "bg-bg-elevated border-success/50";
            case 'DIRECT':
                return isSelected ? "bg-info/20 border-info ring-1 ring-info" : "bg-bg-elevated border-info/50";
            case 'EVASIVE':
                return isSelected ? "bg-warning/20 border-warning ring-1 ring-warning" : "bg-bg-elevated border-warning/50";
            case 'ANAL YTICAL':
                return isSelected ? "bg-accent/20 border-accent ring-1 ring-accent" : "bg-bg-elevated border-accent/50";
            default:
                return isSelected ? "bg-text-muted/20 border-text-muted ring-1 ring-text-muted" : "bg-bg-elevated border-text-muted/50";
        }
    };

    // I also need to update the text colors for the category badge and impact.

    const getCategoryBadgeStyles = (cat: StrategicCategory) => {
        switch (cat) {
            case 'AGGRESSIVE': return "bg-error/10 text-error border-error/20";
            case 'DIPLOMATIC': return "bg-success/10 text-success border-success/20";
            case 'DIRECT': return "bg-info/10 text-info border-info/20";
            case 'EVASIVE': return "bg-warning/10 text-warning border-warning/20";
            case 'ANAL YTICAL': return "bg-accent/10 text-accent border-accent/20";
            default: return "bg-text-muted/10 text-text-muted border-text-muted/20";
        }
    };


    if (state.error) {
        return (
            <div className="p-8 border border-error/50 bg-error/10 rounded-2xl text-center">
                <AlertTriangle className="mx-auto text-error mb-4" size={48} />
                <h3 className="text-xl font-bold text-text-primary mb-2">Connection Lost</h3>
                <p className="text-error mb-4">{state.error}</p>
                <button onClick={startGauntlet} className="px-6 py-2 bg-error hover:bg-error-hover rounded-lg text-white font-bold transition-colors">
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
            vibeColor = "text-accent border-accent/50 bg-accent/10";
        } else if (score >= 6) {
            vibeLabel = "The Fluent Actor";
            vibeDesc = "Smooth. You handled the pressure and used the right hacks. A solid performance.";
            vibeColor = "text-success border-success/50 bg-success/10";
        } else {
            vibeLabel = "The Textbook Tourist";
            vibeDesc = "Technically correct, but socially stiff. You got the words right, but missed the music.";
            vibeColor = "text-info border-info/50 bg-info/10";
        }

        return (
            <div className="bg-bg-surface border border-border-default rounded-3xl overflow-hidden shadow-2xl min-h-[600px] flex flex-col items-center justify-center p-8 text-center animate-in zoom-in duration-500">
                <div className="mb-6 relative">
                    <div className="absolute inset-0 bg-white/20 blur-3xl rounded-full" />
                    <Trophy size={80} className="text-warning relative z-10" />
                </div>

                <h2 className="text-sm font-bold text-text-muted uppercase tracking-widest mb-4">Gauntlet Complete</h2>
                <h1 className="text-4xl md:text-6xl font-black text-text-primary mb-6">
                    {score}<span className="text-text-secondary text-2xl">/10</span>
                </h1>

                <div className={clsx("px-8 py-4 rounded-2xl border mb-6 max-w-md", vibeColor)}>
                    <div className="text-sm font-bold uppercase tracking-wider opacity-70 mb-1">Vibe Verification</div>
                    <div className="text-2xl font-bold">{vibeLabel}</div>
                </div>

                <p className="text-text-muted text-lg max-w-lg leading-relaxed mb-12">
                    {vibeDesc}
                </p>

                <div className="flex gap-4">
                    <button
                        onClick={() => { setFinishing(false); startGauntlet(); }}
                        className="px-6 py-3 bg-bg-elevated text-text-primary font-bold rounded-xl hover:bg-bg-surface transition-all border border-border-default"
                    >
                        Try Again
                    </button>
                    <button
                        // No action for now, maybe navigate away
                        onClick={() => setFinishing(false)}
                        className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-success hover:text-black transition-all"
                    >
                        Return to Blueprint
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-bg-surface border border-border-default rounded-3xl overflow-hidden shadow-2xl relative min-h-[400px] md:min-h-[600px] flex flex-col">

            {/* 1. HUD */}
            <GauntletHUD currentPhase={state.currentPhase} score={state.score} loading={isLoading} />

            {/* 2. Main Action Area */}
            <div className="flex-1 p-6 md:p-10 relative">

                {/* Background Grid/Effect */}
                {/* Replaced external image with CSS radial gradient for noise-like texture/CSP compliance */}
                <div className="absolute inset-0 bg-gradient-to-br from-bg-surface via-bg-elevated to-bg-surface opacity-80 pointer-events-none" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-success/5 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-4xl mx-auto relative z-10 space-y-12">

                    {/* AI TURN DISPLAY */}
                    <div className="space-y-4 animate-in slide-in-from-left duration-500">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-bg-elevated border-2 border-border-default flex items-center justify-center overflow-hidden">
                                <span className="text-2xl">🤖</span>
                            </div>
                            <div>
                                <div className="text-xs font-bold text-text-muted uppercase tracking-widest">
                                    {(scenario.ai_persona as any)?.name || "The Opponent"}
                                </div>
                                <div className="flex items-center gap-2 text-text-muted text-xs italic">
                                    <span>{(scenario.ai_persona as any)?.disposition || "Neutral"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Speech Bubble */}
                        <div className="bg-white/5 border border-border-default rounded-2xl p-6 md:p-8 relative group">
                            <div className="absolute -left-2 top-8 w-4 h-4 bg-bg-elevated border-l border-b border-border-default transform rotate-45" />

                            {isLoading && !currentTurn ? (
                                <div className="space-y-3">
                                    <div className="h-4 bg-bg-elevated rounded animate-pulse w-3/4" />
                                    <div className="h-4 bg-bg-elevated rounded animate-pulse w-1/2" />
                                </div>
                            ) : (
                                <>
                                    <h3 className="text-lg md:text-2xl lg:text-3xl font-medium text-text-primary leading-relaxed font-serif">
                                        "{currentTurn?.ai_dialogue}"
                                    </h3>

                                    {/* AI Translation (Reveal Mode) */}
                                    {state.turnComplete && currentTurn?.ai_dialogue_translation && (
                                        <p className="mt-2 text-accent/80 italic text-lg font-serif">
                                            "{currentTurn.ai_dialogue_translation}"
                                        </p>
                                    )}

                                    <div className="mt-4 flex justify-end">
                                        <TTSButton text={currentTurn?.ai_dialogue || ""} language={targetLanguage} />
                                    </div>

                                    {/* Subtext Reveal */}
                                    {state.turnComplete && currentTurn?.ai_internal_thought && (
                                        <div className="mt-6 pt-4 border-t border-border-default animate-in fade-in slide-in-from-top-2">
                                            <div className="flex items-center gap-2 text-xs font-bold text-accent uppercase tracking-widest mb-1">
                                                <Brain size={12} /> Subtext Analysis
                                            </div>
                                            <p className="text-accent/80 italic font-mono text-sm">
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
                            <h4 className="text-sm font-bold text-text-muted uppercase tracking-widest flex items-center gap-2">
                                <Target size={16} /> Tactical Options
                            </h4>

                            {/* Turn Indicator / X-Ray Status */}
                            <div className={clsx(
                                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border",
                                state.turnComplete
                                    ? "bg-accent/20 text-accent border-accent/50 shadow-[0_0_15px_rgba(99,102,241,0.3)] animate-pulse"
                                    : "bg-white/5 text-text-muted border-border-subtle"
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
                            ) : activeTacticOption && !state.turnComplete ? (
                                // Active Production: Word Builder
                                <div className="col-span-1 md:col-span-3 bg-bg-surface p-6 rounded-2xl border border-border-default space-y-6">
                                    <div className="flex justify-between items-center mb-2">
                                        <button onClick={() => setActiveTacticOption(null)} className="text-xs text-text-muted hover:text-white transition-colors">
                                            ← Reselect Tactic
                                        </button>
                                        <div className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                                            <Brain size={14} /> Active Production
                                        </div>
                                    </div>

                                    <div className="text-center space-y-2">
                                        <h4 className="text-sm font-bold text-text-muted uppercase tracking-widest">Translate your intent</h4>
                                        <p className="text-xl md:text-2xl text-text-primary italic font-serif text-center max-w-lg mx-auto leading-relaxed">
                                            "{activeTacticOption.label}"
                                        </p>
                                    </div>

                                    {/* Selected Words Area */}
                                    <div className="min-h-[60px] p-4 bg-bg-elevated rounded-xl border border-border-subtle flex flex-wrap gap-2 items-center justify-center shadow-inner">
                                        {selectedWords.length === 0 && (
                                            <span className="text-text-muted italic text-sm">Select words below to build the phrase...</span>
                                        )}
                                        {selectedWords.map((word, i) => (
                                            <button
                                                key={i}
                                                onClick={() => handleWordDeselect(word, i)}
                                                className="px-4 py-2 bg-primary text-text-primary rounded-xl font-bold font-serif text-lg shadow-sm hover:scale-95 transition-transform"
                                            >
                                                {word}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Jumbled Words Area */}
                                    <div className="flex flex-wrap gap-2 justify-center pt-4 border-t border-border-subtle">
                                        {jumbledWords.map((word, i) => (
                                            <button
                                                key={i}
                                                onClick={() => handleWordSelect(word, i)}
                                                className="px-4 py-2 bg-bg-elevated hover:bg-bg-elevated-hover text-text-secondary border border-border-default rounded-xl shadow-sm hover:scale-105 active:scale-95 transition-all text-lg font-serif"
                                            >
                                                {word}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="flex justify-between items-center pt-4">
                                        <button
                                            onClick={handleRevealSolution}
                                            className="text-text-muted hover:text-white transition-colors flex items-center gap-2 text-sm font-medium"
                                        >
                                            <Eye size={16} /> Reveal Solution
                                        </button>
                                        <button
                                            disabled={jumbledWords.length > 0}
                                            onClick={handleWordSubmit}
                                            className="px-8 py-3 bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-text-primary font-bold rounded-xl transition-all shadow-md flex items-center gap-2"
                                        >
                                            <Shield size={18} /> Fire Tactic
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                currentTurn?.options?.map((option) => {
                                    const isSelected = currentTurn.selected_option_id === option.id;
                                    const showDetails = state.turnComplete;

                                    return (
                                        <button
                                            key={option.id}
                                            onClick={() => !state.turnComplete && onInitialTacticSelect(option)}
                                            disabled={!!state.turnComplete && !isSelected}
                                            className={clsx(
                                                "relative p-5 rounded-xl text-left border transition-all duration-300 flex flex-col h-full group",
                                                getOptionStyles(option.category, isSelected, !!showDetails),
                                                !showDetails && !isSelected ? "opacity-50 grayscale" : ""
                                            )}
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                {showDetails ? (
                                                    <span className={clsx(
                                                        "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded animate-in zoom-in duration-300",
                                                        getCategoryBadgeStyles(option.category)
                                                    )}>
                                                        {option.category}
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded bg-white/5 text-text-muted border border-border-subtle">
                                                        ???
                                                    </span>
                                                )}

                                                {isSelected && <CheckCircle className={showDetails ? getCategoryBadgeStyles(option.category).split(" ")[1] : "text-text-muted"} size={18} />}
                                            </div>

                                            {showDetails ? (
                                                <h5 className="font-bold text-text-primary mb-1 animate-in fade-in slide-in-from-bottom-2">
                                                    {option.label}
                                                </h5>
                                            ) : (
                                                <h5 className="font-bold text-text-muted mb-1 blur-[2px] select-none group-hover:blur-sm transition-all">
                                                    Hidden Archetype
                                                </h5>
                                            )}

                                            <div className="mb-4 flex-1">
                                                <p className={clsx("text-sm italic", showDetails ? "text-text-secondary" : "text-text-primary font-medium text-lg")}>
                                                    "{option.label}"
                                                </p>
                                                {/* Option Translation (Reveal Mode) */}
                                                {showDetails && option.translation && (
                                                    <p className="mt-1 text-xs text-text-muted italic border-l-2 border-border-default pl-2">
                                                        {option.translation}
                                                    </p>
                                                )}
                                            </div>

                                            {showDetails && isSelected && (
                                                <div className="pt-3 border-t border-border-default mt-auto text-xs space-y-2 animate-in fade-in zoom-in duration-500">
                                                    <div className="text-text-muted">
                                                        <span className="font-bold text-text-secondary">Logic:</span> {option.logic_x_ray}
                                                    </div>
                                                    <div className={clsx(
                                                        "font-mono font-bold flex justify-between items-center",
                                                        (option.score_impact?.pragmatic || 0) > 1 ? "text-success" : (option.score_impact?.pragmatic || 0) === 1 ? "text-warning" : "text-error"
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
                                    className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-success transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(52,211,153,0.5)] transform hover:scale-105"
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
            <div className="bg-bg-elevated border-t border-border-default p-4 relative z-20">
                <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
                    <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest hidden md:block">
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
                                                hasVisited ? "bg-bg-elevated text-text-primary hover:bg-bg-surface" :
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
                        className="text-text-muted hover:text-white transition-colors p-2"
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
