// MissionIntelPanel - Left panel showing mission objectives, AI persona, native hacks, and tension

import React from 'react';
import { clsx } from 'clsx';
import { Target, User, Activity, Circle, AlertTriangle, Brain, Settings, Volume2, VolumeX, RefreshCw, Check, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { type RoleplayScenario } from '../../lib/presetScenarios';
import { SOCIAL_SIM_ARCHETYPES } from '../../lib/prompts';

interface MissionIntelPanelProps {
    scenario: RoleplayScenario | null;
    mode: 'standard' | 'stress' | 'social_sim';
    stressContext?: any;
    latestFeedback?: any;
    messageCount: number;
    completedObjectives?: number[];
    onToggleVoice: () => void;
    isVoiceEnabled: boolean;
    onReset: () => void;
    onOpenSettings: () => void;
    onBack?: () => void;
}

const MissionIntelPanel: React.FC<MissionIntelPanelProps> = ({
    scenario,
    mode,
    latestFeedback,
    messageCount,
    completedObjectives = [],
    onToggleVoice,
    isVoiceEnabled,
    onReset,
    onOpenSettings,
    onBack
}) => {
    if (!scenario) {
        return (
            <div className="h-full flex items-center justify-center text-text-muted">
                <div className="text-center">
                    <Brain size={32} className="mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No mission selected</p>
                </div>
            </div>
        );
    }

    // Extract data from different scenario types
    const scenarioName = scenario.scenario_name;
    const aiPersona = scenario.ai_persona;
    const openingLine = scenario.opening_line;

    // Get objectives based on scenario type
    const getObjectives = () => {
        const objectives: { text: string; type: 'primary' | 'secondary' | 'hidden' }[] = [];

        if ('context' in scenario && typeof scenario.context === 'object') {
            // Stress mode scenario
            objectives.push({ text: scenario.context.objective, type: 'primary' });
        }
        if ('user_goal' in scenario) {
            // Standard/SocialSim scenario
            objectives.push({ text: scenario.user_goal, type: 'primary' });
        }
        if ('success_criteria' in scenario && Array.isArray(scenario.success_criteria)) {
            scenario.success_criteria.forEach((c: any) => {
                const text = typeof c === 'string' ? c : (c.requirement || c.metric || JSON.stringify(c));
                objectives.push({ text, type: 'secondary' });
            });
        }

        // Add default objectives if none
        if (objectives.length === 0) {
            objectives.push({ text: 'Complete the conversation successfully', type: 'primary' });
        }

        return objectives;
    };



    // Get archetype for social sim
    const getArchetype = () => {
        if ('archetype' in scenario) {
            return SOCIAL_SIM_ARCHETYPES.find(a => a.id === scenario.archetype);
        }
        return null;
    };

    // Calculate tension level (0-100)
    const getTensionLevel = () => {
        // Social Sim Mode: Use explicit aggression intensity (0-10)
        if (mode === 'social_sim' && latestFeedback?.turn_analysis?.ai_aggression_intensity !== undefined) {
            return Math.min(100, Math.max(0, latestFeedback.turn_analysis.ai_aggression_intensity * 10));
        }

        if (latestFeedback?.sentiment_score !== undefined) {
            // Convert sentiment (-5 to 5) to tension (0-100)
            // Negative sentiment = high tension
            return Math.max(0, Math.min(100, 50 - (latestFeedback.sentiment_score * 10)));
        }
        // Default based on message count
        return Math.min(100, messageCount * 5);
    };

    const objectives = 'objectives' in scenario ? (scenario.objectives || []) : getObjectives();
    const archetype = getArchetype();
    const tensionLevel = getTensionLevel();

    // Tension color
    const tensionColor = tensionLevel > 70 ? 'red' : tensionLevel > 40 ? 'amber' : 'emerald';

    return (
        <div className="h-full flex flex-col gap-4 overflow-y-auto custom-scrollbar p-1 pr-2">
            {/* Mission Header */}
            <div className="bg-bg-surface p-4 rounded-2xl border border-border-default">
                <div className="flex items-center gap-2 mb-2">
                    <div className={clsx(
                        "p-2 rounded-lg",
                        mode === 'standard' && "bg-blue-500/20 text-blue-400",
                        mode === 'stress' && "bg-red-500/20 text-red-400",
                        mode === 'social_sim' && "bg-purple-500/20 text-purple-400"
                    )}>
                        {mode === 'standard' && '😊'}
                        {mode === 'stress' && '⚡'}
                        {mode === 'social_sim' && '🧠'}
                    </div>
                    <div>
                        <h2 className="font-bold text-text-primary text-sm">{scenarioName}</h2>
                        <p className="text-[10px] text-text-muted uppercase tracking-wider">
                            {mode.replace('_', ' ')} Mode
                        </p>
                    </div>
                </div>
            </div>

            {/* Mission Controls */}
            <div className="bg-bg-surface p-3 rounded-2xl border border-border-default flex flex-col gap-2">
                {/* Back & Settings Row */}
                <div className="flex gap-2">
                    <button
                        onClick={onBack}
                        className="p-2 rounded-lg bg-bg-elevated hover:bg-bg-surface border border-border-default hover:border-border-strong flex items-center justify-center text-text-muted hover:text-text-primary transition-all"
                        title="Back to Scenarios"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <button
                        onClick={onOpenSettings}
                        className="flex-1 py-2 rounded-lg bg-bg-elevated hover:bg-bg-surface border border-border-default hover:border-border-strong flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-text-secondary hover:text-text-primary transition-all"
                    >
                        <Settings size={14} /> Settings
                    </button>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={onToggleVoice}
                        className={clsx(
                            "flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-all border",
                            isVoiceEnabled
                                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                                : "bg-bg-elevated text-text-muted border-border-default hover:bg-bg-surface hover:text-text-secondary"
                        )}
                        title={isVoiceEnabled ? "Voice Mode ON" : "Voice Mode OFF"}
                    >
                        {isVoiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                        <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Voice</span>
                    </button>
                    <button
                        onClick={onReset}
                        className="flex-1 py-2 rounded-lg bg-bg-elevated hover:bg-bg-surface border border-border-default hover:border-border-strong flex items-center justify-center gap-2 text-text-muted hover:text-text-primary transition-all"
                        title="Reset Mission"
                    >
                        <RefreshCw size={16} />
                        <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Reset</span>
                    </button>
                </div>
            </div>

            {/* Objectives - Checklist Style */}
            <div className="glass-panel p-4 rounded-2xl border border-white/10">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Target size={12} /> Mission Objectives
                </h3>
                <div className="space-y-2">
                    {objectives.map((objText: any, idx: number) => {
                        const isCompleted = completedObjectives.includes(idx);
                        const text = typeof objText === 'string' ? objText : objText.text;

                        return (
                            <div
                                key={idx}
                                className={clsx(
                                    "flex items-start gap-3 p-3 rounded-lg border transition-all duration-300",
                                    isCompleted
                                        ? "bg-primary/10 border-primary/20"
                                        : "bg-bg-elevated border-border-default"
                                )}
                            >
                                <div className={clsx(
                                    "mt-0.5 rounded-full p-0.5 transition-colors",
                                    isCompleted ? "bg-primary/20 text-primary" : "text-text-disabled bg-bg-elevated"
                                )}>
                                    {isCompleted ? <Check size={12} strokeWidth={3} /> : <Circle size={12} strokeWidth={2} />}
                                </div>
                                <div>
                                    <p className={clsx(
                                        "text-sm leading-tight transition-colors",
                                        isCompleted ? "text-primary line-through opacity-70" : "text-text-primary"
                                    )}>{text}</p>
                                </div>
                            </div>
                        );
                    })}
                    {objectives.length === 0 && (
                        <p className="text-xs text-text-muted italic">No specific objectives tracked.</p>
                    )}
                </div>
            </div>

            {/* AI Persona */}
            <div className="bg-bg-surface p-4 rounded-2xl border border-border-default">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-3 flex items-center gap-2">
                    <User size={12} /> AI Persona
                </h3>
                <div className={clsx(
                    "p-3 rounded-xl border",
                    mode === 'stress' && "bg-red-500/5 border-red-500/20",
                    mode === 'social_sim' && "bg-purple-500/5 border-purple-500/20",
                    mode === 'standard' && "bg-blue-500/5 border-blue-500/20"
                )}>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-bg-elevated border-2 border-border-default flex items-center justify-center text-lg font-bold text-text-muted">
                            {archetype?.icon || aiPersona.name.substring(0, 1).toUpperCase()}
                        </div>
                        <div>
                            <div className="font-bold text-text-primary">{aiPersona.name}</div>
                            <div className="text-xs text-text-muted">
                                {'disposition' in aiPersona && aiPersona.disposition}
                                {'personality' in aiPersona && aiPersona.personality}
                                {archetype && archetype.name}
                            </div>
                        </div>
                    </div>

                    {/* Trigger phrases if available */}
                    {'trigger_phrases' in aiPersona && aiPersona.trigger_phrases.length > 0 && (
                        <div className="space-y-1 mt-3 pt-3 border-t border-border-default">
                            <p className="text-[10px] text-text-muted uppercase tracking-wider">Triggers</p>
                            {aiPersona.trigger_phrases.slice(0, 2).map((phrase: string, idx: number) => (
                                <div key={idx} className="flex items-center gap-2 text-xs">
                                    <AlertTriangle size={10} className="text-red-400" />
                                    <span className="text-red-300">"{phrase}"</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Opening line hint */}
                    <div className="mt-3 pt-3 border-t border-border-default">
                        <p className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Will Start With</p>
                        <p className="text-xs text-text-secondary italic line-clamp-2">"{openingLine}"</p>
                    </div>
                </div>
            </div>

            {/* Tension Meter */}
            <div className="bg-bg-surface p-4 rounded-2xl border border-border-default">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Activity size={12} /> Tension Level
                </h3>
                <div className="relative">
                    <div className="h-3 bg-bg-elevated rounded-full overflow-hidden">
                        <motion.div
                            className={clsx(
                                "h-full rounded-full",
                                tensionColor === 'emerald' && "bg-gradient-to-r from-emerald-600 to-emerald-400",
                                tensionColor === 'amber' && "bg-gradient-to-r from-amber-600 to-amber-400",
                                tensionColor === 'red' && "bg-gradient-to-r from-red-600 to-red-400"
                            )}
                            initial={{ width: 0 }}
                            animate={{ width: `${tensionLevel}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                        />
                    </div>
                    <div className="flex justify-between mt-2">
                        <span className={clsx(
                            "text-xs font-bold",
                            tensionColor === 'emerald' && "text-emerald-400",
                            tensionColor === 'amber' && "text-amber-400",
                            tensionColor === 'red' && "text-red-400"
                        )}>
                            {tensionLevel < 30 && "Calm"}
                            {tensionLevel >= 30 && tensionLevel < 60 && "Tense"}
                            {tensionLevel >= 60 && tensionLevel < 80 && "Escalating"}
                            {tensionLevel >= 80 && "Critical"}
                        </span>
                        <span className="text-xs text-text-muted">{tensionLevel}%</span>
                    </div>
                </div>
            </div>



            {/* Persona Sync (if available) */}
            {latestFeedback?.persona_sync_score !== undefined && (
                <div className="bg-bg-surface p-4 rounded-2xl border border-purple-500/20">
                    <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Brain size={12} /> Persona Sync
                    </h3>
                    <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-bg-elevated rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-gradient-to-r from-purple-600 to-purple-400 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${latestFeedback.persona_sync_score}%` }}
                            />
                        </div>
                        <span className="text-sm font-bold text-purple-400">
                            {latestFeedback.persona_sync_score}%
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MissionIntelPanel;
