// MissionIntelPanel - Left panel showing mission objectives, AI persona, native hacks, and tension

import React from 'react';
import { clsx } from 'clsx';
import { Target, User, Lightbulb, Activity, Circle, AlertTriangle, Brain } from 'lucide-react';
import { motion } from 'framer-motion';
import { type RoleplayScenario } from '../../lib/presetScenarios';
import { SOCIAL_SIM_ARCHETYPES } from '../../lib/prompts';

interface MissionIntelPanelProps {
    scenario: RoleplayScenario | null;
    mode: 'standard' | 'stress' | 'social_sim';
    stressContext?: any;
    latestFeedback?: {
        sentiment_score?: number;
        persona_sync_score?: number;
    };
    messageCount: number;
}

const MissionIntelPanel: React.FC<MissionIntelPanelProps> = ({
    scenario,
    mode,
    // stressContext - may be used for additional stress mode features
    latestFeedback,
    messageCount
}) => {
    if (!scenario) {
        return (
            <div className="h-full flex items-center justify-center text-slate-500">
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

    // Get native hacks
    const getNativeHacks = () => {
        if ('native_hacks' in scenario && Array.isArray(scenario.native_hacks)) {
            return scenario.native_hacks;
        }
        // Default hacks based on mode
        return [
            { phrase: "Es que...", effect: "Softens any request" },
            { phrase: "Mira, la verdad es que...", effect: "Shows understanding" },
            { phrase: "Si me permite...", effect: "Polite interruption" }
        ];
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
        if (latestFeedback?.sentiment_score !== undefined) {
            // Convert sentiment (-5 to 5) to tension (0-100)
            // Negative sentiment = high tension
            return Math.max(0, Math.min(100, 50 - (latestFeedback.sentiment_score * 10)));
        }
        // Default based on message count
        return Math.min(100, messageCount * 5);
    };

    const objectives = getObjectives();
    const nativeHacks = getNativeHacks();
    const archetype = getArchetype();
    const tensionLevel = getTensionLevel();

    // Tension color
    const tensionColor = tensionLevel > 70 ? 'red' : tensionLevel > 40 ? 'amber' : 'emerald';

    return (
        <div className="h-full flex flex-col gap-4 overflow-y-auto custom-scrollbar p-1 pr-2">
            {/* Mission Header */}
            <div className="glass-panel p-4 rounded-2xl border border-white/10">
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
                        <h2 className="font-bold text-white text-sm">{scenarioName}</h2>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                            {mode.replace('_', ' ')} Mode
                        </p>
                    </div>
                </div>
            </div>

            {/* Objectives */}
            <div className="glass-panel p-4 rounded-2xl border border-white/10">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Target size={12} /> Objectives
                </h3>
                <div className="space-y-2">
                    {objectives.map((obj, idx) => (
                        <div
                            key={idx}
                            className={clsx(
                                "flex items-start gap-2 p-2 rounded-lg",
                                obj.type === 'primary' && "bg-emerald-500/10 border border-emerald-500/20",
                                obj.type === 'secondary' && "bg-white/5 border border-white/5",
                                obj.type === 'hidden' && "bg-purple-500/10 border border-purple-500/20"
                            )}
                        >
                            <Circle size={14} className={clsx(
                                "shrink-0 mt-0.5",
                                obj.type === 'primary' && "text-emerald-400",
                                obj.type === 'secondary' && "text-slate-500",
                                obj.type === 'hidden' && "text-purple-400"
                            )} />
                            <div>
                                <p className="text-sm text-white leading-tight">{obj.text}</p>
                                {obj.type === 'hidden' && (
                                    <span className="text-[10px] text-purple-400">Hidden Objective</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* AI Persona */}
            <div className="glass-panel p-4 rounded-2xl border border-white/10">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <User size={12} /> AI Persona
                </h3>
                <div className={clsx(
                    "p-3 rounded-xl border",
                    mode === 'stress' && "bg-red-500/5 border-red-500/20",
                    mode === 'social_sim' && "bg-purple-500/5 border-purple-500/20",
                    mode === 'standard' && "bg-blue-500/5 border-blue-500/20"
                )}>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center text-lg font-bold text-slate-400">
                            {archetype?.icon || aiPersona.name.substring(0, 1).toUpperCase()}
                        </div>
                        <div>
                            <div className="font-bold text-white">{aiPersona.name}</div>
                            <div className="text-xs text-slate-400">
                                {'disposition' in aiPersona && aiPersona.disposition}
                                {'personality' in aiPersona && aiPersona.personality}
                                {archetype && archetype.name}
                            </div>
                        </div>
                    </div>

                    {/* Trigger phrases if available */}
                    {'trigger_phrases' in aiPersona && aiPersona.trigger_phrases.length > 0 && (
                        <div className="space-y-1 mt-3 pt-3 border-t border-white/5">
                            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Triggers</p>
                            {aiPersona.trigger_phrases.slice(0, 2).map((phrase: string, idx: number) => (
                                <div key={idx} className="flex items-center gap-2 text-xs">
                                    <AlertTriangle size={10} className="text-red-400" />
                                    <span className="text-red-300">"{phrase}"</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Opening line hint */}
                    <div className="mt-3 pt-3 border-t border-white/5">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Will Start With</p>
                        <p className="text-xs text-slate-400 italic line-clamp-2">"{openingLine}"</p>
                    </div>
                </div>
            </div>

            {/* Tension Meter */}
            <div className="glass-panel p-4 rounded-2xl border border-white/10">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Activity size={12} /> Tension Level
                </h3>
                <div className="relative">
                    <div className="h-3 bg-white/5 rounded-full overflow-hidden">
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
                        <span className="text-xs text-slate-500">{tensionLevel}%</span>
                    </div>
                </div>
            </div>

            {/* Native Hacks */}
            <div className="glass-panel p-4 rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Lightbulb size={12} /> Native Hacks
                </h3>
                <div className="space-y-2">
                    {nativeHacks.slice(0, 4).map((hack: any, idx: number) => (
                        <div key={idx} className="p-2 rounded-lg bg-black/20 border border-amber-500/10">
                            <p className="text-sm text-amber-300 font-medium">
                                "{typeof hack === 'string' ? hack : hack.phrase}"
                            </p>
                            {typeof hack === 'object' && hack.effect && (
                                <p className="text-[10px] text-amber-500/70 mt-1">{hack.effect}</p>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Persona Sync (if available) */}
            {latestFeedback?.persona_sync_score !== undefined && (
                <div className="glass-panel p-4 rounded-2xl border border-purple-500/20">
                    <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Brain size={12} /> Persona Sync
                    </h3>
                    <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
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
