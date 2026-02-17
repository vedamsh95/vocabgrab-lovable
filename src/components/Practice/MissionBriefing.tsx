// MissionBriefing - Pre-chat screen for mode/scenario selection

import React, { useState, useMemo } from 'react';
import { clsx } from 'clsx';
import { Sparkles, Play, Settings, Edit2, ChevronDown } from 'lucide-react';
import ModeSelector, { type RoleplayMode } from './ModeSelector';
import { getPresetsByMode, type RoleplayScenario } from '../../lib/presetScenarios';
import { SOCIAL_SIM_ARCHETYPES, SUPPORTED_LANGUAGES, SUPPORTED_NATIVE_LANGUAGES } from '../../lib/prompts';
import { type SocialSimDifficulty } from '../../types/behavioral_forensics';

interface MissionBriefingProps {
    targetLanguage: string;
    nativeLanguage: string;
    onLanguageChange: (lang: string) => void;
    onNativeLanguageChange: (lang: string) => void;
    onStartMission: (scenario: RoleplayScenario, mode: RoleplayMode, difficulty?: SocialSimDifficulty) => void;
    onOpenSettings: () => void;
    onOpenGenerate: (mode: RoleplayMode) => void;
}

const MissionBriefing: React.FC<MissionBriefingProps> = ({
    targetLanguage,
    nativeLanguage,
    onLanguageChange,
    onNativeLanguageChange,
    onStartMission,
    onOpenSettings,
    onOpenGenerate
}) => {
    const [selectedMode, setSelectedMode] = useState<RoleplayMode>('standard');
    const [selectedScenario, setSelectedScenario] = useState<RoleplayScenario | null>(null);
    const [scenarioSource, setScenarioSource] = useState<'presets' | 'generate' | 'custom'>('presets');
    const [difficulty, setDifficulty] = useState<SocialSimDifficulty>('Intermediate');
    const [showSettings, setShowSettings] = useState(false);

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
            onStartMission(selectedScenario, selectedMode, difficulty);
        }
    };

    // Get archetype info for social_sim scenarios
    const getArchetypeInfo = (scenario: RoleplayScenario) => {
        if ('archetype' in scenario) {
            return SOCIAL_SIM_ARCHETYPES.find(a => a.id === scenario.archetype);
        }
        return null;
    };

    // Get current language labels for display
    const currentTargetLang = SUPPORTED_LANGUAGES.find(l => l.value === targetLanguage);
    const currentNativeLang = SUPPORTED_NATIVE_LANGUAGES.find(l => l.value === nativeLanguage);

    return (
        <div className="min-h-screen bg-bg-base text-text-primary p-4 md:p-8 overflow-y-auto">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <header className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-text-primary mb-2">
                            🎭 Roleplay Arena
                        </h1>
                        <p className="text-text-muted">
                            Choose your training mode and select a scenario
                        </p>
                    </div>
                    <button
                        onClick={onOpenSettings}
                        className="p-3 rounded-xl bg-bg-elevated hover:bg-bg-surface border border-border-default text-text-muted hover:text-text-primary transition-all"
                        title="Settings"
                    >
                        <Settings size={20} />
                    </button>
                </header>

                {/* Mode Selector */}
                <ModeSelector selectedMode={selectedMode} onModeChange={setSelectedMode} />

                {/* COMPACT SETTINGS PANEL */}
                <div className="mb-6 bg-bg-elevated rounded-2xl border border-border-default overflow-hidden">
                    {/* Settings Toggle Header */}
                    <button
                        onClick={() => setShowSettings(!showSettings)}
                        className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
                    >
                        <div className="flex items-center gap-4">
                            <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Settings</span>
                            <div className="flex items-center gap-3 text-sm">
                                <span className="px-2 py-1 rounded bg-primary-muted text-primary border border-primary-border font-bold">
                                    {difficulty}
                                </span>
                                <span className="px-2 py-1 rounded bg-info/10 text-info border border-info/20 font-bold">
                                    {currentTargetLang?.flag} {currentTargetLang?.label || targetLanguage}
                                </span>
                                <span className="px-2 py-1 rounded bg-secondary/10 text-secondary border border-secondary/20 font-bold">
                                    → {currentNativeLang?.label || nativeLanguage}
                                </span>
                            </div>
                        </div>
                        <ChevronDown
                            size={18}
                            className={clsx(
                                "text-text-muted transition-transform duration-200",
                                showSettings && "rotate-180"
                            )}
                        />
                    </button>

                    {/* Expanded Settings */}
                    {showSettings && (
                        <div className="px-4 pb-4 pt-2 border-t border-border-subtle space-y-4">
                            {/* Difficulty Row */}
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-bold text-text-muted uppercase tracking-wider w-20">Difficulty</span>
                                <div className="flex bg-bg-base/50 p-1 rounded-xl">
                                    {(['Beginner', 'Intermediate', 'Advanced', 'Elite'] as SocialSimDifficulty[]).map((level) => (
                                        <button
                                            key={level}
                                            onClick={() => setDifficulty(level)}
                                            className={clsx(
                                                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                                                difficulty === level
                                                    ? "bg-primary text-bg-base"
                                                    : "text-text-muted hover:text-text-primary"
                                            )}
                                        >
                                            {level}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Languages Row */}
                            <div className="flex items-center gap-3 flex-wrap">
                                <span className="text-xs font-bold text-text-muted uppercase tracking-wider w-20">Languages</span>

                                {/* Target Language */}
                                <div className="flex items-center gap-2 bg-bg-base/50 rounded-xl px-3 py-2">
                                    <span className="text-[10px] font-bold text-text-muted uppercase">Learning</span>
                                    <select
                                        value={targetLanguage}
                                        onChange={(e) => onLanguageChange(e.target.value)}
                                        className="bg-transparent text-text-primary text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded cursor-pointer [&>option]:bg-bg-surface"
                                    >
                                        {SUPPORTED_LANGUAGES.map(lang => (
                                            <option key={lang.value} value={lang.value}>
                                                {lang.flag} {lang.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <span className="text-text-disabled">→</span>

                                {/* Native Language */}
                                <div className="flex items-center gap-2 bg-bg-base/50 rounded-xl px-3 py-2">
                                    <span className="text-[10px] font-bold text-text-muted uppercase">Native</span>
                                    <select
                                        value={nativeLanguage}
                                        onChange={(e) => onNativeLanguageChange(e.target.value)}
                                        className="bg-transparent text-text-primary text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded cursor-pointer [&>option]:bg-bg-surface"
                                    >
                                        {SUPPORTED_NATIVE_LANGUAGES.map(lang => (
                                            <option key={lang.value} value={lang.value}>
                                                {lang.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Scenario Source Tabs */}
                <div className="flex gap-2 mb-6 p-1 bg-bg-elevated rounded-xl border border-border-default inline-flex">
                    <button
                        onClick={() => setScenarioSource('presets')}
                        className={clsx(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                            scenarioSource === 'presets'
                                ? "bg-bg-surface text-text-primary border border-border-strong"
                                : "text-text-muted hover:text-text-primary"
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
                                ? "bg-bg-surface text-text-primary border border-border-strong"
                                : "text-text-muted hover:text-text-primary"
                        )}
                    >
                        <Sparkles size={14} /> Generate
                    </button>
                    <button
                        onClick={() => setScenarioSource('custom')}
                        className={clsx(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                            scenarioSource === 'custom'
                                ? "bg-bg-surface text-text-primary border border-border-strong"
                                : "text-text-muted hover:text-text-primary"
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
                                            ? "border-primary/50 bg-primary-muted shadow-lg shadow-primary/20"
                                            : "border-border-default bg-bg-elevated hover:border-border-strong hover:bg-bg-surface"
                                    )}
                                >
                                    {/* Selected indicator */}
                                    {isSelected && (
                                        <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-primary animate-pulse" />
                                    )}

                                    {/* Title & Archetype */}
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg font-bold text-text-primary pr-4 leading-tight">
                                            {scenario.scenario_name}
                                        </h3>
                                        {archetype && (
                                            <span className="text-xl shrink-0">{archetype.icon}</span>
                                        )}
                                    </div>

                                    {/* Context/Description */}
                                    <p className="text-sm text-text-muted mb-3 line-clamp-2">
                                        {'context' in scenario && typeof scenario.context === 'string' && scenario.context}
                                        {'context' in scenario && typeof scenario.context === 'object' && scenario.context.the_conflict}
                                        {'social_context' in scenario && scenario.social_context}
                                    </p>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2">
                                        {'difficulty' in scenario && (
                                            <span className={clsx(
                                                "text-[10px] px-2 py-1 rounded border font-bold uppercase",
                                                scenario.difficulty === 'Beginner' && "bg-difficulty-beginner/10 text-difficulty-beginner border-difficulty-beginner/20",
                                                scenario.difficulty === 'Intermediate' && "bg-difficulty-intermediate/10 text-difficulty-intermediate border-difficulty-intermediate/20",
                                                scenario.difficulty === 'Advanced' && "bg-difficulty-advanced/10 text-difficulty-advanced border-difficulty-advanced/20",
                                                scenario.difficulty === 'Moderate' && "bg-difficulty-intermediate/10 text-difficulty-intermediate border-difficulty-intermediate/20",
                                                scenario.difficulty === 'Hard' && "bg-difficulty-advanced/10 text-difficulty-advanced border-difficulty-advanced/20",
                                                scenario.difficulty === 'Elite' && "bg-difficulty-elite/10 text-difficulty-elite border-difficulty-elite/20"
                                            )}>
                                                {scenario.difficulty}
                                            </span>
                                        )}
                                        {'stakes' in scenario && (
                                            <span className="text-[10px] px-2 py-1 rounded bg-roleplay/10 text-roleplay border border-roleplay/20 font-bold uppercase">
                                                {scenario.stakes} Stakes
                                            </span>
                                        )}
                                        {archetype && (
                                            <span className="text-[10px] px-2 py-1 rounded bg-bg-surface text-text-muted border border-border-default font-bold">
                                                {archetype.name}
                                            </span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Selected Scenario Preview */}
                {selectedScenario && scenarioSource === 'presets' && (
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-bg-surface border border-primary-border mb-8">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h2 className="text-2xl font-black text-text-primary mb-2">
                                    {selectedScenario.scenario_name}
                                </h2>
                                {'context' in selectedScenario && typeof selectedScenario.context === 'object' && (
                                    <p className="text-primary font-bold">
                                        🎯 {selectedScenario.context.objective}
                                    </p>
                                )}
                                {'user_goal' in selectedScenario && (
                                    <p className="text-primary font-bold">
                                        🎯 {selectedScenario.user_goal}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* AI Persona */}
                        <div className="flex items-center gap-4 p-4 bg-bg-base/50 rounded-xl mb-4">
                            <div className="w-14 h-14 rounded-full bg-bg-elevated border-2 border-border-default flex items-center justify-center text-xl font-bold text-text-muted">
                                {selectedScenario.ai_persona.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <div className="text-text-primary font-bold">{selectedScenario.ai_persona.name}</div>
                                <div className="text-text-muted text-sm">
                                    {'disposition' in selectedScenario.ai_persona && selectedScenario.ai_persona.disposition}
                                    {'personality' in selectedScenario.ai_persona && selectedScenario.ai_persona.personality}
                                    {'archetype_label' in selectedScenario.ai_persona && `${getArchetypeInfo(selectedScenario)?.icon} ${selectedScenario.ai_persona.archetype_label}`}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Start Button */}
                <button
                    onClick={handleStart}
                    disabled={!selectedScenario}
                    className={clsx(
                        "w-full py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all mb-6",
                        selectedScenario
                            ? "bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/40 hover:scale-[1.02]"
                            : "bg-bg-elevated text-text-muted cursor-not-allowed"
                    )}
                >
                    <Play size={24} />
                    START MISSION
                </button>

                {/* Language Info */}
                <p className="text-center text-text-muted text-sm">
                    Practicing in <span className="text-text-primary font-bold">{targetLanguage}</span>
                </p>
            </div>
        </div>
    );
};

export default MissionBriefing;
