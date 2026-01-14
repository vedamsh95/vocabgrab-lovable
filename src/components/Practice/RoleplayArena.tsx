import React, { useState, useEffect, useRef } from 'react';
import { useRoleplay, type AIProvider } from '../../hooks/useRoleplay';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useGroqWhisper } from '../../hooks/useGroqWhisper';
import { useTTS } from '../../hooks/useTTS';
import { useLocation } from 'react-router-dom';
import { Settings, RotateCcw, Volume2, User, Mic, Star, Sparkles, Send, X, Lightbulb, CheckCircle, MessageCircle, Activity, BookOpen, Zap, Award, Target, Brain, Flag, Briefcase, Coffee, Heart, Edit2, RefreshCw, Bot, AlertCircle, Cpu, StopCircle, MessageSquare, Info, ArrowLeft } from 'lucide-react';
import type { MissionReport } from '../../types/mission_report';
import type { AlterEgo, BehavioralForensicReport } from '../../types/behavioral_forensics';
import HelpButton from '../Common/HelpButton';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import AlterEgoSelector from './AlterEgoSelector';
import TacticalOptionsPanel from './TacticalOptionsPanel';
import BehavioralForensicReportView from './BehavioralForensicReportView';
import { type RoleplayMode } from './ModeSelector';
import GenerateScenarioModal from './GenerateScenarioModal';
import { type RoleplayScenario } from '../../lib/presetScenarios';
import { SOCIAL_SIM_ARCHETYPES } from '../../lib/prompts';
import MissionBriefing from './MissionBriefing';
import SettingsDrawer from './SettingsDrawer';


interface ScenarioItem {
    id: string;
    name: string;
    icon: any;
    defaultRegister: number;
    description: string;
    stressProfile?: {
        ai_persona: any;
        context: any;
        native_hacks: string[];
    };
    isPlaceholder?: boolean;
    isCustom?: boolean;
}

const SCENARIOS: ScenarioItem[] = [
    {
        id: 'interview',
        name: 'Job Interview',
        icon: Briefcase,
        defaultRegister: 90,
        description: 'You are interviewing for a job. Impress the hiring manager.',
        stressProfile: {
            ai_persona: { name: "Mr. Sterling", disposition: "Skeptical, efficient, demanding. Hates vague answers.", trigger_phrases: ["Is that your best answer?", "We have many candidates.", "Be specific."] },
            context: { location: "Corporate Boardroom", the_conflict: "The interviewer doubts your qualifications.", objective: "Win his trust and get the offer." },
            native_hacks: ["Pivot to 'Future Value'", "Admit weakness, then Frame as Strength", "Use specific metrics"]
        }
    },
    {
        id: 'cafe',
        name: 'Ordering Coffee',
        icon: Coffee,
        defaultRegister: 50,
        description: 'Order a drink and a pastry at a local cafe.',
        stressProfile: {
            ai_persona: { name: "The Barista", disposition: "Rushed, annoyed, speaks fast. Zero patience.", trigger_phrases: ["Next!", "We're out of almond milk.", "Can you hurry up?"] },
            context: { location: "Busy Downtown Cafe", the_conflict: "Huge line behind you, barista is rushing you.", objective: "Order correctly without panicking." },
            native_hacks: ["Keep it short", "Use 'Just' to minimize request", "Apologize for delay"]
        }
    },
    {
        id: 'date',
        name: 'First Date',
        icon: Heart,
        defaultRegister: 20,
        description: 'Get to know someone on a casual first date.',
        stressProfile: {
            ai_persona: { name: "Alex", disposition: "Distracted, checking phone, hard to impress.", trigger_phrases: ["Sorry, what?", "My ex used to say that.", "Is this going somewhere?"] },
            context: { location: "Trendy Bistro", the_conflict: "Your date is losing interest fast.", objective: "Capture their attention and make a connection." },
            native_hacks: ["Ask open-ended question", "Call out the distraction (playfully)", "Change topic to Travel"]
        }
    },
    { id: 'custom', name: 'Custom Mission', icon: Star, defaultRegister: 50, description: 'Select a Blueprint to activate this mission.', isPlaceholder: true },
];

const GROQ_MODELS = [
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fast)' },
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
];

const RoleplayArena: React.FC = () => {
    const location = useLocation();

    // State
    const [scenariosList, setScenariosList] = useState<ScenarioItem[]>(SCENARIOS);
    const [sttProvider, setSttProvider] = useState<'groq' | 'local'>('groq');


    const [input, setInput] = useState('');

    // Stress Mode and Social Simulator
    const [roleplayMode, setRoleplayMode] = useState<'standard' | 'stress' | 'social_sim'>('standard');
    const [stressContext, setStressContext] = useState<any>(null); // Full RoleplayMission
    const [missionReport, setMissionReport] = useState<MissionReport | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [showStressInfo, setShowStressInfo] = useState(false);

    // Social Simulator State (NEW)
    const [showPersonaSelector, setShowPersonaSelector] = useState(false);
    const [selectedPersona, setSelectedPersona] = useState<AlterEgo | null>(null);
    const [forensicReport, setForensicReport] = useState<BehavioralForensicReport | null>(null);

    // Mobile Navigation State
    const [activeMobileTab, setActiveMobileTab] = useState<'settings' | 'chat' | 'lessons'>('chat');

    // NEW: Mission Briefing Flow
    const [missionStarted, setMissionStarted] = useState(false);
    const [showGenerateModal, setShowGenerateModal] = useState(false);
    const [selectedPreset, setSelectedPreset] = useState<RoleplayScenario | null>(null);
    const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);

    // RESTORED STATE
    const [provider, setProvider] = useState<AIProvider>('gemini');
    const [geminiKey, setGeminiKey] = useState('');
    const [groqKey, setGroqKey] = useState('');
    const [scenarioId, setScenarioId] = useState('interview');
    const [register, setRegister] = useState(90);
    const [targetLanguage, setTargetLanguage] = useState('Spanish');

    // Initial check for custom scenario
    useEffect(() => {
        if (location.state?.customScenario) {
            const blueprintData = location.state.customScenario;

            setScenariosList(prev => prev.map(s =>
                s.id === 'custom'
                    ? {
                        ...s,
                        name: blueprintData.name,
                        description: blueprintData.context,
                        isPlaceholder: false
                    }
                    : s
            ));

            setScenarioId('custom');
        }
    }, [location.state]);

    // Handle incoming Stress Mission
    useEffect(() => {
        if (location.state?.roleplayMission) {
            const mission = location.state.roleplayMission;
            // Reset chat to avoid "first sentence" duplication
            clearChat();
            setRoleplayMode('stress');
            setStressContext(mission);

            // Create a temporary scenario entry for this mission
            setScenariosList(prev => {
                const exists = prev.find(s => s.id === mission.mission_id);
                if (exists) return prev;

                return [
                    ...prev,
                    {
                        id: mission.mission_id,
                        name: mission.scenario_name,
                        icon: Activity, // Use Activity icon for Stress Test
                        defaultRegister: 50, // Default to neutral, let persona drive it
                        description: mission.context?.the_conflict || 'Stress Scenario',
                        isCustom: true
                    }
                ] as ScenarioItem[];
            });

            setScenarioId(mission.mission_id);
        }
    }, [location.state]);


    // Custom Scenario Editing
    const [showCustomModal, setShowCustomModal] = useState(false);
    const [customForm, setCustomForm] = useState({ name: '', context: '' });

    const openCustomModal = (e?: React.MouseEvent) => {
        e?.stopPropagation(); // Prevent selecting scenario if clicking edit

        // Pre-fill if existing
        const currentCustom = scenariosList.find(s => s.id === 'custom');
        if (currentCustom && !currentCustom.isPlaceholder) {
            setCustomForm({ name: currentCustom.name, context: currentCustom.description });
        } else {
            setCustomForm({ name: '', context: '' });
        }
        setShowCustomModal(true);
    };

    const handleSaveCustomScenario = () => {
        if (!customForm.name || !customForm.context) return;

        setScenariosList(prev => prev.map(s =>
            s.id === 'custom'
                ? {
                    ...s,
                    name: customForm.name,
                    description: customForm.context,
                    isPlaceholder: false
                }
                : s
        ) as ScenarioItem[]);

        setScenarioId('custom');
        setShowCustomModal(false);
        clearChat();
    };

    const handleResetCustomScenario = (e: React.MouseEvent) => {
        e.stopPropagation();
        setScenariosList(prev => prev.map(s =>
            s.id === 'custom'
                ? {
                    ...s,
                    name: 'Custom Mission',
                    description: 'Select a Blueprint or create your own.',
                    isPlaceholder: true
                }
                : s
        ) as ScenarioItem[]);
        setCustomForm({ name: '', context: '' });
        setShowCustomModal(false);
    };


    // Model Selection
    const [geminiModels, setGeminiModels] = useState<any[]>([]);
    const [selectedModel, setSelectedModel] = useState('');
    const [isLoadingModels, setIsLoadingModels] = useState(false);

    // Voice State
    const [autoPlay, setAutoPlay] = useState(false);
    const [audioInputDeviceId, setAudioInputDeviceId] = useState('');
    const { isRecording, startRecording, stopRecording, devices: audioInputDevices } = useAudioRecorder();
    const { transcribe, isLoading: isTranscribing, progress: sttProgress } = useGroqWhisper();
    const { speak, stop: stopTTS, isSpeaking, ttsProvider } = useTTS();

    // RESTORED HOOK
    const { messages, sendMessage, isLoading, error, clearChat, analyzeMission, generateForensicReport } = useRoleplay({
        apiKey: provider === 'groq' ? groqKey : geminiKey,
        model: selectedModel,
        provider
    });

    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Load Keys
    useEffect(() => {
        const gKey = localStorage.getItem('gemini_api_key');
        const grKey = localStorage.getItem('groq_api_key');
        if (gKey) setGeminiKey(gKey);
        if (grKey) setGroqKey(grKey);
    }, []);

    // Fetch Gemini Models
    useEffect(() => {
        if (provider === 'gemini' && geminiKey) {
            fetchGeminiModels(geminiKey);
        } else if (provider === 'groq') {
            setSelectedModel(GROQ_MODELS[0].id);
        }
    }, [provider, geminiKey]);

    const fetchGeminiModels = async (key: string) => {
        setIsLoadingModels(true);
        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
            if (!response.ok) return;
            const data = await response.json();
            const available = data.models?.filter((m: any) =>
                m.supportedGenerationMethods?.includes('generateContent')
            ) || [];
            setGeminiModels(available);

            // Auto-select best model
            const preferred = available.find((m: any) => m.name.includes('gemini-2.0-flash')) ||
                available.find((m: any) => m.name.includes('gemini-1.5-pro')) ||
                available.find((m: any) => m.name.includes('gemini-1.5-flash'));

            if (preferred) setSelectedModel(preferred.name);
        } catch (e) {
            console.error("Failed to fetch models", e);
        } finally {
            setIsLoadingModels(false);
        }
    };

    const handleKeyChange = (val: string) => {
        if (provider === 'gemini') {
            setGeminiKey(val);
            localStorage.setItem('gemini_api_key', val);
        } else {
            setGroqKey(val);
            localStorage.setItem('groq_api_key', val);
        }
    };



    const activeKey = provider === 'gemini' ? geminiKey : groqKey;

    const activeScenario = scenariosList.find(s => s.id === scenarioId) || scenariosList[0];

    useEffect(() => {
        setRegister(activeScenario.defaultRegister);
        clearChat();

        // Auto-start if it's a custom scenario with context
        // We can cheat by sending a "system start" message or just relying on context
        // But for now, let's just let the user start or maybe add a "Start" button if empty?
        // Actually, if it's custom, we might want to inject the context into the system prompt.
        // The `activeScenario.description` is passed as `scenario` to `sendMessage`.
        // Wait, `sendMessage` sends USER message.
        // We need a way to Start the conversation automatically if it's custom.

        if ((activeScenario as any).isCustom && messages.length === 0) {
            // Trigger an initial greeting?
            // sendMessage("Hello", activeScenario.description, ...); // This would be user saying hello.
            // Maybe we just rely on visual cue.
        }

    }, [scenarioId, activeScenario.defaultRegister, clearChat]);

    useEffect(() => {
        if (messages.length > 0) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

            // Auto-play TTS for AI messages if enabled
            const lastMsg = messages[messages.length - 1];
            if (autoPlay && lastMsg && lastMsg.role === 'model' && !isLoading) {
                speak(lastMsg.text, targetLanguage);
            }
        }
    }, [messages, autoPlay, isLoading]);

    const handleToggleRecording = async () => {
        if (isRecording) {
            const blob = await stopRecording();
            if (blob && activeKey) {
                // Transcribe
                const langCode = targetLanguage === 'English' ? 'en' :
                    targetLanguage === 'Spanish' ? 'es' :
                        targetLanguage === 'French' ? 'fr' :
                            targetLanguage === 'German' ? 'de' :
                                targetLanguage === 'Japanese' ? 'ja' :
                                    targetLanguage === 'Chinese' ? 'zh' : 'en';

                const result = await transcribe(blob, activeKey, langCode, sttProvider);
                if (result.text) {
                    setInput(result.text);
                    // Optional: Auto-send if in "Voice Mode" (Conversational feel)
                    if (autoPlay) {
                        sendMessage(result.text, activeScenario.name, register, targetLanguage, false);
                        setInput('');
                    }
                }
            }
        } else {
            await startRecording(audioInputDeviceId);
        }
    };

    const handleSend = () => {
        if (!input.trim() || isLoading) return;
        sendMessage(
            input,
            activeScenario.name,
            register,
            targetLanguage,
            false,
            roleplayMode,
            stressContext,
            selectedPersona || undefined  // Pass persona for social_sim mode
        );
        setInput('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const getRegisterLabel = (val: number) => {
        if (val < 30) return "Casual / Intimate";
        if (val < 70) return "Neutral / Polite";
        return "Formal / Professional";
    };

    const getRegisterColor = (val: number) => {
        if (val < 30) return "text-purple-400";
        if (val < 70) return "text-blue-400";
        return "text-emerald-400";
    };

    // Get the latest AI message with feedback
    const latestFeedback = messages.slice().reverse().find(m => m.role === 'model' && m.feedback)?.feedback;

    const handleEndMission = async () => {
        setIsAnalyzing(true);
        let context = stressContext;

        if (roleplayMode === 'standard') {
            const activeScenario = scenariosList.find(s => s.id === scenarioId) || scenariosList[0];
            context = {
                mission_id: activeScenario.id,
                scenario_name: activeScenario.name,
                context: {
                    location: "Roleplay Arena",
                    the_conflict: activeScenario.description,
                    objective: "Practice conversation and improve grammar."
                },
                ai_persona: { name: "Language Tutor", disposition: "Helpful, patient, corrective." },
                native_hacks: []
            };
        }

        // Use forensic report for social_sim mode, legacy report otherwise
        if (roleplayMode === 'social_sim' && selectedPersona) {
            const forensic = await generateForensicReport(context, selectedPersona);
            if (forensic) {
                setForensicReport(forensic);
            }
        } else {
            const report = await analyzeMission(context);
            if (report) {
                setMissionReport(report);
            }
        }
        setIsAnalyzing(false);
    };

    // Handle mission start from briefing
    const handleStartMission = (scenario: RoleplayScenario, mode: RoleplayMode) => {
        setSelectedPreset(scenario);
        setRoleplayMode(mode);

        // Set up scenario based on type
        if (mode === 'stress' && 'context' in scenario && typeof scenario.context === 'object') {
            setStressContext({
                mission_id: scenario.id,
                scenario_name: scenario.scenario_name,
                difficulty: 'difficulty' in scenario ? scenario.difficulty : 'Hard',
                context: scenario.context,
                ai_persona: scenario.ai_persona,
                success_criteria: 'success_criteria' in scenario ? scenario.success_criteria : [],
                native_hacks: 'native_hacks' in scenario ? scenario.native_hacks : []
            });
        }

        if (mode === 'social_sim' && 'archetype' in scenario) {
            const archetype = SOCIAL_SIM_ARCHETYPES.find(a => a.id === scenario.archetype);
            if (archetype) {
                setSelectedPersona({
                    id: 'custom' as const, // Use 'custom' since archetypes are custom personas
                    name: archetype.name,
                    icon: archetype.icon,
                    description: archetype.description,
                    behavior_profile: {
                        politeness_level: 5,
                        directness: 5,
                        uses_native_hacks: true,
                        example_phrases: []
                    },
                    is_custom: true,
                    custom_instructions: `You are playing the "${archetype.name}" archetype: ${archetype.description}`
                });
            }
        }

        clearChat();
        setMissionStarted(true);
    };

    // Show Mission Briefing if not started
    if (!missionStarted) {
        return (
            <>
                <MissionBriefing
                    targetLanguage={targetLanguage}
                    nativeLanguage="English"
                    onStartMission={handleStartMission}
                    onOpenSettings={() => setShowSettingsDrawer(true)}
                    onOpenGenerate={(mode) => {
                        setRoleplayMode(mode);
                        setShowGenerateModal(true);
                    }}
                />
                <GenerateScenarioModal
                    isOpen={showGenerateModal}
                    onClose={() => setShowGenerateModal(false)}
                    mode={roleplayMode}
                    targetLanguage={targetLanguage}
                    nativeLanguage="English"
                    onScenarioReady={(scenario) => {
                        handleStartMission(scenario as RoleplayScenario, roleplayMode);
                    }}
                />
                <SettingsDrawer
                    isOpen={showSettingsDrawer}
                    onClose={() => setShowSettingsDrawer(false)}
                    targetLanguage={targetLanguage}
                    onTargetLanguageChange={setTargetLanguage}
                    provider={provider}
                    onProviderChange={setProvider}
                    geminiKey={geminiKey}
                    groqKey={groqKey}
                    onGeminiKeyChange={setGeminiKey}
                    onGroqKeyChange={setGroqKey}
                    selectedModel={selectedModel}
                    onModelChange={setSelectedModel}
                    geminiModels={geminiModels}
                    isLoadingModels={isLoadingModels}
                />
            </>
        );
    }

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col xl:flex-row gap-4 xl:gap-6 p-4 xl:p-6 max-w-[1600px] mx-auto overflow-hidden relative">

            {/* MOBILE NAVIGATION HEADER */}
            <div className="xl:hidden flex items-center justify-between gap-2 p-1 bg-white/5 border border-white/10 rounded-2xl mb-2 shrink-0">
                <button
                    onClick={() => setActiveMobileTab('settings')}
                    className={clsx(
                        "flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                        activeMobileTab === 'settings' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "text-slate-400 hover:text-white"
                    )}
                >
                    <Settings size={16} /> <span className="hidden sm:inline">Settings</span>
                </button>
                <button
                    onClick={() => setActiveMobileTab('chat')}
                    className={clsx(
                        "flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                        activeMobileTab === 'chat' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "text-slate-400 hover:text-white"
                    )}
                >
                    <MessageSquare size={16} /> <span className="hidden sm:inline">Chat</span>
                </button>
                <button
                    onClick={() => setActiveMobileTab('lessons')}
                    className={clsx(
                        "flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                        activeMobileTab === 'lessons' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "text-slate-400 hover:text-white"
                    )}
                >
                    <BookOpen size={16} /> <span className="hidden sm:inline">Lessons</span>
                </button>
            </div>

            {/* Left Sidebar: Settings */}
            <div className={clsx(
                "w-full xl:w-72 flex flex-col gap-6 shrink-0 overflow-y-auto transition-all duration-300",
                activeMobileTab === 'settings' ? "flex h-full" : "hidden xl:flex"
            )}>

                {/* Provider Selector */}
                <div className="glass-panel p-1 rounded-xl border border-white/10 flex">
                    <button
                        onClick={() => setProvider('gemini')}
                        className={clsx(
                            "flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                            provider === 'gemini' ? "bg-blue-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                        )}
                    >
                        <Cpu size={14} /> Gemini
                    </button>
                    <button
                        onClick={() => setProvider('groq')}
                        className={clsx(
                            "flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                            provider === 'groq' ? "bg-orange-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                        )}
                    >
                        <Zap size={14} /> Groq
                    </button>
                </div>

                {/* API Key Input */}
                <div className="glass-panel p-4 rounded-2xl border border-white/10">
                    <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">
                        {provider === 'gemini' ? 'Gemini API Key' : 'Groq API Key'}
                    </label>
                    <input
                        type="password"
                        value={activeKey}
                        onChange={(e) => handleKeyChange(e.target.value)}
                        placeholder={provider === 'gemini' ? "AIzaSy..." : "gsk_..."}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                        autoComplete="new-password"
                    />
                    {provider === 'groq' && !activeKey && (
                        <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-[10px] text-orange-400 hover:underline mt-2 block text-right">
                            Get Free Groq Key &rarr;
                        </a>
                    )}
                </div>

                {/* Language & Model Selector */}
                <div className="glass-panel p-4 rounded-2xl border border-white/10 space-y-4">
                    <div>
                        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Target Language</h3>
                        <select
                            value={targetLanguage}
                            onChange={(e) => setTargetLanguage(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                        >
                            <option value="English" className="bg-slate-900">English</option>
                            <option value="Spanish" className="bg-slate-900">Spanish</option>
                            <option value="French" className="bg-slate-900">French</option>
                            <option value="German" className="bg-slate-900">German</option>
                            <option value="Japanese" className="bg-slate-900">Japanese</option>
                            <option value="Chinese" className="bg-slate-900">Chinese</option>
                        </select>
                    </div>

                    <div>
                        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                            {provider === 'gemini' ? <Cpu size={12} /> : <Zap size={12} />} AI Model
                        </h3>
                        {provider === 'gemini' && isLoadingModels ? (
                            <div className="text-xs text-slate-500 animate-pulse">Loading models...</div>
                        ) : (
                            <select
                                value={selectedModel}
                                onChange={(e) => setSelectedModel(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50"
                            >
                                {provider === 'gemini' ? (
                                    geminiModels.length > 0 ? (
                                        geminiModels.map(m => (
                                            <option key={m.name} value={m.name} className="bg-slate-900">
                                                {m.displayName || m.name.split('/').pop()}
                                            </option>
                                        ))
                                    ) : (
                                        <option value="models/gemini-1.5-flash" className="bg-slate-900">Gemini 1.5 Flash (Default)</option>
                                    )
                                ) : (
                                    GROQ_MODELS.map(m => (
                                        <option key={m.id} value={m.id} className="bg-slate-900">
                                            {m.name}
                                        </option>
                                    ))
                                )}
                            </select>
                        )}
                    </div>
                </div>

                {/* Social Simulator Mode Card - MOVED UP */}
                <div className="glass-panel p-4 rounded-2xl border border-white/10 space-y-3">
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                        <Brain size={14} /> Social Mode
                    </h3>

                    {/* Mode Selector */}
                    <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                        <button
                            onClick={() => {
                                setRoleplayMode('standard');
                                setSelectedPersona(null);
                            }}
                            className={clsx(
                                "flex-1 py-1.5 rounded-md text-xs font-bold uppercase transition-colors",
                                roleplayMode === 'standard' ? "bg-emerald-500 text-white shadow" : "text-slate-400 hover:text-white"
                            )}
                        >
                            Standard
                        </button>
                        <button
                            onClick={() => setShowPersonaSelector(true)}
                            className={clsx(
                                "flex-1 py-1.5 rounded-md text-xs font-bold uppercase transition-colors",
                                roleplayMode === 'social_sim' ? "bg-purple-500 text-white shadow" : "text-slate-400 hover:text-white"
                            )}
                        >
                            Social Sim
                        </button>
                    </div>

                    {/* Active Persona Display */}
                    {roleplayMode === 'social_sim' && selectedPersona && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20"
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-xl">{selectedPersona.icon}</span>
                                <div className="flex-1">
                                    <div className="text-sm font-bold text-white">{selectedPersona.name}</div>
                                    <div className="text-[10px] text-purple-300/70">{selectedPersona.description}</div>
                                </div>
                            </div>
                            <div className="flex gap-2 text-[10px]">
                                <div className="flex-1 p-1.5 rounded-lg bg-black/20 text-center">
                                    <span className="text-blue-400 font-bold">{selectedPersona.behavior_profile.politeness_level}</span>
                                    <span className="text-slate-500">/10 Polite</span>
                                </div>
                                <div className="flex-1 p-1.5 rounded-lg bg-black/20 text-center">
                                    <span className="text-red-400 font-bold">{selectedPersona.behavior_profile.directness}</span>
                                    <span className="text-slate-500">/10 Direct</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowPersonaSelector(true)}
                                className="mt-2 w-full py-1.5 text-xs text-purple-300 hover:text-white hover:bg-purple-500/20 rounded-lg transition-colors"
                            >
                                Change Persona
                            </button>
                        </motion.div>
                    )}

                    {roleplayMode !== 'social_sim' && (
                        <p className="text-[10px] text-slate-500 leading-relaxed">
                            Get AI coaching on your social influence: persona tracking, tactical options, and behavioral forensics report.
                        </p>
                    )}
                </div>

                {/* Scenario Selector */}
                <div className="glass-panel p-4 rounded-2xl border border-white/10">
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Settings size={14} /> Scenario
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                        {scenariosList.map(s => (
                            <button
                                key={s.id}
                                onClick={() => setScenarioId(s.id)}
                                className={clsx(
                                    "group relative p-3 rounded-xl flex items-center gap-3 transition-all text-left",
                                    scenarioId === s.id
                                        ? "bg-emerald-500/20 border border-emerald-500/50 text-white"
                                        : "bg-white/5 border border-transparent hover:bg-white/10 text-slate-400"
                                )}
                            >
                                <div className={clsx("p-2 rounded-lg", scenarioId === s.id ? "bg-emerald-500/20 text-emerald-400" : "bg-black/20 text-slate-500")}>
                                    <s.icon size={18} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-medium text-sm flex items-center justify-between">
                                        {s.name}
                                        {/* Edit Controls for Custom */}
                                        {s.id === 'custom' && (
                                            <div className="flex gap-1">
                                                <div
                                                    role="button"
                                                    onClick={openCustomModal}
                                                    className="p-1 rounded hover:bg-white/20 text-slate-400 hover:text-white transition-colors"
                                                    title="Edit Scenario"
                                                >
                                                    <Edit2 size={12} />
                                                </div>
                                                {!(s as any).isPlaceholder && (
                                                    <div
                                                        role="button"
                                                        onClick={handleResetCustomScenario}
                                                        className="p-1 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                                                        title="Reset"
                                                    >
                                                        <X size={12} />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-[10px] opacity-60 line-clamp-1">{s.description}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Register Slider */}
                <div className="glass-panel p-6 rounded-2xl border border-white/10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                        <Settings size={60} />
                    </div>

                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-6">Register (Tone)</h3>

                    <div className="mb-6 text-center">
                        <div className={clsx("text-xl font-bold mb-1 transition-colors", getRegisterColor(register))}>
                            {getRegisterLabel(register)}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">Level: {register}/100</div>
                    </div>

                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={register}
                        onChange={(e) => setRegister(parseInt(e.target.value, 10))}
                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500 mb-4"
                    />

                    <div className="flex justify-between text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                        <span>Casual</span>
                        <span>Formal</span>
                    </div>
                </div>



                {/* Microphone Selector */}
                <div>
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Mic size={12} /> Microphone
                    </h3>
                    <select
                        value={audioInputDeviceId}
                        onChange={(e) => setAudioInputDeviceId(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50"
                    >
                        <option value="" className="bg-slate-900">Default Microphone</option>
                        {audioInputDevices.map(device => (
                            <option key={device.deviceId} value={device.deviceId} className="bg-slate-900">
                                {device.label || `Microphone ${device.deviceId.slice(0, 5)}...`}
                            </option>
                        ))}
                    </select>


                    {/* Speech Provider Selector */}
                    <div>
                        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                            <Activity size={12} /> Speech Provider
                        </h3>
                        <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                            <button
                                onClick={() => setSttProvider('groq')}
                                className={clsx("flex-1 py-1.5 rounded-md text-xs font-bold uppercase transition-colors", sttProvider === 'groq' ? "bg-emerald-500 text-white shadow" : "text-slate-400 hover:text-white")}
                            >
                                Groq Cloud
                            </button>
                            <button
                                onClick={() => setSttProvider('local')}
                                className={clsx("flex-1 py-1.5 rounded-md text-xs font-bold uppercase transition-colors", sttProvider === 'local' ? "bg-blue-500 text-white shadow" : "text-slate-400 hover:text-white")}
                            >
                                Local Device
                            </button>
                        </div>
                        {sttProvider === 'local' && (
                            <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                                Runs in browser (Free). First use requires ~40MB download. Less accurate than Groq.
                            </p>
                        )}
                    </div>
                </div>

            </div>

            {/* Main Workspace (Middle) */}
            <div className={clsx(
                "flex-1 flex flex-col glass-panel rounded-3xl border overflow-hidden relative min-w-0 xl:min-w-[350px] transition-all duration-500",
                activeMobileTab === 'chat' ? "flex h-full" : "hidden xl:flex",
                roleplayMode === 'stress' && latestFeedback?.sentiment_score !== undefined
                    ? latestFeedback.sentiment_score < -2
                        ? "border-red-500/50 shadow-[0_0_50px_rgba(239,68,68,0.2)]"
                        : latestFeedback.sentiment_score > 2
                            ? "border-emerald-500/50 shadow-[0_0_50px_rgba(16,185,129,0.2)]"
                            : "border-white/10"
                    : "border-white/10"
            )}>
                {/* Header */}
                <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
                    <div className="flex items-center gap-3">
                        {/* Exit Button */}
                        <button
                            onClick={() => {
                                setMissionStarted(false);
                                clearChat();
                            }}
                            className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                            title="Back to Mission Select"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                            <MessageSquare size={20} />
                        </div>
                        <div>
                            <h2 className="font-bold text-white">
                                {selectedPreset?.scenario_name || activeScenario.name}
                            </h2>
                            <p className="text-xs text-slate-400 flex items-center gap-1">
                                {provider === 'gemini' ? <Cpu size={10} /> : <Zap size={10} />}
                                {provider === 'gemini' ? 'Gemini' : 'Groq'} • {selectedModel.split('/').pop()}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Info Button for Stress Mode */}
                        <button
                            onClick={() => setShowStressInfo(true)}
                            className="p-2 text-slate-500 hover:text-white transition-colors"
                            title="What is Stress Mode?"
                        >
                            <Info size={18} />
                        </button>
                        <HelpButton feature="roleplay" />
                        <button
                            onClick={clearChat}
                            className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
                            title="Reset Chat"
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>

                    {/* Voice Mode Toggle */}
                    <button
                        onClick={() => {
                            setAutoPlay(!autoPlay);
                            if (isSpeaking) stopTTS();
                        }}
                        className={clsx(
                            "ml-2 px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-xs font-bold",
                            autoPlay ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "hover:bg-white/10 text-slate-400 hover:text-white border border-transparent"
                        )}
                        title={autoPlay ? "Voice Mode ON" : "Voice Mode OFF"}
                    >
                        {autoPlay ? <Volume2 size={16} /> : <Volume2 size={16} className="opacity-50" />}
                        <span className="hidden sm:inline">{autoPlay ? 'Voice On' : 'Voice Off'}</span>
                    </button>

                    {/* Mode Badge */}
                    <div className={clsx(
                        "ml-2 px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold uppercase tracking-wider border",
                        roleplayMode === 'standard' && "bg-blue-500/10 text-blue-400 border-blue-500/30",
                        roleplayMode === 'stress' && "bg-red-500/10 text-red-400 border-red-500/30 animate-pulse",
                        roleplayMode === 'social_sim' && "bg-purple-500/10 text-purple-400 border-purple-500/30"
                    )}>
                        {roleplayMode === 'standard' && '😊 Standard'}
                        {roleplayMode === 'stress' && '⚡ Stress'}
                        {roleplayMode === 'social_sim' && '🧠 Social Sim'}
                    </div>

                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                    {messages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                            <MessageSquare size={48} className="mb-4" />
                            <p>Start the conversation!</p>
                        </div>
                    )}

                    <AnimatePresence initial={false}>
                        {messages.map((msg) => (
                            <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={clsx(
                                    "flex gap-4 max-w-[90%]",
                                    msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                                )}
                            >
                                <div className={clsx(
                                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                    msg.role === 'user' ? "bg-purple-500/20 text-purple-400" : "bg-emerald-500/20 text-emerald-400"
                                )}>
                                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                </div>

                                <div className="space-y-2">
                                    <div className={clsx(
                                        "p-4 rounded-2xl text-sm leading-relaxed",
                                        msg.role === 'user'
                                            ? "bg-purple-500/10 border border-purple-500/20 text-purple-100 rounded-tr-none"
                                            : "bg-white/5 border border-white/10 text-slate-200 rounded-tl-none"
                                    )}>
                                        {msg.text}
                                    </div>

                                    {/* Director Feedback Toast */}
                                    {msg.role === 'model' && msg.feedback?.director_feedback && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            className="text-xs text-amber-400 italic flex items-center gap-2 bg-amber-500/5 p-2 rounded-lg border border-amber-500/10"
                                        >
                                            <Activity size={10} />
                                            Director: "{msg.feedback.director_feedback}"
                                        </motion.div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex gap-4 mr-auto max-w-[80%]"
                        >
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                                <Bot size={14} />
                            </div>
                            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none flex gap-1 items-center">
                                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </motion.div>
                    )}

                    {error && (
                        <div className="flex justify-center">
                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
                                <AlertCircle size={14} />
                                {error}
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-black/20 border-t border-white/5">
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={`Say something in ${targetLanguage}...`}
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                            disabled={isLoading || isRecording || isTranscribing}
                        />

                        <button
                            onClick={handleToggleRecording}
                            className={clsx(
                                "p-3 rounded-xl transition-all flex items-center justify-center",
                                isRecording
                                    ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/20"
                                    : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                            )}
                            title={isRecording ? "Stop Recording" : "Speak"}
                            disabled={isLoading || isTranscribing}
                        >
                            {isTranscribing ? (
                                <div className="flex items-center justify-center">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                </div>
                            ) : (isRecording ? <StopCircle size={20} /> : <Mic size={20} />)}
                        </button>

                        <button
                            onClick={handleSend}
                            disabled={isLoading || !input.trim() || isTranscribing}
                            className={clsx(
                                "p-3 rounded-xl transition-all flex items-center justify-center",
                                isLoading || !input.trim()
                                    ? "bg-white/5 text-slate-500 cursor-not-allowed"
                                    : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                            )}
                        >
                            <Send size={20} />
                        </button>
                    </div>
                    {isTranscribing && sttProgress && (
                        <div className="mt-2 text-xs text-slate-400 text-center animate-pulse">
                            {sttProgress.status === 'progress'
                                ? `Downloading Speech Model... ${Math.round(sttProgress.progress || 0)}%`
                                : sttProgress.status}
                        </div>
                    )}

                    {/* TTS Status Indicator */}
                    {isSpeaking && ttsProvider && (
                        <div className="mt-2 flex justify-center">
                            <div className={clsx(
                                "text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full flex items-center gap-2",
                                ttsProvider === 'kokoro'
                                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-emerald-500/10 shadow-lg"
                                    : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            )}>
                                <Volume2 size={10} />
                                {ttsProvider === 'kokoro' ? 'Kokoro AI Voice' : 'System Voice'}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Sidebar: Lesson Panel or Mission Control */}
            <div className={clsx(
                "w-full xl:w-80 flex flex-col gap-6 shrink-0 glass-panel rounded-3xl border border-white/10 overflow-hidden bg-black/20 transition-all duration-300",
                activeMobileTab === 'lessons' ? "flex h-full overflow-y-auto" : "hidden xl:flex"
            )}>
                <div className="p-4 border-b border-white/5 flex items-center gap-2 bg-white/5">
                    {roleplayMode === 'stress' ? <Activity size={18} className="text-red-400" /> : <BookOpen size={18} className="text-emerald-400" />}
                    <h2 className="font-bold text-white text-sm uppercase tracking-wider">
                        {roleplayMode === 'stress' ? 'Mission Control' : 'Lesson Panel'}
                    </h2>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {roleplayMode === 'social_sim' ? (
                        // SOCIAL SIMULATOR MODE - Tactical Options
                        <div className="space-y-6">
                            {/* Persona Sync Meter */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <User size={14} /> Persona Sync
                                </h3>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-purple-500 to-emerald-500 rounded-full"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${latestFeedback?.turn_analysis?.persona_sync_score || 100}%` }}
                                        transition={{ duration: 0.5 }}
                                    />
                                </div>
                                <div className="text-center font-mono text-xs text-slate-500">
                                    {latestFeedback?.turn_analysis?.persona_sync_score ?? 100}%
                                </div>
                            </div>

                            {/* Tactical Options Panel */}
                            <TacticalOptionsPanel
                                options={latestFeedback?.tactical_options || []}
                                onSelectOption={(option) => setInput(option.suggested_message)}
                                isVisible={!!latestFeedback?.tactical_options?.length}
                                turnAnalysis={latestFeedback?.turn_analysis}
                            />

                            {/* Director Feedback */}
                            {latestFeedback?.director_feedback && (
                                <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-xs text-yellow-200">
                                    <span className="font-bold">💡 Director:</span> {latestFeedback.director_feedback}
                                </div>
                            )}

                            {/* End Mission Button */}
                            <div className="pt-6 border-t border-white/10">
                                <button
                                    onClick={handleEndMission}
                                    disabled={isAnalyzing || messages.length < 2}
                                    className="w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 hover:bg-purple-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <RotateCcw className="animate-spin" size={14} /> Analyzing...
                                        </>
                                    ) : (
                                        <>
                                            <Award size={14} /> Generate Forensic Report
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ) : roleplayMode === 'stress' ? (
                        // STRESS MODE HUD
                        <div className="space-y-6">
                            {/* Sentiment Gauge */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs text-slate-400 uppercase font-bold tracking-wider">
                                    <span>Hostile</span>
                                    <span>Neutral</span>
                                    <span>Friendly</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden relative">
                                    <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/20 -translate-x-1/2" />
                                    <motion.div
                                        className={clsx(
                                            "h-full transition-all duration-500",
                                            (latestFeedback?.sentiment_score || 0) < 0 ? "bg-red-500" : "bg-emerald-500"
                                        )}
                                        style={{
                                            width: `${Math.abs(latestFeedback?.sentiment_score || 0) * 10}%`,
                                            left: (latestFeedback?.sentiment_score || 0) < 0 ? 'auto' : '50%',
                                            right: (latestFeedback?.sentiment_score || 0) < 0 ? '50%' : 'auto',
                                        }}
                                    />
                                </div>
                                <div className="text-center font-mono text-xs text-slate-500">
                                    Score: {latestFeedback?.sentiment_score || 0}
                                </div>
                            </div>

                            {/* Native Hacks (Cheats) */}
                            {stressContext?.native_hacks && stressContext.native_hacks.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                        <Zap size={14} /> Native Hacks
                                    </h3>
                                    <div className="grid grid-cols-1 gap-2">
                                        {stressContext.native_hacks.map((hack: string, i: number) => (
                                            <button
                                                key={i}
                                                onClick={() => setInput(hack)}
                                                className="text-left p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 transition-colors group"
                                            >
                                                <div className="font-bold text-purple-200 text-sm group-hover:text-white transition-colors">
                                                    {hack}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {!stressContext?.native_hacks && (
                                <div className="text-xs text-slate-500 text-center italic p-4">
                                    No security hacks available for this mission. Good luck.
                                </div>
                            )}

                            {/* End Mission Button */}
                            <div className="pt-6 border-t border-white/10">
                                <button
                                    onClick={handleEndMission}
                                    disabled={isAnalyzing || messages.length < 2}
                                    className="w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <RotateCcw className="animate-spin" size={14} /> Analyzing...
                                        </>
                                    ) : (
                                        <>
                                            <Flag size={14} /> End Mission Report
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ) : (
                        // STANDARD MODE PANEL
                        !latestFeedback ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500 opacity-50">
                                <Lightbulb size={48} className="mb-4" />
                                <p className="text-sm">Start chatting to receive real-time feedback on your grammar and tone.</p>
                            </div>
                        ) : (
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={messages.length} // Re-animate on new message
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="space-y-6"
                                >
                                    {/* Grammar Correction */}
                                    <div className="space-y-2">
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                            <CheckCircle size={14} /> Grammar Check
                                        </h3>
                                        <div className={clsx(
                                            "p-3 rounded-xl text-sm border",
                                            latestFeedback.grammar_correction
                                                ? "bg-red-500/10 border-red-500/20 text-red-200"
                                                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-200"
                                        )}>
                                            {latestFeedback.grammar_correction ? (
                                                <>
                                                    <div className="line-through opacity-50 mb-1 text-xs">Your input</div>
                                                    <div className="font-medium">{latestFeedback.grammar_correction}</div>
                                                </>
                                            ) : (
                                                "Perfect grammar! 🎉"
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed">
                                            {latestFeedback.explanation}
                                        </p>
                                    </div>

                                    {/* Better Ways to Say It */}
                                    <div className="space-y-2">
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                            <MessageCircle size={14} /> Better Phrasing
                                        </h3>
                                        <div className="space-y-2">
                                            {(latestFeedback.better_ways_to_say || []).map((phrase, i) => (
                                                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-200">
                                                    {phrase}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Pragmatic Analysis */}
                                    <div className="space-y-2">
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                            <Settings size={14} /> Tone Analysis
                                        </h3>
                                        <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-sm text-purple-200 leading-relaxed">
                                            {latestFeedback.pragmatic_analysis}
                                        </div>
                                    </div>

                                    {/* End Session Button (Standard Mode) */}
                                    <div className="pt-6 border-t border-white/10">
                                        <button
                                            onClick={handleEndMission}
                                            disabled={isAnalyzing || messages.length < 2}
                                            className="w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isAnalyzing ? (
                                                <>
                                                    <RotateCcw className="animate-spin" size={14} /> Analyzing...
                                                </>
                                            ) : (
                                                <>
                                                    <Award size={14} /> Generate Standard Report
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    {/* End Session Button (Standard Mode) */}
                                    <div className="pt-6 border-t border-white/10">
                                        <button
                                            onClick={handleEndMission}
                                            disabled={isAnalyzing || messages.length < 2}
                                            className="w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isAnalyzing ? (
                                                <>
                                                    <RotateCcw className="animate-spin" size={14} /> Analyzing...
                                                </>
                                            ) : (
                                                <>
                                                    <Award size={14} /> Generate Session Report
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        )
                    )}
                </div>
                {/* Stress Mode Info Modal */}
                <AnimatePresence>
                    {showStressInfo && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="w-full max-w-md bg-[#0f111a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl p-6"
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="p-3 rounded-full bg-red-500/20 text-red-500">
                                            <Activity size={24} />
                                        </div>
                                        <h2 className="text-xl font-black text-white uppercase tracking-wider">Stress Mode</h2>
                                    </div>
                                    <button onClick={() => setShowStressInfo(false)} className="text-slate-500 hover:text-white">
                                        <X size={24} />
                                    </button>
                                </div>

                                <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
                                    <p>
                                        <strong className="text-white">What is this?</strong><br />
                                        Stress Mode pushes your language skills to the limit by simulating high-pressure, realistic scenarios.
                                    </p>

                                    <ul className="space-y-3">
                                        <li className="flex gap-3">
                                            <Brain className="text-purple-400 shrink-0" size={18} />
                                            <span>
                                                <strong className="text-purple-400 block text-xs uppercase tracking-wide">Difficult Personas</strong>
                                                The AI will be skeptical, impatient, or distracted—just like real people.
                                            </span>
                                        </li>
                                        <li className="flex gap-3">
                                            <Zap className="text-amber-400 shrink-0" size={18} />
                                            <span>
                                                <strong className="text-amber-400 block text-xs uppercase tracking-wide">Native Hacks</strong>
                                                Use "Cheat Codes" to defuse tension and win the negotiation.
                                            </span>
                                        </li>
                                        <li className="flex gap-3">
                                            <Award className="text-emerald-400 shrink-0" size={18} />
                                            <span>
                                                <strong className="text-emerald-400 block text-xs uppercase tracking-wide">Mission Report</strong>
                                                End the mission to get a "Director's Cut" analysis of your performance.
                                            </span>
                                        </li>
                                    </ul>

                                    <div className="pt-4 mt-4 border-t border-white/10 text-center">
                                        <button
                                            onClick={() => setShowStressInfo(false)}
                                            className="px-6 py-2 bg-white text-black font-bold rounded-full hover:bg-slate-200 transition-colors"
                                        >
                                            Got it
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

            </div >
            {/* Mission Report Modal */}
            <AnimatePresence>
                {
                    missionReport && (
                        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pb-24 bg-black/90 backdrop-blur-lg">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="w-full max-w-2xl bg-[#0f111a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                            >
                                {/* Header */}
                                <div className={clsx(
                                    "p-6 flex items-center justify-between border-b border-white/5",
                                    missionReport.outcome === 'success' ? "bg-emerald-500/10" : "bg-red-500/10"
                                )}>
                                    <div className="flex items-center gap-3">
                                        <div className={clsx(
                                            "p-3 rounded-full",
                                            missionReport.outcome === 'success' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "bg-red-500 text-white shadow-lg shadow-red-500/20"
                                        )}>
                                            {missionReport.outcome === 'success' ? <Award size={32} /> : <Activity size={32} />}
                                        </div>
                                        <div>
                                            <h2 className={clsx(
                                                "text-2xl font-black uppercase tracking-wider",
                                                missionReport.outcome === 'success' ? "text-emerald-400" : "text-red-400"
                                            )}>
                                                {missionReport.outcome === 'success' ? "Mission Success" : "Mission Failed"}
                                            </h2>
                                            <div className="text-sm text-slate-400 font-mono">
                                                Final Score: <span className="text-white font-bold">{missionReport.final_score}/100</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => setMissionReport(null)} className="text-slate-500 hover:text-white transition-colors">
                                        <X size={24} />
                                    </button>
                                </div>

                                {/* Content */}
                                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                                    {/* Director's Note */}
                                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                                            <Mic size={14} /> Director's Debrief
                                        </h3>
                                        <p className="text-slate-200 leading-relaxed italic">
                                            "{missionReport.director_notes}"
                                        </p>
                                    </div>

                                    {/* Key Moment */}
                                    <div>
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                            <Target size={14} /> Critical Moment Analysis
                                        </h3>
                                        <p className="text-sm text-slate-300 leading-relaxed">
                                            {missionReport.key_moment_analysis}
                                        </p>
                                    </div>

                                    {/* Strengths & Weaknesses Grid */}
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <Sparkles size={14} /> Strengths
                                            </h3>
                                            <ul className="space-y-2">
                                                {missionReport.strengths.map((s, i) => (
                                                    <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                                                        <span className="text-emerald-500 mt-1">•</span> {s}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div>
                                            <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <Brain size={14} /> Needs Work
                                            </h3>
                                            <ul className="space-y-2">
                                                {missionReport.weaknesses.map((w, i) => (
                                                    <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                                                        <span className="text-red-500 mt-1">•</span> {w}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer Actions */}
                                <div className="p-6 border-t border-white/5 bg-black/20 flex gap-3">
                                    <button
                                        onClick={() => { setMissionReport(null); /* Could reset chat here */ }}
                                        className="flex-1 py-3 rounded-xl font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
                                    >
                                        Dismiss
                                    </button>
                                    <button
                                        onClick={() => { setMissionReport(null); clearChat(); }}
                                        className="flex-1 py-3 rounded-xl font-bold bg-emerald-500 text-white hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
                                    >
                                        Replay Mission
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )
                }
            </AnimatePresence >

            {/* Custom Scenario Modal */}
            <AnimatePresence>
                {
                    showCustomModal && (
                        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pb-24 bg-black/90 backdrop-blur-lg">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full max-w-lg bg-[#0f111a] border border-white/10 rounded-3xl p-6 shadow-2xl relative"
                            >
                                <button
                                    onClick={() => setShowCustomModal(false)}
                                    className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                                >
                                    <X size={20} />
                                </button>

                                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                                    <Edit2 className="text-emerald-400" />
                                    {scenariosList.find(s => s.id === 'custom' && !s.isPlaceholder) ? 'Edit Scenario' : 'Create Custom Scenario'}
                                </h2>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                            Scenario Name
                                        </label>
                                        <input
                                            type="text"
                                            value={customForm.name}
                                            onChange={(e) => setCustomForm(prev => ({ ...prev, name: e.target.value }))}
                                            placeholder="e.g. Buying a Train Ticket"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                            Context / Prompt
                                        </label>
                                        <textarea
                                            value={customForm.context}
                                            onChange={(e) => setCustomForm(prev => ({ ...prev, context: e.target.value }))}
                                            placeholder="Describe the situation, your goal, and who the AI should play..."
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white h-32 resize-none focus:outline-none focus:border-emerald-500/50 transition-colors"
                                        />
                                    </div>

                                    <div className="flex gap-3 pt-4">
                                        <button
                                            onClick={() => setShowCustomModal(false)}
                                            className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-400 hover:bg-white/5 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleSaveCustomScenario}
                                            className="flex-1 px-4 py-3 rounded-xl font-bold bg-emerald-500 text-white hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
                                        >
                                            Save & Start
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )
                }
            </AnimatePresence >

            {/* AlterEgo Selector Modal (NEW) */}
            <AnimatePresence>
                {
                    showPersonaSelector && (
                        <AlterEgoSelector
                            targetLanguage={targetLanguage}
                            onSelect={(persona) => {
                                setSelectedPersona(persona);
                                setRoleplayMode('social_sim');
                                setShowPersonaSelector(false);
                            }}
                            onCancel={() => setShowPersonaSelector(false)}
                        />
                    )
                }
            </AnimatePresence >

            {/* Behavioral Forensic Report Modal (NEW) */}
            <AnimatePresence>
                {
                    forensicReport && (
                        <BehavioralForensicReportView
                            report={forensicReport}
                            onClose={() => setForensicReport(null)}
                            onRetry={() => {
                                setForensicReport(null);
                                clearChat();
                            }}
                        />
                    )
                }
            </AnimatePresence >
        </div >
    );
};

export default RoleplayArena;
