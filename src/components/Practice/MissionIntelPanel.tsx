// MissionIntelPanel - Left panel showing mission objectives, AI persona, native hacks, and tension

import React from 'react';
import { clsx } from 'clsx';
import { Target, User, Activity, Circle, Brain, RefreshCw, Check, ArrowLeft, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { type RoleplayScenario } from '../../lib/presetScenarios';
import { SOCIAL_SIM_ARCHETYPES } from '../../lib/prompts';
import { type SocialSimDifficulty } from '../../types/behavioral_forensics';

interface MissionIntelPanelProps {
    scenario: RoleplayScenario | null;
    mode: 'standard' | 'stress' | 'social_sim';
    stressContext?: any;
    latestFeedback?: any;
    messageCount: number;
    completedObjectives?: number[];
    onToggleVoice?: () => void;
    isVoiceEnabled?: boolean;
    onReset?: () => void;
    onBack?: () => void;
    userProficiency?: SocialSimDifficulty;
}

const MissionIntelPanel: React.FC<MissionIntelPanelProps> = ({
    scenario,
    mode,
    latestFeedback,
    messageCount,
    completedObjectives = [],
    onBack,
    userProficiency = 'Intermediate'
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

    // Extract data
    const scenarioName = scenario.scenario_name;
    const aiPersona = scenario.ai_persona;
    const userRole = 'user_role' in scenario ? scenario.user_role : 'Learner';
    const userRoleDesc = 'user_role_description' in scenario ? scenario.user_role_description : null;

    // Get objectives
    const getObjectives = () => {
        const objectives: { text: string; type: 'primary' | 'secondary' | 'hidden' }[] = [];

        if ('context' in scenario && typeof scenario.context === 'object') {
            objectives.push({ text: scenario.context.objective, type: 'primary' });
        }
        if ('user_goal' in scenario) {
            objectives.push({ text: scenario.user_goal, type: 'primary' });
        }
        if ('success_criteria' in scenario && Array.isArray(scenario.success_criteria)) {
            scenario.success_criteria.forEach((c: any) => {
                const text = typeof c === 'string' ? c : (c.requirement || c.metric || JSON.stringify(c));
                objectives.push({ text, type: 'secondary' });
            });
        }

        if (objectives.length === 0) {
            objectives.push({ text: 'Complete the conversation successfully', type: 'primary' });
        }

        return objectives;
    };

    const getArchetype = () => {
        if ('archetype' in scenario) {
            return SOCIAL_SIM_ARCHETYPES.find(a => a.id === scenario.archetype);
        }
        return null;
    };

    const getTensionLevel = () => {
        if (mode === 'social_sim' && latestFeedback?.turn_analysis?.ai_aggression_intensity !== undefined) {
            return Math.min(100, Math.max(0, latestFeedback.turn_analysis.ai_aggression_intensity * 10));
        }
        if (latestFeedback?.sentiment_score !== undefined) {
            return Math.max(0, Math.min(100, 50 - (latestFeedback.sentiment_score * 10)));
        }
        return 0;
    };

    const objectives = 'objectives' in scenario ? (scenario.objectives || []) : getObjectives();
    const tension = getTensionLevel();
    const archetype = getArchetype();
    const tensionColor = tension > 70 ? 'red' : tension > 40 ? 'amber' : 'emerald';

    return (
        <div className="h-full bg-bg-elevated border-r border-white/5 flex flex-col relative">
            {/* Header / Top Bar */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between shrink-0 relative z-10 bg-bg-elevated/95 backdrop-blur-sm">
                <div className="flex items-center gap-3 min-w-0">
                    <div className={clsx(
                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg",
                        mode === 'stress' ? "bg-amber-500/20 text-amber-400" :
                            mode === 'social_sim' ? "bg-purple-500/20 text-purple-400" :
                                "bg-blue-500/20 text-blue-400"
                    )}>
                        {mode === 'stress' ? <Activity size={20} /> :
                            mode === 'social_sim' ? <Brain size={20} /> :
                                <User size={20} />}
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-sm font-bold text-white truncate">{scenarioName}</h2>
                        <div className="flex items-center gap-2 text-xs text-text-secondary truncate">
                            <span className="opacity-75">
                                {mode === 'stress' ? 'Stress Test' : mode === 'social_sim' ? 'Social Sim' : 'Standard'}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-white/20" />
                            <span className={clsx(
                                "font-bold",
                                mode === 'stress' ? "text-amber-400" : "text-blue-400"
                            )}>
                                {messageCount} turns
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    {onBack && (
                        <button onClick={onBack} className="xl:hidden p-2 text-text-secondary hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                            <ArrowLeft size={18} />
                        </button>
                    )}
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">

                {/* 1. SCENARIO CONTEXT */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-text-secondary uppercase tracking-wider">
                        <Target size={14} />
                        <span>Mission Parameters</span>
                    </div>

                    <div className="p-3 bg-bg-base/50 rounded-lg border border-white/5 space-y-3">
                        {/* User Role */}
                        <div className="flex gap-3">
                            <div className="w-1 h-full min-h-[2rem] rounded-full bg-blue-500/30 shrink-0" />
                            <div>
                                <span className="block text-xs font-bold text-blue-400 mb-0.5">YOUR ROLE</span>
                                <div className="text-sm font-bold text-text-primary">{userRole}</div>
                                {userRoleDesc && (
                                    <p className="text-xs text-text-secondary mt-1 italic">
                                        "{userRoleDesc}"
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Proficiency Level */}
                        <div className="flex gap-3">
                            <div className="w-1 h-full min-h-[2rem] rounded-full bg-emerald-500/30 shrink-0" />
                            <div>
                                <span className="block text-xs font-bold text-emerald-400 mb-0.5">PROFICIENCY</span>
                                <div className="text-sm font-bold text-text-primary">{userProficiency}</div>
                                <div className="text-[10px] text-text-muted mt-0.5">
                                    {userProficiency === 'Beginner' && "Max 8 words per AI reply"}
                                    {userProficiency === 'Intermediate' && "Max 12 words per AI reply"}
                                    {userProficiency === 'Advanced' && "Max 15 words per AI reply"}
                                    {userProficiency === 'Elite' && "No length constraints"}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. OBJECTIVES */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-text-secondary uppercase tracking-wider">
                        <Check size={14} />
                        <span>Objectives</span>
                    </div>
                    <div className="space-y-2">
                        {objectives.map((obj, i) => {
                            const isCompleted = completedObjectives.includes(i);
                            // If obj is object with text/type, extract text
                            const text = typeof obj === 'string' ? obj : obj.text;

                            return (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className={clsx(
                                        "p-3 rounded-lg border transition-all flex items-start gap-3",
                                        isCompleted
                                            ? "bg-emerald-500/10 border-emerald-500/30"
                                            : "bg-bg-base/30 border-white/5"
                                    )}
                                >
                                    <div className={clsx(
                                        "w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                                        isCompleted ? "bg-emerald-500 text-white" : "bg-white/10 text-white/30"
                                    )}>
                                        {isCompleted ? <Check size={12} /> : <Circle size={12} />}
                                    </div>
                                    <span className={clsx(
                                        "text-sm leading-relaxed",
                                        isCompleted ? "text-emerald-200 line-through opacity-75" : "text-text-secondary"
                                    )}>
                                        {text}
                                    </span>
                                </motion.div>
                            );
                        })}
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
                    </div>
                </div>

                {/* Tension Level */}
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
                                animate={{ width: `${tension}%` }}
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
                                {tension < 30 && "Calm"}
                                {tension >= 30 && tension < 60 && "Tense"}
                                {tension >= 60 && tension < 80 && "Escalating"}
                                {tension >= 80 && "Critical"}
                            </span>
                            <span className="text-xs text-text-muted">{tension}%</span>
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
                {/* Better Phrasing (Standard Mode) */}
                {mode === 'standard' && latestFeedback?.better_ways_to_say && latestFeedback.better_ways_to_say.length > 0 && (
                    <div className="bg-bg-surface p-4 rounded-2xl border border-orange-500/20">
                        <h3 className="text-xs font-bold text-orange-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <RefreshCw size={12} /> Better Phrasing
                        </h3>
                        <div className="space-y-2">
                            {latestFeedback.better_ways_to_say.map((phrase: string, i: number) => (
                                <div key={i} className="p-2 rounded-lg bg-bg-elevated border border-border-default text-xs text-text-secondary">
                                    {phrase}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default MissionIntelPanel;
