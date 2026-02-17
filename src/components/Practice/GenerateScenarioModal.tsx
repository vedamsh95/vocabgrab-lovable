// GenerateScenarioModal - Modal for AI scenario generation with mode-specific options

import React, { useState } from 'react';
import { clsx } from 'clsx';
import { X, Sparkles, RefreshCw, Play, Loader2 } from 'lucide-react';
import { SOCIAL_SIM_ARCHETYPES, type SocialSimArchetypeId } from '../../lib/prompts';
import { useScenarioGenerator, type RoleplayMode } from '../../hooks/useScenarioGenerator';
import type { StandardScenario, StressScenario, SocialSimScenario } from '../../lib/presetScenarios';
import { useUsageStore } from '../../store/useUsageStore';
import { UsageBadge } from '../Common/UsageBadge';
import { supabase } from '../../lib/auth';
import { useEffect } from 'react';

interface GenerateScenarioModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: RoleplayMode;
    targetLanguage: string;
    nativeLanguage: string;
    onScenarioReady: (scenario: StandardScenario | StressScenario | SocialSimScenario) => void;
}

const MODE_CONFIG = {
    standard: { emoji: '😊', name: 'Standard Mode', color: 'blue' },
    stress: { emoji: '⚡', name: 'Stress Mode', color: 'amber' },
    social_sim: { emoji: '🧠', name: 'Social Sim', color: 'purple' }
};

const GenerateScenarioModal: React.FC<GenerateScenarioModalProps> = ({
    isOpen,
    onClose,
    mode,
    targetLanguage,
    nativeLanguage,
    onScenarioReady
}) => {
    const [theme, setTheme] = useState('');
    const [intensity, setIntensity] = useState(5);
    const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
    const [archetype, setArchetype] = useState<SocialSimArchetypeId>('diplomat');
    const [socialContext, setSocialContext] = useState('workplace');
    const [stakes, setStakes] = useState<'Low' | 'Medium' | 'High' | 'Extreme'>('Medium');
    const [isAdmin, setIsAdmin] = useState(false);

    const { generateScenario, generatedScenario, loading, error, clearScenario } = useScenarioGenerator();
    const { isLimitReached, fetchUsage } = useUsageStore();

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setIsAdmin(!!session?.user?.user_metadata?.is_admin);
        });
        fetchUsage();
    }, []);

    const config = MODE_CONFIG[mode];

    const handleGenerate = async () => {
        await generateScenario({
            mode,
            targetLanguage,
            nativeLanguage,
            theme: theme || undefined,
            intensity,
            difficulty: mode === 'standard' ? difficulty : undefined,
            archetype: mode === 'social_sim' ? archetype : undefined,
            socialContext: mode === 'social_sim' ? socialContext : undefined,
            stakes // Pass stakes to generator
        });
    };

    const handleStart = () => {
        if (generatedScenario) {
            onScenarioReady(generatedScenario);
            onClose();
        }
    };

    const handleClose = () => {
        clearScenario();
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-bg-base/80 backdrop-blur-sm" onClick={handleClose} />

            {/* Modal */}
            <div className="relative bg-bg-elevated border border-white/10 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 bg-bg-elevated border-b border-white/10 p-6 flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">{config.emoji}</span>
                        <div>
                            <h2 className="text-xl font-bold text-white">Generate Scenario</h2>
                            <p className={clsx(
                                "text-xs font-bold uppercase tracking-wider",
                                config.color === 'blue' && "text-blue-400",
                                config.color === 'amber' && "text-amber-400",
                                config.color === 'purple' && "text-purple-400"
                            )}>
                                {config.name}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <UsageBadge feature="roleplay_scenarios" compact />
                        <button onClick={handleClose} className="p-2 rounded-full hover:bg-bg-elevated transition-colors">
                            <X size={20} className="text-slate-400" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Theme Input */}
                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">
                            Theme / Topic <span className="text-slate-500 font-normal">(optional)</span>
                        </label>
                        <input
                            type="text"
                            value={theme}
                            onChange={(e) => setTheme(e.target.value)}
                            placeholder={mode === 'stress' ? 'e.g., returning a defective product' : 'e.g., ordering coffee, meeting a friend'}
                            className="w-full bg-bg-elevated border border-border-default rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-primary"
                        />
                    </div>

                    {/* Intensity Slider */}
                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">
                            Intensity: <span className={clsx(
                                "font-mono",
                                intensity <= 3 && "text-green-400",
                                intensity > 3 && intensity <= 6 && "text-yellow-400",
                                intensity > 6 && "text-red-400"
                            )}>{intensity}/10</span>
                        </label>
                        <input
                            type="range"
                            min="1"
                            max="10"
                            value={intensity}
                            onChange={(e) => setIntensity(Number(e.target.value))}
                            className="w-full accent-white"
                        />
                        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                            <span>Relaxed</span>
                            <span>{mode === 'stress' ? 'Nuclear' : mode === 'social_sim' ? 'High Stakes' : 'Native Speed'}</span>
                        </div>
                    </div>

                    {/* Stakes Selector (New) */}
                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">Stakes / Pressure</label>
                        <div className="grid grid-cols-4 gap-2">
                            {(['Low', 'Medium', 'High', 'Extreme'] as const).map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setStakes(s)}
                                    className={clsx(
                                        "py-2 rounded-xl text-xs font-bold transition-all border",
                                        stakes === s
                                            ? "bg-red-500/20 border-red-500/50 text-red-400"
                                            : "bg-bg-elevated border-border-default text-text-secondary hover:bg-bg-surface"
                                    )}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Standard Mode: Difficulty */}
                    {mode === 'standard' && (
                        <div>
                            <label className="block text-sm font-bold text-slate-300 mb-2">Difficulty</label>
                            <div className="flex gap-2">
                                {(['Beginner', 'Intermediate', 'Advanced'] as const).map((d) => (
                                    <button
                                        key={d}
                                        onClick={() => setDifficulty(d)}
                                        className={clsx(
                                            "flex-1 py-2 px-3 rounded-xl text-sm font-bold transition-all border",
                                            difficulty === d
                                                ? "bg-blue-500/20 border-blue-500/50 text-blue-400"
                                                : "bg-bg-elevated border-border-default text-text-secondary hover:bg-bg-surface"
                                        )}
                                    >
                                        {d}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Social Sim: Archetype Selector */}
                    {mode === 'social_sim' && (
                        <>
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2">AI Archetype</label>
                                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2">
                                    {SOCIAL_SIM_ARCHETYPES.map((a) => (
                                        <button
                                            key={a.id}
                                            onClick={() => setArchetype(a.id)}
                                            className={clsx(
                                                "p-3 rounded-xl text-left transition-all border",
                                                archetype === a.id
                                                    ? "bg-purple-500/20 border-purple-500/50"
                                                    : "bg-bg-elevated border-border-default hover:bg-bg-surface"
                                            )}
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-lg">{a.icon}</span>
                                                <span className={clsx(
                                                    "text-sm font-bold",
                                                    archetype === a.id ? "text-purple-400" : "text-white"
                                                )}>
                                                    {a.name}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-slate-500 leading-tight">{a.description}</p>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-2">Social Context</label>
                                <select
                                    value={socialContext}
                                    onChange={(e) => setSocialContext(e.target.value)}
                                    className="w-full bg-bg-elevated border border-border-default rounded-xl px-4 py-3 text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-primary"
                                >
                                    <option value="workplace">Workplace</option>
                                    <option value="family">Family</option>
                                    <option value="service_industry">Service Industry</option>
                                    <option value="dating">Dating / Romantic</option>
                                    <option value="neighbors">Neighbors</option>
                                    <option value="professional">Professional Network</option>
                                </select>
                            </div>
                        </>
                    )}

                    {/* Generate Button */}
                    <button
                        onClick={handleGenerate}
                        disabled={loading || (!isAdmin && isLimitReached('roleplay_scenarios'))}
                        className={clsx(
                            "w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all",
                            (loading || (!isAdmin && isLimitReached('roleplay_scenarios')))
                                ? "bg-bg-elevated text-text-muted cursor-not-allowed"
                                : config.color === 'blue' && "bg-blue-600 hover:bg-blue-500 text-white",
                            !loading && !isLimitReached('roleplay_scenarios') && config.color === 'amber' && "bg-amber-600 hover:bg-amber-500 text-white",
                            !loading && !isLimitReached('roleplay_scenarios') && config.color === 'purple' && "bg-purple-600 hover:bg-purple-500 text-white"
                        )}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={20} className="animate-spin" />
                                Generating...
                            </>
                        ) : (!isAdmin && isLimitReached('roleplay_scenarios')) ? (
                            <>
                                <X size={20} />
                                Weekly Limit Reached
                            </>
                        ) : (
                            <>
                                <Sparkles size={20} />
                                Generate Scenario
                            </>
                        )}
                    </button>

                    {/* Error */}
                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Generated Scenario Preview */}
                    {generatedScenario && (
                        <div className="p-5 bg-gradient-to-br from-emerald-900/20 to-slate-900/20 border border-emerald-500/30 rounded-2xl animate-in fade-in zoom-in-95">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="text-xl">🎬</span>
                                <h3 className="text-lg font-bold text-white">{generatedScenario.scenario_name}</h3>
                            </div>

                            {'context' in generatedScenario && typeof generatedScenario.context === 'string' && (
                                <p className="text-slate-400 text-sm mb-3">{generatedScenario.context}</p>
                            )}

                            {'context' in generatedScenario && typeof generatedScenario.context === 'object' && (
                                <div className="space-y-2 mb-3">
                                    <p className="text-slate-400 text-sm"><span className="text-slate-500">Location:</span> {generatedScenario.context.location}</p>
                                    <p className="text-slate-400 text-sm"><span className="text-slate-500">Conflict:</span> {generatedScenario.context.the_conflict}</p>
                                </div>
                            )}

                            {'social_context' in generatedScenario && (
                                <p className="text-slate-400 text-sm mb-3">{generatedScenario.social_context}</p>
                            )}

                            <div className="flex items-center gap-3 mb-4 p-3 bg-bg-elevated rounded-xl">
                                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold text-sm">
                                    {generatedScenario.ai_persona.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <div className="text-white font-bold text-sm">{generatedScenario.ai_persona.name}</div>
                                    <div className="text-slate-500 text-xs">
                                        {'disposition' in generatedScenario.ai_persona && generatedScenario.ai_persona.disposition}
                                        {'personality' in generatedScenario.ai_persona && generatedScenario.ai_persona.personality}
                                        {'archetype_label' in generatedScenario.ai_persona && generatedScenario.ai_persona.archetype_label}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleGenerate}
                                    disabled={loading}
                                    className="flex-1 py-3 px-4 bg-bg-elevated hover:bg-bg-surface text-text-primary rounded-xl font-bold flex items-center justify-center gap-2 transition-all border border-border-default"
                                >
                                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                                    Regenerate
                                </button>
                                <button
                                    onClick={handleStart}
                                    className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                                >
                                    <Play size={16} />
                                    Start Mission
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GenerateScenarioModal;
