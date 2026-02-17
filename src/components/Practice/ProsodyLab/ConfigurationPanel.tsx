
import React from 'react';
import { Activity, Settings2, RefreshCw } from 'lucide-react';
import type { AppSettings, Language, Difficulty, Topic, SpeakingPace } from './types';

interface ConfigurationPanelProps {
    settings: AppSettings;
    language: Language;
    setLanguage: (l: Language) => void;
    difficulty: Difficulty;
    setDifficulty: (d: Difficulty) => void;
    speakingPace: SpeakingPace;
    setSpeakingPace: (p: SpeakingPace) => void;
    topic: Topic;
    setTopic: (t: Topic) => void;
    customText: string;
    setCustomText: (t: string) => void;
    status: string;
    handleGeneratePhrase: () => void;
    hasService: boolean;
    onOpenSettings: () => void;
}

const ConfigurationPanel: React.FC<ConfigurationPanelProps> = ({
    settings,
    language,
    setLanguage,
    difficulty,
    setDifficulty,
    speakingPace,
    setSpeakingPace,
    topic,
    setTopic,
    customText,
    setCustomText,
    status,
    handleGeneratePhrase,
    hasService,
    onOpenSettings
}) => {
    return (
        <div className="flex flex-col gap-6 w-full h-full">
            {/* Branding Card */}
            <div className="bg-bg-surface p-6 rounded-3xl xl:border border-border-default shrink-0">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                        <div className="bg-prosody/20 p-2 rounded-lg text-prosody">
                            <Activity className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-text-primary">Prosody</h1>
                            <p className="text-text-muted text-xs font-medium">Coach</p>
                        </div>
                    </div>
                    {/* Settings Button (Visible here for desktop, sidebar context) */}
                    <button
                        onClick={onOpenSettings}
                        className="p-2 hover:bg-bg-elevated rounded-lg text-text-muted hover:text-text-primary transition-colors"
                        title="API Settings"
                    >
                        <Settings2 className="w-5 h-5" />
                    </button>
                </div>
                <div className="mt-4 flex items-center justify-center gap-2 p-2 bg-bg-elevated rounded-lg border border-border-subtle">
                    <span className="text-xs text-text-muted flex items-center gap-1.5">
                        Powered by
                        <span className={`font-bold ${settings.provider === 'Groq' ? 'text-warning' : 'text-prosody'}`}>
                            {settings.provider}
                        </span>
                    </span>
                </div>
            </div>

            {/* Configuration Card */}
            <div className="bg-bg-surface p-5 rounded-3xl xl:border border-border-default flex-1 flex flex-col gap-5 min-h-0">

                <div className="space-y-1">
                    <label className="text-xs text-text-muted font-semibold uppercase tracking-wider ml-1">Language</label>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as Language)}
                        className="w-full bg-bg-elevated border border-border-default rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all hover:border-border-strong"
                    >
                        {['English', 'Spanish', 'French', 'German', 'Japanese', 'Hindi'].map(l => <option key={l}>{l}</option>)}
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="text-xs text-text-muted font-semibold uppercase tracking-wider ml-1">Difficulty</label>
                    <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                        className="w-full bg-bg-elevated border border-border-default rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all hover:border-border-strong"
                    >
                        <option value="Rookie">Rookie</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Native">Native</option>
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="text-xs text-prosody font-semibold uppercase tracking-wider ml-1 flex items-center gap-2">
                        <Settings2 className="w-3 h-3" /> Ghost Speed
                    </label>
                    <select
                        value={speakingPace}
                        onChange={(e) => setSpeakingPace(e.target.value as SpeakingPace)}
                        className="w-full bg-prosody/10 border border-prosody/30 rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-prosody/50 transition-all hover:border-prosody/50"
                    >
                        <option value="Slow">Slow</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Fast">Fast</option>
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="text-xs text-text-muted font-semibold uppercase tracking-wider ml-1">Topic</label>
                    <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value as Topic)}
                        className="w-full bg-bg-elevated border border-border-default rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all hover:border-border-strong"
                    >
                        <option value="General">General</option>
                        <option value="Business">Business</option>
                        <option value="Travel">Travel</option>
                        <option value="Tongue Twister">Twister</option>
                        <option value="Custom">Custom Text</option>
                    </select>
                </div>

                {topic === 'Custom' && (
                    <div className="animate-in fade-in slide-in-from-top-2 flex-1 min-h-[100px]">
                        <textarea
                            value={customText}
                            onChange={(e) => setCustomText(e.target.value)}
                            placeholder="Paste text here..."
                            className="w-full h-full bg-bg-elevated border border-border-default rounded-xl p-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-prosody/50 focus:border-prosody resize-none"
                        />
                    </div>
                )}

                <button
                    onClick={handleGeneratePhrase}
                    disabled={status !== 'IDLE' || (topic === 'Custom' && !customText.trim()) || !hasService}
                    className="mt-auto w-full bg-prosody hover:bg-prosody/90 disabled:bg-bg-elevated disabled:text-text-muted text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-prosody/20 flex items-center justify-center gap-2 shrink-0"
                >
                    {status === 'GENERATING_TTS' ? <RefreshCw className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                    {topic === 'Custom' ? 'Load' : 'Generate'}
                </button>
            </div>
        </div>
    );
};

export default ConfigurationPanel;
