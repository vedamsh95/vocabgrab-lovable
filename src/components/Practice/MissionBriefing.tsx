
import React, { useState } from 'react';
import { clsx } from 'clsx';
import { Zap, Brain, MessageCircle, Globe, Sparkles } from 'lucide-react';
import type { RoleplayScenario } from '../../lib/presetScenarios';
import { getPresetsByMode } from '../../lib/presetScenarios';
import type { SocialSimDifficulty } from '../../types/behavioral_forensics';
import type { RoleplayMode } from '../../hooks/useScenarioGenerator';
import ScenarioDetailsModal from './ScenarioDetailsModal';

interface MissionBriefingProps {
    targetLanguage: string;
    nativeLanguage: string;
    onLanguageChange: (lang: string) => void;
    onNativeLanguageChange: (lang: string) => void;
    onStartMission: (scenario: RoleplayScenario, mode: RoleplayMode, difficulty: SocialSimDifficulty) => void;
}

const MissionBriefing: React.FC<MissionBriefingProps> = ({
    targetLanguage,
    nativeLanguage,
    onLanguageChange,
    onNativeLanguageChange,
    onStartMission
}) => {
    const [selectedMode, setSelectedMode] = useState<RoleplayMode>('standard');
    const [detailsScenario, setDetailsScenario] = useState<RoleplayScenario | null>(null);
    const [difficulty, setDifficulty] = useState<SocialSimDifficulty>('Intermediate');

    const presets = getPresetsByMode(selectedMode);

    const handleScenarioClick = (scenario: RoleplayScenario) => {
        setDetailsScenario(scenario);
    };

    const handleStartFromModal = () => {
        if (detailsScenario) {
            onStartMission(detailsScenario, selectedMode, difficulty);
            setDetailsScenario(null);
        }
    };

    return (
        <div className="min-h-screen bg-bg-base text-text-primary p-4 md:p-8 overflow-y-auto pb-32">
            <div className="max-w-4xl mx-auto">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-2">
                            Mission Control
                        </h1>
                        <p className="text-text-secondary">
                            Select a scenario to begin your training.
                        </p>
                    </div>
                    {/* Settings Drawer Removed - Settings are now inline */}
                </div>

                {/* Mode Selection */}
                <div className="grid grid-cols-3 gap-3 mb-8 p-1.5 bg-bg-elevated rounded-2xl border border-gray-200 dark:border-white/5">
                    <button
                        onClick={() => setSelectedMode('standard')}
                        className={clsx(
                            "flex flex-col items-center gap-2 py-4 rounded-xl transition-all",
                            selectedMode === 'standard'
                                ? "bg-bg-surface text-blue-400 shadow-sm ring-1 ring-white/10"
                                : "text-text-muted hover:text-text-secondary hover:bg-black/5 dark:hover:bg-white/5"
                        )}
                    >
                        <MessageCircle size={24} />
                        <span className="font-bold text-sm">Standard</span>
                    </button>
                    <button
                        onClick={() => setSelectedMode('stress')}
                        className={clsx(
                            "flex flex-col items-center gap-2 py-4 rounded-xl transition-all",
                            selectedMode === 'stress'
                                ? "bg-bg-surface text-amber-400 shadow-sm ring-1 ring-white/10"
                                : "text-text-muted hover:text-text-secondary hover:bg-black/5 dark:hover:bg-white/5"
                        )}
                    >
                        <Zap size={24} />
                        <span className="font-bold text-sm">Stress Test</span>
                    </button>
                    <button
                        onClick={() => setSelectedMode('social_sim')}
                        className={clsx(
                            "flex flex-col items-center gap-2 py-4 rounded-xl transition-all",
                            selectedMode === 'social_sim'
                                ? "bg-bg-surface text-purple-400 shadow-sm ring-1 ring-white/10"
                                : "text-text-muted hover:text-text-secondary hover:bg-black/5 dark:hover:bg-white/5"
                        )}
                    >
                        <Brain size={24} />
                        <span className="font-bold text-sm">Social Sim</span>
                    </button>
                </div>

                {/* Settings Section (Inline) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Proficiency Selector */}
                    <div className="p-4 bg-bg-elevated rounded-2xl border border-gray-200 dark:border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                            <Sparkles size={18} className="text-primary" />
                            <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
                                Proficiency Level
                            </h3>
                        </div>
                        <div className="flex gap-2 p-1 bg-bg-base/50 rounded-xl">
                            {(['Beginner', 'Intermediate', 'Advanced', 'Elite'] as SocialSimDifficulty[]).map((level) => (
                                <button
                                    key={level}
                                    onClick={() => setDifficulty(level)}
                                    className={clsx(
                                        "flex-1 py-2 text-xs font-bold rounded-lg transition-all",
                                        difficulty === level
                                            ? "bg-bg-surface text-gray-900 dark:text-white shadow-sm ring-1 ring-white/10"
                                            : "text-text-muted hover:text-text-secondary hover:bg-black/5 dark:hover:bg-white/5"
                                    )}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                        <p className="mt-3 text-xs text-text-muted">
                            {difficulty === 'Beginner' && "Short sentences, simple words. (Max 8 words/reply)"}
                            {difficulty === 'Intermediate' && "Natural conversation. (Max 12 words/reply)"}
                            {difficulty === 'Advanced' && "Complex grammar, native speed. (Max 15 words/reply)"}
                            {difficulty === 'Elite' && "Full native fluency. No constraints."}
                        </p>
                    </div>

                    {/* Language Selector */}
                    <div className="p-4 bg-bg-elevated rounded-2xl border border-gray-200 dark:border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                            <Globe size={18} className="text-secondary" />
                            <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
                                Language Settings
                            </h3>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center bg-bg-base/50 p-2 px-3 rounded-lg border border-gray-200 dark:border-white/5">
                                <span className="text-xs text-text-muted">Target Language</span>
                                <select
                                    value={targetLanguage}
                                    onChange={(e) => onLanguageChange(e.target.value)}
                                    className="bg-transparent text-sm font-bold text-text-primary focus:outline-none text-right cursor-pointer"
                                >
                                    {['English', 'Spanish', 'French', 'German', 'Japanese', 'Chinese', 'Italian', 'Russian', 'Portuguese'].map(lang => (
                                        <option key={lang} value={lang} className="bg-bg-elevated">{lang}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-between items-center bg-bg-base/50 p-2 px-3 rounded-lg border border-gray-200 dark:border-white/5">
                                <span className="text-xs text-text-muted">Native Language</span>
                                <select
                                    value={nativeLanguage}
                                    onChange={(e) => onNativeLanguageChange(e.target.value)}
                                    className="bg-transparent text-sm font-bold text-text-primary focus:outline-none text-right cursor-pointer"
                                >
                                    {['English', 'Spanish', 'French', 'German', 'Japanese', 'Chinese'].map(lang => (
                                        <option key={lang} value={lang} className="bg-bg-elevated">{lang}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scenarios Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {presets.map((scenario) => (
                        <button
                            key={scenario.id}
                            onClick={() => handleScenarioClick(scenario)}
                            className="group relative p-1 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-black/5 to-transparent dark:from-white/5 dark:to-white/0 rounded-2xl border border-gray-200 dark:border-white/5 group-hover:border-primary/30 transition-colors" />
                            <div className="relative p-5 text-left h-full flex flex-col">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={clsx(
                                        "w-10 h-10 rounded-full flex items-center justify-center",
                                        selectedMode === 'stress' ? "bg-amber-500/10 text-amber-400" :
                                            selectedMode === 'social_sim' ? "bg-purple-500/10 text-purple-400" :
                                                "bg-blue-500/10 text-blue-400"
                                    )}>
                                        {selectedMode === 'stress' ? <Zap size={20} /> :
                                            selectedMode === 'social_sim' ? <Brain size={20} /> :
                                                <MessageCircle size={20} />}
                                    </div>
                                    <span className={clsx(
                                        "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border",
                                        selectedMode === 'stress' ? "border-amber-500/20 text-amber-400" :
                                            selectedMode === 'social_sim' ? "border-purple-500/20 text-purple-400" :
                                                "border-blue-500/20 text-blue-400"
                                    )}>
                                        {'difficulty' in scenario ? scenario.difficulty : 'stakes' in scenario ? scenario.stakes : 'Standard'}
                                    </span>
                                </div>

                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-primary transition-colors">
                                    {scenario.scenario_name}
                                </h3>
                                <p className="text-sm text-text-secondary line-clamp-2 leading-relaxed">
                                    {'context' in scenario
                                        ? (typeof scenario.context === 'string' ? scenario.context : scenario.context.the_conflict)
                                        : 'social_context' in scenario ? scenario.social_context : ''}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Scenario Details Modal */}
            <ScenarioDetailsModal
                isOpen={!!detailsScenario}
                onClose={() => setDetailsScenario(null)}
                scenario={detailsScenario}
                onStart={handleStartFromModal}
            />
        </div >
    );
};

export default MissionBriefing;
