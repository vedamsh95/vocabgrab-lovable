import React, { useState, useEffect, useRef } from 'react';
import { useRoleplay, type AIProvider } from '../../hooks/useRoleplay';
// import { useAudioRecorder } from '../../hooks/useAudioRecorder'; // Fallback handled inside useNativeSpeech now
import { useGroqWhisper } from '../../hooks/useGroqWhisper';
import { useTTS } from '../../hooks/useTTS';
import { useLocation } from 'react-router-dom';
import { Mic, Send, RotateCcw, AlertCircle, Sparkles, Wand2, Zap, Briefcase, Coffee, Heart, Star, Activity, ChevronLeft, Radio, BookOpen, Target, MessageSquare, Bot, X, User, Award, Flag, Lightbulb, CheckCircle, MessageCircle, Brain } from 'lucide-react';
import { useNano } from '../../hooks/useNano';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import type { MissionReport } from '../../types/mission_report';
import type { AlterEgo, BehavioralForensicReport, SocialSimDifficulty } from '../../types/behavioral_forensics';
import { AnimatedMessage } from './AnimatedMessage';
import { RoleplayWalkieTalkieView } from './RoleplayWalkieTalkieView';
import { useNativeSpeech } from '../../hooks/useNativeSpeech';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import AlterEgoSelector from './AlterEgoSelector';
import StrategicHintsPanel from './StrategicHintsPanel';
import BehavioralForensicReportView from './BehavioralForensicReportView';
import { type RoleplayMode } from './ModeSelector';
import GenerateScenarioModal from './GenerateScenarioModal';
import { type RoleplayScenario } from '../../lib/presetScenarios';
import { SOCIAL_SIM_ARCHETYPES } from '../../lib/prompts';
import MissionBriefing from './MissionBriefing';
import SettingsDrawer from './SettingsDrawer';
import MissionIntelPanel from './MissionIntelPanel';
import { PageLayout } from '../Layout/PageLayout';
import { PageHeader } from '../Layout/PageHeader';
import { supabase } from '../../lib/auth';
import { useUsageStore } from '../../store/useUsageStore';
import { UsageBadge } from '../Common/UsageBadge';
import { LimitModal } from '../Common/LimitModal';
import { logActivity } from '../../lib/analytics';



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
    const [sttProvider] = useState<'groq' | 'local'>('groq');
    // Gemini Nano Integration
    const { isReady: isNanoReady, checkGrammar, generateReplies } = useNano();
    const [suggestedReplies, setSuggestedReplies] = useState<string[]>([]);
    const [isNanoProcessing, setIsNanoProcessing] = useState(false);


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
    const [socialDifficulty, setSocialDifficulty] = useState<SocialSimDifficulty>('Intermediate');
    const [forensicReport, setForensicReport] = useState<BehavioralForensicReport | null>(null);

    // Mobile Navigation State
    const [activeMobileTab, setActiveMobileTab] = useState<'settings' | 'chat' | 'lessons'>('chat');
    // Walkie Talkie Mode Toggle (Default: False/Text Mode)
    const [isWalkieTalkie, setIsWalkieTalkie] = useState(false);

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
    const [nativeLanguage, setNativeLanguage] = useState('English');
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setIsAdmin(!!session?.user?.user_metadata?.is_admin);
        });
        // Fetch usage on mount
        useUsageStore.getState().fetchUsage();
    }, []);

    const { isLimitReached } = useUsageStore();
    const [showLimitModal, setShowLimitModal] = useState(false);
    const [limitFeature, setLimitFeature] = useState<'roleplay_turns' | 'forensic_reports'>('roleplay_turns');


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

            // Auto-start for Blueprint missions
            setSelectedPreset(mission);
            setMissionStarted(true);
        }
    }, [location.state]);


    // Model Selection
    const [geminiModels, setGeminiModels] = useState<any[]>([]);
    const [selectedModel, setSelectedModel] = useState('');
    const [isLoadingModels, setIsLoadingModels] = useState(false);

    // Voice State (Restored)
    const [autoPlay, setAutoPlay] = useState(false);
    const { speak, stop: stopTTS, isSpeaking } = useTTS();

    // NATIVE SPEECH INTEGRATION
    const { isRecording, startRecording, stopRecording, text: recordedText } = useNativeSpeech(targetLanguage === 'Spanish' ? 'es-ES' : 'en-US');
    const { transcribe, isLoading: isTranscribing, progress: sttProgress } = useGroqWhisper();

    // Auto-update input when native speech returns text
    useEffect(() => {
        if (recordedText) {
            setInput(recordedText);
        }
    }, [recordedText]);

    // Determine active provider and key based on Admin status
    // Non-admins are FORCED to use 'gemini' (backend) with explicit empty key
    const currentProvider = isAdmin ? provider : 'gemini';
    const currentKey = isAdmin ? (provider === 'groq' ? groqKey : geminiKey) : '';

    // RESTORED HOOK
    const { messages, sendMessage, isLoading, error, clearChat, analyzeMission, generateForensicReport, completedObjectives, setCompletedObjectives } = useRoleplay({
        apiKey: currentKey,
        model: selectedModel,
        provider: currentProvider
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
                speak(lastMsg.text, targetLanguage).catch(e => console.error("AutoPlay Error", e));
            }
        }
    }, [messages, autoPlay, isLoading]);

    const handleToggleRecording = async () => {
        if (isRecording) {
            const result = await stopRecording();

            // Only transcribe if it's a BLOB (Web Fallback)
            // Native returns text directly via the 'recordedText' effect
            if (result instanceof Blob && activeKey) {
                const langCode = targetLanguage === 'English' ? 'en' :
                    targetLanguage === 'Spanish' ? 'es' :
                        targetLanguage === 'French' ? 'fr' :
                            targetLanguage === 'German' ? 'de' :
                                targetLanguage === 'Japanese' ? 'ja' :
                                    targetLanguage === 'Chinese' ? 'zh' : 'en';

                const transcription = await transcribe(result, activeKey, langCode, sttProvider);
                if (transcription.text) {
                    setInput(transcription.text);
                }
            }
        } else {
            await startRecording();
        }
    };



    // Generate Smart Replies when AI speaks
    useEffect(() => {
        if (!isNanoReady || messages.length === 0) return;

        const lastMsg = messages[messages.length - 1];
        if (lastMsg.role === 'model') {
            generateReplies(lastMsg.text).then(replies => {
                setSuggestedReplies(replies);
            });
        }
    }, [messages, isNanoReady]);

    const handleMagicWand = async () => {
        if (!input.trim() || !isNanoReady) return;
        setIsNanoProcessing(true);
        try {
            const corrected = await checkGrammar(input);
            setInput(corrected);
        } catch (err) {
            console.error('Grammar check failed', err);
        } finally {
            setIsNanoProcessing(false);
        }
    };

    const handleSend = () => {
        if (!input.trim() || isLoading) return;

        setSuggestedReplies([]); // Clear suggestions on send

        // Usage Check
        if (!isAdmin && isLimitReached('roleplay_turns')) {
            setLimitFeature('roleplay_turns');
            setShowLimitModal(true);
            return;
        }

        sendMessage(
            input,
            selectedPreset || activeScenario.name,
            register,
            targetLanguage,
            nativeLanguage,
            false,
            roleplayMode,
            stressContext,
            selectedPersona || undefined,
            socialDifficulty
        ).catch(err => console.error("Failed to send message:", err));
        setInput('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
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

            // Usage Check for Forensics
            if (!isAdmin && isLimitReached('forensic_reports')) {
                setLimitFeature('forensic_reports');
                setShowLimitModal(true);
                setIsAnalyzing(false);
                return;
            }

            const forensic = await generateForensicReport(context, selectedPersona, targetLanguage, nativeLanguage);
            if (forensic) {
                setForensicReport(forensic);
            }
        } else {
            const report = await analyzeMission(context, targetLanguage, nativeLanguage);
            if (report) {
                setMissionReport(report);
            }
        }
        setIsAnalyzing(false);
    };

    // Handle mission start from briefing
    const handleStartMission = (scenario: RoleplayScenario, mode: RoleplayMode, difficulty?: SocialSimDifficulty) => {
        setSelectedPreset(scenario);
        setRoleplayMode(mode);
        if (difficulty) setSocialDifficulty(difficulty);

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
        // Analytics
        logActivity('ROLEPLAY_START', {
            scenario: scenario.scenario_name,
            mode,
            difficulty: difficulty || 'Normal',
            target_lang: targetLanguage
        }, scenario.id);
    };

    const handleBack = () => {
        setMissionStarted(false);
        clearChat();
    };

    const handleRestart = () => {
        clearChat();
        setCompletedObjectives([]); // Reset objectives
        // Keep same scenario/settings
    };

    // Show Mission Briefing if not started
    if (!missionStarted) {
        return (
            <>
                <MissionBriefing
                    targetLanguage={targetLanguage}
                    nativeLanguage={nativeLanguage}
                    onLanguageChange={setTargetLanguage}
                    onNativeLanguageChange={setNativeLanguage}
                    onStartMission={handleStartMission}
                    onOpenSettings={() => setShowSettingsDrawer(true)}
                    onOpenGenerate={(mode) => {
                        setRoleplayMode(mode);
                        setShowGenerateModal(true);
                    }}
                />,
                <GenerateScenarioModal
                    isOpen={showGenerateModal}
                    onClose={() => setShowGenerateModal(false)}
                    mode={roleplayMode}
                    targetLanguage={targetLanguage}
                    nativeLanguage={nativeLanguage}
                    onScenarioReady={(scenario) => {
                        handleStartMission(scenario as RoleplayScenario, roleplayMode);
                    }}
                />
                <SettingsDrawer
                    isOpen={showSettingsDrawer}
                    onClose={() => setShowSettingsDrawer(false)}
                    targetLanguage={targetLanguage}
                    onTargetLanguageChange={setTargetLanguage}
                    nativeLanguage={nativeLanguage}
                    onNativeLanguageChange={setNativeLanguage}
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
                    isAdmin={isAdmin}
                />
            </>
        );
    }

    // Immersive State Calculation
    const getImmersiveState = () => {
        if (roleplayMode === 'stress') {
            const score = latestFeedback?.sentiment_score || 0;
            if (score <= -4) return { color: 'shadow-red-500/20 border-red-500/30', glow: 'bg-red-500/5' };
            if (score < 0) return { color: 'shadow-amber-500/20 border-amber-500/30', glow: 'bg-amber-500/5' };
            return { color: 'shadow-emerald-500/20 border-emerald-500/30', glow: 'bg-emerald-500/5' };
        }
        if (roleplayMode === 'social_sim') {
            const aggression = latestFeedback?.turn_analysis?.ai_aggression_intensity ?? 0; // Default to 0 if undefined
            if (aggression >= 7) return { color: 'shadow-red-500/20 border-red-500/30', glow: 'bg-red-500/5' };
            if (aggression >= 4) return { color: 'shadow-amber-500/20 border-amber-500/30', glow: 'bg-amber-500/5' };
            return { color: 'shadow-emerald-500/20 border-emerald-500/30', glow: 'bg-emerald-500/5' };
        }
        return { color: 'shadow-slate-500/10 border-border-default', glow: '' };
    };
    const immersiveState = getImmersiveState();

    return (
        <PageLayout variant="full" noPadding className="h-screen xl:min-h-screen bg-bg-base relative overflow-hidden xl:overflow-auto">
            <div className="hidden xl:block">
                <PageHeader
                    title="Roleplay Arena"
                    subtitle="Immersive Chat Simulations"
                    backUrl="/dashboard"
                    actions={<UsageBadge feature="roleplay_turns" />}
                />
            </div>
            {/* Mobile: Auto height. Desktop: Fixed height for side-by-side. */}
            {/* Main Wrapper: Responsive Natural Flow */}
            <div className="max-w-[1600px] mx-auto w-full h-full flex flex-col xl:flex-row xl:gap-6 p-0 xl:p-6 relative">

                {/* MOBILE HEADER (Fixed Top) */}
                <div className="xl:hidden fixed top-0 left-0 right-0 h-[120px] shrink-0 bg-bg-base/95 backdrop-blur-2xl border-b border-border-default z-[80]">
                    <div className="flex flex-col w-full h-full pt-[max(20px,env(safe-area-inset-top))]">
                        {/* 1. Top Row: Identity & Navigation */}
                        <div className="flex items-center justify-between px-4 py-3">
                            <button onClick={() => window.history.back()} className="p-2 -ml-2 text-text-muted hover:text-text-primary">
                                <ChevronLeft size={24} />
                            </button>

                            <div className="flex flex-col items-center">
                                <div className="flex items-center gap-2">
                                    <span className={clsx("w-2 h-2 rounded-full animate-pulse", roleplayMode === 'stress' ? "bg-red-500" : "bg-emerald-500")} />
                                    <span className="text-sm font-bold text-text-primary">
                                        {selectedPersona?.name || activeScenario.name}
                                    </span>
                                </div>
                                <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
                                    {roleplayMode === 'stress' ? 'STRESS TEST' : roleplayMode === 'social_sim' ? 'SOCIAL SIM' : 'PRACTICE'}
                                </span>
                            </div>

                            <button onClick={handleRestart} className="p-2 -mr-2 text-text-muted hover:text-text-primary">
                                <RotateCcw size={20} />
                            </button>
                        </div>

                        {/* 2. Tabs Row: Mode Switchers */}
                        <div className="flex items-center justify-around pb-2 px-2">
                            <button
                                onClick={() => setIsWalkieTalkie(!isWalkieTalkie)}
                                className={clsx(
                                    "px-4 py-1.5 rounded-full text-xs font-bold transition-all border",
                                    isWalkieTalkie
                                        ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                                        : "bg-bg-elevated text-text-muted border-transparent"
                                )}
                            >
                                <Radio size={14} className="inline mr-1" />
                                {isWalkieTalkie ? 'Chat' : 'Walkie'}
                            </button>
                            <button
                                onClick={() => setActiveMobileTab(activeMobileTab === 'lessons' ? 'chat' : 'lessons')}
                                className={clsx(
                                    "px-4 py-1.5 rounded-full text-xs font-bold transition-all border",
                                    activeMobileTab === 'lessons'
                                        ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                                        : "bg-bg-elevated text-text-muted border-transparent hover:text-text-primary"
                                )}
                            >
                                <BookOpen size={14} className="inline mr-1" />
                                Lessons
                            </button>
                            <button
                                onClick={() => setActiveMobileTab(activeMobileTab === 'settings' ? 'chat' : 'settings')}
                                className={clsx(
                                    "px-4 py-1.5 rounded-full text-xs font-bold transition-all border",
                                    activeMobileTab === 'settings'
                                        ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                                        : "bg-bg-elevated text-text-muted border-transparent hover:text-text-primary"
                                )}
                            >
                                <Target size={14} className="inline mr-1" />
                                Overview
                            </button>
                        </div>
                    </div>
                </div>

                {/* DESKTOP SIDEBAR: Mission Intel */}
                <div className="hidden xl:flex w-80 flex-col shrink-0 overflow-hidden">
                    <ErrorBoundary label="Mission Intel">
                        <MissionIntelPanel
                            scenario={selectedPreset}
                            mode={roleplayMode}
                            stressContext={stressContext}
                            latestFeedback={latestFeedback}
                            messageCount={messages.length}
                            completedObjectives={completedObjectives}
                            onToggleVoice={() => {
                                console.log("Toggle Voice, current:", !autoPlay);
                                setAutoPlay(!autoPlay);
                                if (isSpeaking) stopTTS();
                            }}
                            isVoiceEnabled={autoPlay}
                            onReset={handleRestart}
                            onOpenSettings={() => setShowSettingsDrawer(true)}
                            onBack={handleBack}
                        />
                    </ErrorBoundary>
                </div>

                {/* Limit Modal */}
                <LimitModal
                    isOpen={showLimitModal}
                    onClose={() => setShowLimitModal(false)}
                    feature={limitFeature}
                />

                {/* SettingsDrawer for API keys and model selection */}
                <SettingsDrawer
                    isOpen={showSettingsDrawer}
                    onClose={() => setShowSettingsDrawer(false)}
                    targetLanguage={targetLanguage}
                    onTargetLanguageChange={setTargetLanguage}
                    nativeLanguage={nativeLanguage}
                    onNativeLanguageChange={setNativeLanguage}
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
                    isAdmin={isAdmin}
                />

                {/* Main Workspace (Middle) */}
                <motion.div
                    layout
                    className={clsx(
                        "flex-1 flex flex-col relative min-w-0 xl:min-w-[350px] transition-all duration-500 xl:rounded-3xl border-0 xl:border overflow-hidden",
                        immersiveState.color
                    )}
                >
                    {/* Ambient Background Glow */}
                    <div className={clsx("absolute inset-0 pointer-events-none transition-colors duration-1000", immersiveState.glow)} />

                    {/* WALKIE TALKIE VIEW (MODAL-LIKE BUT RESPECTS HEADER) */}
                    <AnimatePresence>
                        {isWalkieTalkie && (
                            <motion.div
                                initial={{ opacity: 0, y: 50 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 50 }}
                                className="xl:hidden fixed inset-0 z-[60] bg-bg-base pt-[120px]"
                            >
                                <RoleplayWalkieTalkieView
                                    isRecording={isRecording}
                                    isProcessing={isLoading || isTranscribing}
                                    onStartRecording={handleToggleRecording}
                                    onStopRecording={handleToggleRecording}
                                    personaName={selectedPersona?.name || stressContext?.ai_persona?.name || activeScenario.stressProfile?.ai_persona.name || "AI Tutor"}
                                    lastFeedback={(() => {
                                        const analysis = (latestFeedback as any)?.turn_analysis;
                                        const hint = analysis?.next_turn_hint;
                                        if (typeof hint === 'string') return hint;
                                        if (typeof hint === 'object' && hint !== null) return hint.target_word || hint.grammar_tip || "Listen carefully...";
                                        return (latestFeedback as any)?.feedback || "Ready to speak?";
                                    })()}
                                    sentiment={roleplayMode === 'stress' ? 'stress' : undefined}
                                >
                                    <MissionIntelPanel
                                        scenario={selectedPreset}
                                        mode={roleplayMode}
                                        stressContext={stressContext}
                                        latestFeedback={latestFeedback}
                                        messageCount={messages.length}
                                        completedObjectives={completedObjectives}
                                        onToggleVoice={() => setAutoPlay(!autoPlay)}
                                        isVoiceEnabled={autoPlay}
                                        onReset={handleRestart}
                                        onOpenSettings={() => setShowSettingsDrawer(true)}
                                        onBack={handleBack}
                                    />
                                </RoleplayWalkieTalkieView>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* CHAT INTERFACE AREA */}
                    <div className="flex-1 flex flex-col bg-transparent overflow-hidden">

                        {/* Message Scrollable Area */}
                        <div className={clsx(
                            "flex-1 overflow-y-auto p-4 md:p-6 space-y-6",
                            "xl:pt-6 pt-[140px]", // Header offset
                            "pb-[calc(139px+env(safe-area-inset-bottom))] xl:pb-40"
                        )}>
                            {messages.length === 0 && (
                                <div className="min-h-[50vh] flex flex-col items-center justify-center text-text-muted opacity-50">
                                    <MessageSquare size={48} className="mb-4" />
                                    <p>Start the conversation!</p>
                                </div>
                            )}

                            <AnimatePresence initial={false}>
                                {messages.map((msg, idx) => (
                                    <AnimatedMessage
                                        key={idx}
                                        message={msg}
                                    />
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
                                    <div className="bg-bg-elevated border border-border-default p-4 rounded-2xl rounded-tl-none flex gap-1 items-center">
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

                            <div ref={messagesEndRef} className="pt-4" />
                        </div>

                        {/* Input Area - Truly Fixed to Bottom Nav Dock */}
                        <div className={clsx(
                            "fixed bottom-[calc(4rem+env(safe-area-inset-bottom)+2px)] inset-x-0 z-[60] px-4",
                            "xl:static xl:inset-auto xl:bg-transparent xl:pb-4 xl:pt-4",
                            "pointer-events-none"
                        )}>
                            {/* Wrapper for pointer events */}
                            <div className="pointer-events-auto max-w-4xl mx-auto w-full">
                                {/* Smart Replies (Nano) */}
                                {isNanoReady && suggestedReplies.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-3 px-4 justify-center">
                                        {suggestedReplies.map((reply, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setInput(reply)}
                                                className="px-3 py-1.5 rounded-full bg-bg-elevated/80 backdrop-blur-md border border-border-subtle text-xs text-text-secondary hover:border-primary hover:text-primary transition-colors flex items-center gap-1.5 animate-in fade-in slide-in-from-bottom-2 shadow-sm"
                                            >
                                                <Zap size={10} className="text-warning" />
                                                {reply}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                <motion.div
                                    layout
                                    className={clsx(
                                        "rounded-full bg-bg-surface/90 backdrop-blur-xl border border-border-default p-2 pl-4 flex items-center gap-2 shadow-2xl transition-all duration-300",
                                        (isRecording || input.trim()) ? "shadow-emerald-500/10 border-emerald-500/20" : ""
                                    )}
                                >
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        // Removed onKeyDown to prevent stuck keys on mobile, handled by Enter Key Hint or manual send for now
                                        // Re-adding but carefully.
                                        onKeyDown={handleKeyDown}
                                        placeholder={`Say something in ${targetLanguage}...`}
                                        className="flex-1 bg-transparent text-text-primary placeholder-text-muted outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-lg text-base selection:bg-primary/30 min-h-[44px]"
                                        disabled={isLoading || isRecording || isTranscribing}
                                    />

                                    {/* Controls Group */}
                                    <div className="flex items-center gap-1 bg-bg-elevated rounded-full p-1 border border-border-default">
                                        {/* Magic Wand (Grammar Check) */}
                                        {isNanoReady && input.length > 0 && (
                                            <button
                                                onClick={handleMagicWand}
                                                disabled={isNanoProcessing}
                                                className="w-9 h-9 rounded-full transition-all flex items-center justify-center text-text-muted hover:text-purple-400 hover:bg-purple-400/10"
                                                title="Instant Grammar Fix (Local AI)"
                                            >
                                                <Wand2 size={16} className={isNanoProcessing ? "animate-pulse" : ""} />
                                            </button>
                                        )}
                                        <button
                                            onClick={handleToggleRecording}
                                            className={clsx(
                                                "w-9 h-9 rounded-full transition-all flex items-center justify-center relative overflow-hidden",
                                                isRecording
                                                    ? "bg-red-500 text-white shadow-lg shadow-red-500/30"
                                                    : "hover:bg-bg-elevated text-text-muted hover:text-text-primary"
                                            )}
                                            title={isRecording ? "Stop Recording" : "Speak"}
                                            disabled={isLoading || isTranscribing}
                                        >
                                            {isTranscribing ? (
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : (isRecording ? <div className="w-3 h-3 bg-white rounded-sm animate-pulse" /> : <Mic size={18} />)}
                                        </button>

                                        <button
                                            onClick={handleSend}
                                            disabled={isLoading || !input.trim() || isTranscribing}
                                            className={clsx(
                                                "w-9 h-9 rounded-full transition-all flex items-center justify-center",
                                                isLoading || !input.trim()
                                                    ? "text-text-disabled cursor-not-allowed"
                                                    : "bg-primary text-white hover:bg-primary/80 shadow-lg shadow-primary/30"
                                            )}
                                        >
                                            <Send size={18} />
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                            {isTranscribing && sttProgress && (
                                <div className="mt-2 text-xs text-text-muted text-center animate-pulse">
                                    {sttProgress.status === 'progress'
                                        ? `Downloading Speech Model... ${Math.round(sttProgress.progress || 0)}%`
                                        : sttProgress.status}
                                </div>
                            )}



                        </div>
                    </div>
                </motion.div>

                {/* MOBILE ACTION SHEETS (Drawer Implementation) */}
                <AnimatePresence>
                    {(activeMobileTab === 'lessons' || activeMobileTab === 'settings') && (
                        <>
                            {/* Backdrop */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setActiveMobileTab('chat')}
                                className="xl:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[110]"
                            />
                            {/* Sheet Content */}
                            <motion.div
                                initial={{ y: "100%" }}
                                animate={{ y: 0 }}
                                exit={{ y: "100%" }}
                                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                                className="xl:hidden fixed inset-x-0 bottom-0 z-[120] bg-bg-surface rounded-t-[32px] border-t border-white/10 shadow-2xl h-[85vh] flex flex-col overflow-hidden"
                            >
                                {/* Drawer Handle */}
                                <div className="h-10 flex items-center justify-center shrink-0">
                                    <div className="w-12 h-1.5 bg-white/20 rounded-full" />
                                </div>

                                {/* Content Area */}
                                <div className="flex-1 overflow-y-auto px-6 pb-20">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-xl font-bold text-text-primary capitalize">
                                            {activeMobileTab === 'lessons' ? 'Mission Intel' : 'Mission Overview'}
                                        </h2>
                                        <button
                                            onClick={() => setActiveMobileTab('chat')}
                                            className="p-2 bg-white/5 rounded-full text-text-muted"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>

                                    {activeMobileTab === 'settings' ? (
                                        <MissionIntelPanel
                                            scenario={selectedPreset}
                                            mode={roleplayMode}
                                            stressContext={stressContext}
                                            latestFeedback={latestFeedback}
                                            messageCount={messages.length}
                                            completedObjectives={completedObjectives}
                                            onToggleVoice={() => setAutoPlay(!autoPlay)}
                                            isVoiceEnabled={autoPlay}
                                            onReset={handleRestart}
                                            onOpenSettings={() => setShowSettingsDrawer(true)}
                                            onBack={handleBack}
                                        />
                                    ) : (
                                        /* Lessons Tab: Show AI Feedback / Lesson Panel Content */
                                        <div className="space-y-6">
                                            {roleplayMode === 'social_sim' ? (
                                                <div className="space-y-6">
                                                    {/* Persona Sync Meter */}
                                                    <div className="space-y-2">
                                                        <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                                                            <User size={14} /> Persona Sync
                                                        </h3>
                                                        <div className="h-2 bg-bg-elevated rounded-full overflow-hidden">
                                                            <motion.div
                                                                className="h-full bg-gradient-to-r from-purple-500 to-emerald-500 rounded-full"
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${latestFeedback?.turn_analysis?.persona_sync_score || 100}%` }}
                                                                transition={{ duration: 0.5 }}
                                                            />
                                                        </div>
                                                        <div className="text-center font-mono text-xs text-text-muted">
                                                            {latestFeedback?.turn_analysis?.persona_sync_score ?? 100}%
                                                        </div>
                                                    </div>

                                                    {/* Strategic Hints */}
                                                    <ErrorBoundary label="Strategic Hints">
                                                        <StrategicHintsPanel
                                                            isVisible={true}
                                                            turnAnalysis={latestFeedback?.turn_analysis}
                                                            nextTurnHint={latestFeedback?.turn_analysis?.next_turn_hint || latestFeedback?.next_turn_hint}
                                                            betterResponseOptions={latestFeedback?.turn_analysis?.better_response}
                                                        />
                                                    </ErrorBoundary>

                                                    {/* Director Feedback */}
                                                    {latestFeedback?.director_feedback && (
                                                        <div className="p-3 rounded-xl bg-warning/10 border border-warning/20 text-xs text-warning">
                                                            <span className="font-bold">💡 Director:</span> {latestFeedback.director_feedback}
                                                        </div>
                                                    )}

                                                    {/* End Mission Button */}
                                                    <div className="pt-6 border-t border-border-default">
                                                        <button
                                                            onClick={handleEndMission}
                                                            disabled={isAnalyzing || messages.length < 2}
                                                            className="w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 hover:bg-purple-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            {isAnalyzing ? (
                                                                <><RotateCcw className="animate-spin" size={14} /> Analyzing...</>
                                                            ) : (
                                                                <><Award size={14} /> Generate Forensic Report</>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : roleplayMode === 'stress' ? (
                                                <div className="space-y-6">
                                                    {/* Sentiment Gauge */}
                                                    <div className="space-y-2">
                                                        <div className="flex justify-between text-xs text-text-muted uppercase font-bold tracking-wider">
                                                            <span>Hostile</span>
                                                            <span>Neutral</span>
                                                            <span>Friendly</span>
                                                        </div>
                                                        <div className="h-2 bg-bg-elevated rounded-full overflow-hidden relative">
                                                            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-border-default -translate-x-1/2" />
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
                                                        <div className="text-center font-mono text-xs text-text-muted">
                                                            Score: {latestFeedback?.sentiment_score || 0}
                                                        </div>
                                                    </div>

                                                    {/* Strategic Hints */}
                                                    <ErrorBoundary label="Strategic Hints">
                                                        <StrategicHintsPanel
                                                            isVisible={true}
                                                            turnAnalysis={latestFeedback?.turn_analysis}
                                                            nextTurnHint={latestFeedback?.turn_analysis?.next_turn_hint || latestFeedback?.next_turn_hint}
                                                            betterResponseOptions={latestFeedback?.better_response}
                                                        />
                                                    </ErrorBoundary>

                                                    {/* Director Feedback */}
                                                    {latestFeedback?.director_feedback && (
                                                        <div className="p-3 rounded-xl bg-warning/10 border border-warning/20 text-xs text-warning">
                                                            <span className="font-bold">💡 Director:</span> {latestFeedback.director_feedback}
                                                        </div>
                                                    )}

                                                    {/* End Mission Button */}
                                                    <div className="pt-6 border-t border-border-default">
                                                        <button
                                                            onClick={handleEndMission}
                                                            disabled={isAnalyzing || messages.length < 2}
                                                            className="w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            {isAnalyzing ? (
                                                                <><RotateCcw className="animate-spin" size={14} /> Analyzing...</>
                                                            ) : (
                                                                <><Flag size={14} /> End Mission Report</>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                /* Standard Mode - Grammar & Feedback */
                                                !latestFeedback ? (
                                                    <div className="h-full flex flex-col items-center justify-center text-center p-6 text-text-muted opacity-50">
                                                        <Lightbulb size={48} className="mb-4" />
                                                        <p className="text-sm">Start chatting to receive real-time feedback on your grammar and tone.</p>
                                                    </div>
                                                ) : (
                                                    <AnimatePresence mode="wait">
                                                        <motion.div
                                                            key={messages.length}
                                                            initial={{ opacity: 0, x: 20 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            className="space-y-6"
                                                        >
                                                            {/* Grammar Correction */}
                                                            <div className="space-y-2">
                                                                <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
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
                                                                <p className="text-xs text-text-muted leading-relaxed">
                                                                    {latestFeedback.explanation}
                                                                </p>
                                                            </div>

                                                            {/* Better Ways to Say It */}
                                                            <div className="space-y-2">
                                                                <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                                                                    <MessageCircle size={14} /> Better Phrasing
                                                                </h3>
                                                                <div className="space-y-2">
                                                                    {(latestFeedback.better_ways_to_say || []).map((phrase: string, i: number) => (
                                                                        <div key={i} className="p-3 rounded-xl bg-bg-elevated border border-border-default text-sm text-text-secondary">
                                                                            {phrase}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>

                                                            {/* Pragmatic Analysis */}
                                                            <div className="space-y-2">
                                                                <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                                                                    <Sparkles size={14} /> Tone Analysis
                                                                </h3>
                                                                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-sm text-purple-700 leading-relaxed">
                                                                    {latestFeedback.pragmatic_analysis}
                                                                </div>
                                                            </div>

                                                            {/* End Session Button */}
                                                            <div className="pt-6 border-t border-border-default">
                                                                <button
                                                                    onClick={handleEndMission}
                                                                    disabled={isAnalyzing || messages.length < 2}
                                                                    className="w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                                                >
                                                                    {isAnalyzing ? (
                                                                        <><RotateCcw className="animate-spin" size={14} /> Analyzing...</>
                                                                    ) : (
                                                                        <><Award size={14} /> Generate Session Report</>
                                                                    )}
                                                                </button>
                                                            </div>
                                                        </motion.div>
                                                    </AnimatePresence>
                                                )
                                            )}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

                {/* Right Sidebar: Lesson Panel or Mission Control */}
                <div className={clsx(
                    "w-full xl:w-80 flex flex-col gap-6 shrink-0 bg-bg-surface rounded-3xl border border-border-default overflow-hidden transition-all duration-300",
                    activeMobileTab === 'lessons' ? "flex h-full overflow-y-auto" : "hidden xl:flex"
                )}>
                    <div className="p-4 border-b border-border-default flex items-center gap-2 bg-bg-elevated">
                        {roleplayMode === 'stress' ? <Activity size={18} className="text-error" /> : <BookOpen size={18} className="text-primary" />}
                        <h2 className="font-bold text-text-primary text-sm uppercase tracking-wider">
                            {roleplayMode === 'stress' ? 'Mission Control' : 'Lesson Panel'}
                        </h2>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-6">
                        {roleplayMode === 'social_sim' ? (
                            // SOCIAL SIMULATOR MODE - Tactical Options
                            <div className="space-y-6">
                                {/* Persona Sync Meter */}
                                <div className="space-y-2">
                                    <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                                        <User size={14} /> Persona Sync
                                    </h3>
                                    <div className="h-2 bg-bg-elevated rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-gradient-to-r from-purple-500 to-emerald-500 rounded-full"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${latestFeedback?.turn_analysis?.persona_sync_score || 100}%` }}
                                            transition={{ duration: 0.5 }}
                                        />
                                    </div>
                                    <div className="text-center font-mono text-xs text-text-muted">
                                        {latestFeedback?.turn_analysis?.persona_sync_score ?? 100}%
                                    </div>
                                </div>

                                {/* Strategic Hints Panel (Replaced TacticalOptions) */}
                                <ErrorBoundary label="Strategic Hints">
                                    <StrategicHintsPanel
                                        isVisible={true}
                                        turnAnalysis={latestFeedback?.turn_analysis}
                                        nextTurnHint={latestFeedback?.turn_analysis?.next_turn_hint || latestFeedback?.next_turn_hint}
                                        betterResponseOptions={latestFeedback?.turn_analysis?.better_response}
                                    />
                                </ErrorBoundary>

                                {/* Director Feedback */}
                                {latestFeedback?.director_feedback && (
                                    <div className="p-3 rounded-xl bg-warning/10 border border-warning/20 text-xs text-warning">
                                        <span className="font-bold">💡 Director:</span> {latestFeedback.director_feedback}
                                    </div>
                                )}

                                {/* End Mission Button */}
                                <div className="pt-6 border-t border-border-default">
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
                                    <div className="flex justify-between text-xs text-text-muted uppercase font-bold tracking-wider">
                                        <span>Hostile</span>
                                        <span>Neutral</span>
                                        <span>Friendly</span>
                                    </div>
                                    <div className="h-2 bg-bg-elevated rounded-full overflow-hidden relative">
                                        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-border-default -translate-x-1/2" />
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
                                    <div className="text-center font-mono text-xs text-text-muted">
                                        Score: {latestFeedback?.sentiment_score || 0}
                                    </div>
                                </div>

                                {/* Better Replies & Hints Panel (Unified) */}
                                <ErrorBoundary label="Strategic Hints">
                                    <StrategicHintsPanel
                                        isVisible={true}
                                        turnAnalysis={latestFeedback?.turn_analysis}
                                        nextTurnHint={latestFeedback?.turn_analysis?.next_turn_hint || latestFeedback?.next_turn_hint}
                                        betterResponseOptions={latestFeedback?.better_response}
                                    />
                                </ErrorBoundary>

                                {/* Director Feedback */}
                                {latestFeedback?.director_feedback && (
                                    <div className="p-3 rounded-xl bg-warning/10 border border-warning/20 text-xs text-warning">
                                        <span className="font-bold">💡 Director:</span> {latestFeedback.director_feedback}
                                    </div>
                                )}

                                {/* End Mission Button */}
                                <div className="pt-6 border-t border-border-default">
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
                                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-text-muted opacity-50">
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
                                            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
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
                                            <p className="text-xs text-text-muted leading-relaxed">
                                                {latestFeedback.explanation}
                                            </p>
                                        </div>

                                        {/* Better Ways to Say It */}
                                        <div className="space-y-2">
                                            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                                                <MessageCircle size={14} /> Better Phrasing
                                            </h3>
                                            <div className="space-y-2">
                                                {(latestFeedback.better_ways_to_say || []).map((phrase, i) => (
                                                    <div key={i} className="p-3 rounded-xl bg-bg-elevated border border-border-default text-sm text-text-secondary">
                                                        {phrase}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Pragmatic Analysis */}
                                        <div className="space-y-2">
                                            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                                                <Sparkles size={14} /> Tone Analysis
                                            </h3>
                                            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-sm text-purple-700 leading-relaxed">
                                                {latestFeedback.pragmatic_analysis}
                                            </div>
                                        </div>

                                        {/* End Session Button (Standard Mode) */}
                                        <div className="pt-6 border-t border-border-default">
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
                                        <div className="pt-6 border-t border-border-default">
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
                            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-bg-base/90 backdrop-blur-md">
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="w-full max-w-md bg-bg-elevated border border-white/10 rounded-3xl overflow-hidden shadow-2xl p-6"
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
                            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pb-24 bg-bg-base/90 backdrop-blur-lg">
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="w-full max-w-2xl bg-bg-elevated border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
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
                                    <div className="p-6 border-t border-border-default bg-bg-elevated flex gap-3">
                                        <button
                                            onClick={() => { setMissionReport(null); /* Could reset chat here */ }}
                                            className="flex-1 py-3 rounded-xl font-bold bg-bg-elevated text-text-primary hover:bg-bg-surface transition-colors border border-border-default"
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


                {/* AlterEgo Selector Modal (NEW) */}
                <AnimatePresence>
                    {
                        showPersonaSelector && (
                            <AlterEgoSelector
                                targetLanguage={targetLanguage}
                                onSelect={(persona, difficulty) => {
                                    setSelectedPersona(persona);
                                    setSocialDifficulty(difficulty);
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
        </PageLayout >
    );
};

export default RoleplayArena;
