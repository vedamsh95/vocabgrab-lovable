// MissionBriefing - Pre-chat screen for mode/scenario selection

import React, { useState, useMemo } from 'react';
import { clsx } from 'clsx';
import { Sparkles, Play, Settings, Edit2 } from 'lucide-react';
import ModeSelector, { type RoleplayMode } from './ModeSelector';
import { getPresetsByMode, type RoleplayScenario } from '../../lib/presetScenarios';
import { SOCIAL_SIM_ARCHETYPES } from '../../lib/prompts';

interface MissionBriefingProps {
    targetLanguage: string;
    nativeLanguage: string;
    onStartMission: (scenario: RoleplayScenario, mode: RoleplayMode) => void;
    onOpenSettings: () => void;
    onOpenGenerate: (mode: RoleplayMode) => void;
}

const MissionBriefing: React.FC<MissionBriefingProps> = ({
    targetLanguage,
    // nativeLanguage - reserved for future use with translations
    onStartMission,
    onOpenSettings,
    onOpenGenerate
}) => {
    const [selectedMode, setSelectedMode] = useState<RoleplayMode>('standard');
    const [selectedScenario, setSelectedScenario] = useState<RoleplayScenario | null>(null);
    const [scenarioSource, setScenarioSource] = useState<'presets' | 'generate' | 'custom'>('presets');

    // Get presets for current mode
    const presets = useMemo(() => getPresetsByMode(selectedMode), [selectedMode]);

    // Auto-select first preset when mode changes
    React.useEffect(() => {
        if (presets.length > 0) {
            setSelectedScenario(presets[0]);
        }
    }, [presets]);

    const handleStart = () => {
        if (selectedScenario) {
            onStartMission(selectedScenario, selectedMode);
        }
    };

    // Get archetype info for social_sim scenarios
    const getArchetypeInfo = (scenario: RoleplayScenario) => {
        if ('archetype' in scenario) {
            return SOCIAL_SIM_ARCHETYPES.find(a => a.id === scenario.archetype);
        }
        return null;
    };

    return (
        <div className="min-h-screen bg-[#0a0c14] text-white p-4 md:p-8 overflow-y-auto">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <header className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-white mb-2">
                            🎭 Roleplay Arena
                        </h1>
                        <p className="text-slate-400">
                            Choose your training mode and select a scenario
                        </p>
                    </div>
                    <button
                        onClick={onOpenSettings}
                        className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-all"
                        title="Settings"
                    >
                        <Settings size={20} />
                    </button>
                </header>

                {/* Mode Selector */}
                <ModeSelector selectedMode={selectedMode} onModeChange={setSelectedMode} />

                {/* Scenario Source Tabs */}
                <div className="flex gap-2 mb-6 p-1 bg-white/5 rounded-xl border border-white/10 inline-flex">
                    <button
                        onClick={() => setScenarioSource('presets')}
                        className={clsx(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                            scenarioSource === 'presets'
                                ? "bg-white/10 text-white"
                                : "text-slate-400 hover:text-white"
                        )}
                    >
                        📋 Presets
                    </button>
                    <button
                        onClick={() => {
                            setScenarioSource('generate');
                            onOpenGenerate(selectedMode);
                        }}
                        className={clsx(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                            scenarioSource === 'generate'
                                ? "bg-white/10 text-white"
                                : "text-slate-400 hover:text-white"
                        )}
                    >
                        <Sparkles size={14} /> Generate
                    </button>
                    <button
                        onClick={() => setScenarioSource('custom')}
                        className={clsx(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                            scenarioSource === 'custom'
                                ? "bg-white/10 text-white"
                                : "text-slate-400 hover:text-white"
                        )}
                    >
                        <Edit2 size={14} /> Custom
                    </button>
                </div>

                {/* Scenario Grid */}
                {scenarioSource === 'presets' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                        {presets.map((scenario) => {
                            const isSelected = selectedScenario?.id === scenario.id;
                            const archetype = getArchetypeInfo(scenario);

                            return (
                                <button
                                    key={scenario.id}
                                    onClick={() => setSelectedScenario(scenario)}
                                    className={clsx(
                                        "p-5 rounded-2xl border-2 text-left transition-all relative overflow-hidden group",
                                        isSelected
                                            ? "border-emerald-500/50 bg-emerald-500/10 shadow-lg shadow-emerald-900/20"
                                            : "border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10"
                                    )}
                                >
                                    {/* Selected indicator */}
                                    {isSelected && (
                                        <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                                    )}

                                    {/* Title & Archetype */}
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg font-bold text-white pr-4 leading-tight">
                                            {scenario.scenario_name}
                                        </h3>
                                        {archetype && (
                                            <span className="text-xl shrink-0">{archetype.icon}</span>
                                        )}
                                    </div>

                                    {/* Context/Description */}
                                    <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                                        {'context' in scenario && typeof scenario.context === 'string' && scenario.context}
                                        {'context' in scenario && typeof scenario.context === 'object' && scenario.context.the_conflict}
                                        {'social_context' in scenario && scenario.social_context}
                                    </p>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2">
                                        {'difficulty' in scenario && (
                                            <span className={clsx(
                                                "text-[10px] px-2 py-1 rounded border font-bold uppercase",
                                                scenario.difficulty === 'Beginner' && "bg-green-500/10 text-green-400 border-green-500/20",
                                                scenario.difficulty === 'Intermediate' && "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
                                                scenario.difficulty === 'Advanced' && "bg-orange-500/10 text-orange-400 border-orange-500/20",
                                                scenario.difficulty === 'Moderate' && "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
                                                scenario.difficulty === 'Hard' && "bg-orange-500/10 text-orange-400 border-orange-500/20",
                                                scenario.difficulty === 'Elite' && "bg-red-500/10 text-red-400 border-red-500/20"
                                            )}>
                                                {scenario.difficulty}
                                            </span>
                                        )}
                                        {'stakes' in scenario && (
                                            <span className="text-[10px] px-2 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold uppercase">
                                                {scenario.stakes} Stakes
                                            </span>
                                        )}
                                        {archetype && (
                                            <span className="text-[10px] px-2 py-1 rounded bg-white/5 text-slate-400 border border-white/10 font-bold">
                                                {archetype.name}
                                            </span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Custom Scenario Placeholder */}
                {scenarioSource === 'custom' && (
                    <div className="p-12 rounded-2xl border border-dashed border-white/20 bg-white/5 text-center mb-8">
                        <Edit2 size={48} className="mx-auto mb-4 text-slate-500" />
                        <h3 className="text-xl font-bold text-white mb-2">Custom Scenario</h3>
                        <p className="text-slate-400 mb-6">Create your own scenario with custom persona and context</p>
                        <button className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-white transition-all">
                            Coming Soon
                        </button>
                    </div>
                )}

                {/* Selected Scenario Preview */}
                {selectedScenario && scenarioSource === 'presets' && (
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-900/20 to-slate-900/20 border border-emerald-500/30 mb-8">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h2 className="text-2xl font-black text-white mb-2">
                                    {selectedScenario.scenario_name}
                                </h2>
                                {'context' in selectedScenario && typeof selectedScenario.context === 'object' && (
                                    <p className="text-emerald-400 font-bold">
                                        🎯 {selectedScenario.context.objective}
                                    </p>
                                )}
                                {'user_goal' in selectedScenario && (
                                    <p className="text-emerald-400 font-bold">
                                        🎯 {selectedScenario.user_goal}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* AI Persona */}
                        <div className="flex items-center gap-4 p-4 bg-black/30 rounded-xl mb-4">
                            <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center text-xl font-bold text-slate-400">
                                {selectedScenario.ai_persona.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <div className="text-white font-bold">{selectedScenario.ai_persona.name}</div>
                                <div className="text-slate-400 text-sm">
                                    {'disposition' in selectedScenario.ai_persona && selectedScenario.ai_persona.disposition}
                                    {'personality' in selectedScenario.ai_persona && selectedScenario.ai_persona.personality}
                                    {'archetype_label' in selectedScenario.ai_persona && `${getArchetypeInfo(selectedScenario)?.icon} ${selectedScenario.ai_persona.archetype_label}`}
                                </div>
                            </div>
                        </div>

                        {/* Opening Line Preview */}
                        <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Opening Line</div>
                            <p className="text-lg text-white font-medium italic">"{selectedScenario.opening_line}"</p>
                            <p className="text-sm text-slate-500 mt-1">{selectedScenario.opening_line_translation}</p>
                        </div>
                    </div>
                )}

                {/* Start Button */}
                <button
                    onClick={handleStart}
                    disabled={!selectedScenario}
                    className={clsx(
                        "w-full py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all",
                        selectedScenario
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/40 hover:scale-[1.02]"
                            : "bg-white/10 text-slate-500 cursor-not-allowed"
                    )}
                >
                    <Play size={24} />
                    START MISSION
                </button>

                {/* Language Info */}
                <p className="text-center text-slate-500 text-sm mt-4">
                    Practicing in <span className="text-white font-bold">{targetLanguage}</span>
                </p>
            </div>
        </div>
    );
};

export default MissionBriefing;
