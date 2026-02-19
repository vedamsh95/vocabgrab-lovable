import React from 'react';
import { clsx } from 'clsx';
import { X, Play, Target, User, Bot, MessageCircle, Brain, MapPin, Zap } from 'lucide-react';
import type { RoleplayScenario } from '../../lib/presetScenarios';

interface ScenarioDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    scenario: RoleplayScenario | null;
    onStart: () => void;
}

const ScenarioDetailsModal: React.FC<ScenarioDetailsModalProps> = ({
    isOpen,
    onClose,
    scenario,
    onStart
}) => {
    if (!isOpen || !scenario) return null;

    const getModeColor = (mode: string) => {
        switch (mode) {
            case 'stress': return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
            case 'social_sim': return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
            default: return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
        }
    };

    const getModeIcon = (mode: string) => {
        switch (mode) {
            case 'stress': return <Zap size={20} />;
            case 'social_sim': return <Brain size={20} />;
            default: return <MessageCircle size={20} />;
        }
    };

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case 'Advanced':
            case 'Elite':
            case 'High':
                return 'text-red-400 border-red-500/30 bg-red-500/10';
            case 'Intermediate':
            case 'Moderate':
            case 'Medium':
                return 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10';
            default:
                return 'text-green-400 border-green-500/30 bg-green-500/10';
        }
    };

    // Helper to extract context string safely
    const getContextText = () => {
        if ('context' in scenario) {
            return typeof scenario.context === 'string' ? scenario.context : scenario.context.the_conflict;
        }
        if ('social_context' in scenario) return scenario.social_context;
        return '';
    };

    const getLocation = () => {
        if ('context' in scenario && typeof scenario.context === 'object') {
            return scenario.context.location;
        }
        return null;
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-bg-base/90 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-bg-elevated border border-gray-200 dark:border-white/10 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="sticky top-0 bg-bg-elevated border-b border-gray-200 dark:border-white/10 p-6 flex items-center justify-between z-10">
                    <div className="flex items-center gap-4">
                        <div className={clsx("p-3 rounded-xl border", getModeColor(scenario.mode))}>
                            {getModeIcon(scenario.mode)}
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-tight">{scenario.scenario_name}</h2>
                            <div className="flex items-center gap-2 mt-1">
                                <span className={clsx("text-xs font-bold px-2 py-0.5 rounded border", getDifficultyColor('difficulty' in scenario ? scenario.difficulty : scenario.stakes))}>
                                    {'difficulty' in scenario ? scenario.difficulty : scenario.stakes}
                                </span>
                                <span className="text-gray-500 dark:text-slate-500 text-xs uppercase tracking-wider font-bold">
                                    • Intensity {scenario.intensity}/10
                                </span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Scenario Context */}
                    <div className="p-5 bg-bg-surface/50 rounded-2xl border border-gray-200 dark:border-white/5">
                        {getLocation() && (
                            <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
                                <MapPin size={12} />
                                {getLocation()}
                            </div>
                        )}
                        <p className="text-lg text-gray-900 dark:text-slate-200 leading-relaxed">
                            {getContextText()}
                        </p>
                    </div>

                    {/* Roles Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* User Role */}
                        <div className="p-5 bg-blue-500/5 border border-blue-500/20 rounded-2xl">
                            <div className="flex items-center gap-2 mb-3 text-blue-400">
                                <User size={20} />
                                <h3 className="font-bold uppercase tracking-wider text-sm">Your Role</h3>
                            </div>
                            <p className="text-gray-900 dark:text-white font-bold text-lg">{scenario.user_role}</p>
                            {'user_goal' in scenario && (
                                <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">{scenario.user_goal}</p>
                            )}
                        </div>

                        {/* AI Role */}
                        <div className="p-5 bg-purple-500/5 border border-purple-500/20 rounded-2xl">
                            <div className="flex items-center gap-2 mb-3 text-purple-400">
                                <Bot size={20} />
                                <h3 className="font-bold uppercase tracking-wider text-sm">AI Role</h3>
                            </div>
                            <p className="text-gray-900 dark:text-white font-bold text-lg">{scenario.ai_role}</p>
                            <p className="text-gray-600 dark:text-slate-400 text-sm mt-1">
                                {'disposition' in scenario.ai_persona
                                    ? scenario.ai_persona.disposition
                                    : 'personality' in scenario.ai_persona ? scenario.ai_persona.personality : ''}
                            </p>
                        </div>
                    </div>

                    {/* Objectives */}
                    <div>
                        <div className="flex items-center gap-2 mb-3 text-gray-600 dark:text-slate-300">
                            <Target size={20} />
                            <h3 className="font-bold uppercase tracking-wider text-sm">Mission Objectives</h3>
                        </div>
                        <div className="space-y-3">
                            {scenario.objectives.map((objective, idx) => (
                                <div key={idx} className="flex items-start gap-3 p-3 bg-bg-surface rounded-xl border border-gray-200 dark:border-white/5">
                                    <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400 mt-0.5 shrink-0">
                                        {idx + 1}
                                    </div>
                                    <span className="text-gray-900 dark:text-slate-300">{objective}</span>
                                </div>
                            ))}
                        </div>
                    </div>


                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-bg-elevated border-t border-gray-200 dark:border-white/10 p-6 z-10">
                    <button
                        onClick={onStart}
                        className={clsx(
                            "w-full py-4 rounded-xl font-black text-xl flex items-center justify-center gap-3 transition-all",
                            "bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.01]"
                        )}
                    >
                        <Play size={24} fill="currentColor" />
                        START MISSION
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ScenarioDetailsModal;
