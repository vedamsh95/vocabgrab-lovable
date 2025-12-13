import React, { useState, useEffect, useRef } from 'react';
import { useRoleplay, type AIProvider } from '../../hooks/useRoleplay';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useGroqWhisper } from '../../hooks/useGroqWhisper';
import { useTTS } from '../../hooks/useTTS';
import { Send, User, Bot, RefreshCw, Settings, MessageSquare, Briefcase, Coffee, Heart, Cpu, Zap, BookOpen, CheckCircle, Lightbulb, MessageCircle, Mic, Volume2, StopCircle, GraduationCap, Edit, Ear } from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

const SCENARIOS = [
    { id: 'interview', name: 'Job Interview', icon: Briefcase, defaultRegister: 90, description: 'You are interviewing for a job. Impress the hiring manager.' },
    { id: 'cafe', name: 'Ordering Coffee', icon: Coffee, defaultRegister: 50, description: 'Order a drink and a pastry at a local cafe.' },
    { id: 'date', name: 'First Date', icon: Heart, defaultRegister: 20, description: 'Get to know someone on a casual first date.' },
    { id: 'custom', name: 'Custom Scenario', icon: Edit, defaultRegister: 50, description: 'Create your own roleplay scenario.' },
];

const GROQ_MODELS = [
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fast)' },
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
];

const RoleplayArena: React.FC = () => {
    // State
    const [provider, setProvider] = useState<AIProvider>('gemini');
    const [geminiKey, setGeminiKey] = useState('');
    const [groqKey, setGroqKey] = useState('');
    const [sttProvider, setSttProvider] = useState<'groq' | 'local'>('groq');

    const [arenaMode, setArenaMode] = useState<'roleplay' | 'review'>('roleplay');
    const [scenarioId, setScenarioId] = useState('interview');
    const [customScenario, setCustomScenario] = useState({ name: '', description: '' });
    const [contextInput, setContextInput] = useState('');

    const [register, setRegister] = useState(90);
    const [input, setInput] = useState('');
    const [targetLanguage, setTargetLanguage] = useState('Spanish');
    const [isInterruptMode, setIsInterruptMode] = useState(false);

    // Model Selection
    const [geminiModels, setGeminiModels] = useState<any[]>([]);
    const [selectedModel, setSelectedModel] = useState('');
    const [isLoadingModels, setIsLoadingModels] = useState(false);

    // Voice State
    const [autoPlay, setAutoPlay] = useState(false);
    const [audioInputDeviceId, setAudioInputDeviceId] = useState('');
    const { isRecording, startRecording, stopRecording, devices: audioInputDevices } = useAudioRecorder();
    const { transcribe, isLoading: isTranscribing, progress: sttProgress } = useGroqWhisper();
    const { speak, stop: stopTTS, isSpeaking } = useTTS();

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

    const { messages, sendMessage, isLoading, clearChat } = useRoleplay({
        apiKey: activeKey,
        model: selectedModel,
        provider
    });

    const activeScenario = SCENARIOS.find(s => s.id === scenarioId) || SCENARIOS[0];

    useEffect(() => {
        setRegister(activeScenario.defaultRegister);
        if (scenarioId !== 'custom') {
            clearChat();
        }
    }, [scenarioId, activeScenario.defaultRegister, clearChat]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

        // Auto-play TTS for AI messages if enabled
        const lastMsg = messages[messages.length - 1];
        if (autoPlay && lastMsg && lastMsg.role === 'model' && !isLoading) {
            // Updated to pass targetLanguage for correct voice selection
            speak(lastMsg.text, targetLanguage);
        }
    }, [messages, autoPlay, isLoading, targetLanguage]);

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
                        handleSend(result.text);
                    }
                }
            }
        } else {
            await startRecording(audioInputDeviceId);
        }
    };

    const handleSend = (textOverride?: string) => {
        const textToSend = textOverride || input;
        if (!textToSend.trim() || isLoading) return;

        // Determine Scenario Name: Custom or Preset
        const scenarioName = scenarioId === 'custom'
            ? `Custom Roleplay: ${customScenario.name} - ${customScenario.description}`
            : activeScenario.name;

        // If in Review Mode, we skip roleplay logic details but pass context
        sendMessage(
            textToSend,
            scenarioName,
            register,
            targetLanguage,
            isInterruptMode,
            arenaMode,
            contextInput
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
    const latestMsg = messages.slice().reverse().find(m => m.role === 'model');
    const latestFeedback = latestMsg?.feedback;

    return (
        <div className="h-full flex gap-6 p-6 max-w-[1600px] mx-auto overflow-hidden">
            {/* Left Sidebar: Settings */}
            <div className="w-72 flex flex-col gap-6 shrink-0 overflow-y-auto hidden xl:flex">

                {/* API Key Input (Collapsible or just standard) */}
                <div className="glass-panel p-4 rounded-2xl border border-white/10">
                    <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">
                        API Key ({provider})
                    </label>
                    <input
                        type="password"
                        value={activeKey}
                        onChange={(e) => handleKeyChange(e.target.value)}
                        placeholder="..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                    />
                </div>

                {/* Mode Switcher */}
                <div className="glass-panel p-1 rounded-xl border border-white/10 flex">
                    <button
                        onClick={() => { setArenaMode('roleplay'); clearChat(); }}
                        className={clsx(
                            "flex-1 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                            arenaMode === 'roleplay' ? "bg-emerald-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                        )}
                    >
                        <MessageSquare size={16} /> Roleplay
                    </button>
                    <button
                        onClick={() => { setArenaMode('review'); clearChat(); }}
                        className={clsx(
                            "flex-1 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                            arenaMode === 'review' ? "bg-blue-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                        )}
                    >
                        <Ear size={16} /> Speech Mode
                    </button>
                </div>

                {/* Global Settings (Language, AI, Voice) */}
                <div className="glass-panel p-4 rounded-2xl border border-white/10 space-y-4">
                    {/* Target Language */}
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

                    {/* AI Model & Provider */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                                {provider === 'gemini' ? <Cpu size={12} /> : <Zap size={12} />} AI Model
                            </h3>
                            <div className="flex bg-white/5 p-0.5 rounded-lg border border-white/10">
                                <button
                                    onClick={() => setProvider('gemini')}
                                    className={clsx("px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors", provider === 'gemini' ? "bg-blue-500 text-white" : "text-slate-500 hover:text-white")}
                                    title="Gemini"
                                >
                                    Gemini
                                </button>
                                <button
                                    onClick={() => setProvider('groq')}
                                    className={clsx("px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors", provider === 'groq' ? "bg-orange-500 text-white" : "text-slate-500 hover:text-white")}
                                    title="Groq"
                                >
                                    Groq
                                </button>
                            </div>
                        </div>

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

                    {/* Microphone & STT */}
                    <div>
                        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                            <Mic size={12} /> Microphone & Speech
                        </h3>
                        <select
                            value={audioInputDeviceId}
                            onChange={(e) => setAudioInputDeviceId(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50 mb-2"
                        >
                            <option value="" className="bg-slate-900">Default Microphone</option>
                            {audioInputDevices.map(device => (
                                <option key={device.deviceId} value={device.deviceId} className="bg-slate-900">
                                    {device.label || `Mic ${device.deviceId.slice(0, 5)}...`}
                                </option>
                            ))}
                        </select>
                        <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                            <button
                                onClick={() => setSttProvider('groq')}
                                className={clsx("flex-1 py-1 rounded-md text-[10px] font-bold uppercase transition-colors", sttProvider === 'groq' ? "bg-emerald-500 text-white shadow" : "text-slate-400 hover:text-white")}
                            >
                                Groq Whisper
                            </button>
                            <button
                                onClick={() => setSttProvider('local')}
                                className={clsx("flex-1 py-1 rounded-md text-[10px] font-bold uppercase transition-colors", sttProvider === 'local' ? "bg-blue-500 text-white shadow" : "text-slate-400 hover:text-white")}
                            >
                                Local
                            </button>
                        </div>
                        {sttProvider === 'local' && sttProgress && (
                            <p className="text-[10px] text-slate-500 mt-1">
                                Status: {sttProgress.status}
                            </p>
                        )}
                    </div>
                </div>


                {/* Scenario Selector (Only for Roleplay) */}
                {arenaMode === 'roleplay' && (
                    <div className="glass-panel p-4 rounded-2xl border border-white/10">
                        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Settings size={14} /> Scenario
                        </h3>
                        <div className="grid grid-cols-1 gap-2">
                            {SCENARIOS.map(s => (
                                <button
                                    key={s.id}
                                    onClick={() => setScenarioId(s.id)}
                                    className={clsx(
                                        "p-3 rounded-xl flex items-center gap-3 transition-all text-left",
                                        scenarioId === s.id
                                            ? "bg-emerald-500/20 border border-emerald-500/50 text-white"
                                            : "bg-white/5 border border-transparent hover:bg-white/10 text-slate-400"
                                    )}
                                >
                                    <div className={clsx("p-2 rounded-lg", scenarioId === s.id ? "bg-emerald-500/20 text-emerald-400" : "bg-black/20 text-slate-500")}>
                                        <s.icon size={18} />
                                    </div>
                                    <div>
                                        <div className="font-medium text-sm">{s.name}</div>
                                        <div className="text-[10px] opacity-60 line-clamp-1">{s.description}</div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Custom Scenario Inputs */}
                        {scenarioId === 'custom' && (
                            <div className="mt-4 space-y-3 pt-4 border-t border-white/10 animate-in slide-in-from-top-2 fade-in">
                                <div>
                                    <label className="text-[10px] text-slate-500 font-bold uppercase mb-1 block">Scenario Name</label>
                                    <input
                                        type="text"
                                        value={customScenario.name}
                                        onChange={e => setCustomScenario(prev => ({ ...prev, name: e.target.value }))}
                                        placeholder="e.g. Flight Cancellation"
                                        className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 font-bold uppercase mb-1 block">Description / Persona</label>
                                    <textarea
                                        value={customScenario.description}
                                        onChange={e => setCustomScenario(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="e.g. You are an angry airline agent..."
                                        className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50 h-20 resize-none"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Review Mode Context Input */}
                {arenaMode === 'review' && (
                    <div className="glass-panel p-4 rounded-2xl border border-white/10 bg-blue-500/5 border-blue-500/20">
                        <h3 className="text-blue-200 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                            <Lightbulb size={14} /> Context / Topic
                        </h3>
                        <p className="text-xs text-blue-200/60 mb-3">
                            Tell the AI what you are trying to say or do, so it can judge if your tone fits.
                        </p>
                        <textarea
                            value={contextInput}
                            onChange={(e) => setContextInput(e.target.value)}
                            placeholder="e.g. I am explaining a delay to my boss..."
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50 h-24 resize-none"
                        />
                    </div>
                )}

                {/* Register Slider (Hidden for Review Mode?) - Keeping it for now as tone matters */}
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
                        onChange={(e) => setRegister(parseInt(e.target.value))}
                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500 mb-4"
                    />
                </div>
            </div>

            {/* Center: Chat Area or Feedback Report */}
            <div className="flex-1 flex flex-col glass-panel rounded-3xl border border-white/10 overflow-hidden relative min-w-[350px]">
                {/* Header */}
                <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
                    <div className="flex items-center gap-3">
                        <div className={clsx("p-2 rounded-lg", arenaMode === 'review' ? "bg-blue-500/20 text-blue-400" : "bg-emerald-500/20 text-emerald-400")}>
                            {arenaMode === 'review' ? <Ear size={20} /> : <activeScenario.icon size={20} />}
                        </div>
                        <div>
                            <h2 className="font-bold text-white">
                                {arenaMode === 'review' ? 'Speech Comprehension Mode' : (scenarioId === 'custom' ? customScenario.name || 'Custom Scenario' : activeScenario.name)}
                            </h2>
                            <p className="text-xs text-slate-400 flex items-center gap-1">
                                {provider === 'gemini' ? <Cpu size={10} /> : <Zap size={10} />}
                                {provider === 'gemini' ? 'Gemini' : 'Groq'} • {selectedModel.split('/').pop()}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={clearChat}
                            className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
                            title="Reset"
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>

                    {/* Controls */}
                    {arenaMode === 'roleplay' && (
                        <div className="flex items-center">
                            {/* Voice Mode Toggle */}
                            <button
                                onClick={() => {
                                    setAutoPlay(!autoPlay);
                                    if (isSpeaking) stopTTS();
                                }}
                                className={clsx(
                                    "ml-2 p-2 rounded-lg transition-colors flex items-center gap-2",
                                    autoPlay ? "bg-emerald-500/20 text-emerald-400" : "hover:bg-white/10 text-slate-400 hover:text-white"
                                )}
                                title={autoPlay ? "Voice Mode ON" : "Voice Mode OFF"}
                            >
                                {autoPlay ? <Volume2 size={18} /> : <Volume2 size={18} className="opacity-50" />}
                            </button>
                            {/* Interrupt Mode */}
                            <button
                                onClick={() => setIsInterruptMode(!isInterruptMode)}
                                className={clsx(
                                    "ml-2 p-2 rounded-lg transition-colors flex items-center gap-2",
                                    isInterruptMode ? "bg-amber-500/20 text-amber-400" : "hover:bg-white/10 text-slate-400 hover:text-white"
                                )}
                                title={isInterruptMode ? "Teacher Interrupt Mode ON" : "Teacher Interrupt Mode OFF"}
                            >
                                <GraduationCap size={18} />
                            </button>
                        </div>
                    )}
                </div>

                {/* Messages / Report Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Welcome Message */}
                    {messages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                            {arenaMode === 'roleplay' ? <MessageSquare size={48} className="mb-4" /> : <Ear size={48} className="mb-4" />}
                            <p>{arenaMode === 'roleplay' ? "Start the conversation!" : "Speak or type a phrase to get analyzed."}</p>
                        </div>
                    )}

                    {/* Message List */}
                    <AnimatePresence initial={false}>
                        {messages.map((msg) => (
                            <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={clsx(
                                    "flex gap-4 max-w-[90%]",
                                    msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto",
                                    // In Review Mode, AI messages take full width for the report
                                    (arenaMode === 'review' && msg.role === 'model') ? "max-w-full w-full mr-0" : ""
                                )}
                            >
                                {/* Avatars */}
                                {(!msg.reviewData) && (
                                    <div className={clsx(
                                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                        msg.role === 'user' ? "bg-purple-500/20 text-purple-400" : "bg-emerald-500/20 text-emerald-400"
                                    )}>
                                        {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                    </div>
                                )}

                                {/* Message Content */}
                                {msg.reviewData ? (
                                    // SPECIAL RENDER FOR REVIEW MODE (Feedback Report)
                                    <div className="w-full bg-black/40 border border-white/10 rounded-2xl overflow-hidden">

                                        {/* Header Summary */}
                                        <div className="p-6 border-b border-white/5 bg-gradient-to-r from-blue-500/10 to-transparent">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex gap-4">
                                                    <div className="w-12 h-12 bg-blue-500 text-white rounded-xl flex items-center justify-center text-xl font-bold font-mono">
                                                        {msg.reviewData.fluencyScore}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-white font-bold text-lg">Speech Analysis</h4>
                                                        <p className="text-sm text-slate-400">Context: {contextInput || "General"}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <p className="text-blue-100/90 text-sm leading-relaxed italic">
                                                "{msg.reviewData.overallFeedback}"
                                            </p>
                                        </div>

                                        {/* Sentence Breakdown */}
                                        <div className="p-2 space-y-1">
                                            {msg.reviewData.sentenceAnalysis.map((item, idx) => (
                                                <DetailsDisclosure key={idx} item={item} />
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    // STANDARD CHAT BUBBLE
                                    <div className={clsx(
                                        "p-4 rounded-2xl text-sm leading-relaxed",
                                        msg.role === 'user'
                                            ? "bg-purple-500/10 border border-purple-500/20 text-purple-100 rounded-tr-none"
                                            : "bg-white/5 border border-white/10 text-slate-200 rounded-tl-none"
                                    )}>
                                        {msg.text}
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {/* Loading Indicator */}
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
                            placeholder={arenaMode === 'review'
                                ? "Describe your thoughts in full sentences..."
                                : `Say something in ${targetLanguage}...`}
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
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (isRecording ? <StopCircle size={20} /> : <Mic size={20} />)}
                        </button>

                        <button
                            onClick={() => handleSend()}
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
                </div>
            </div>

            {/* Right Sidebar: Feedback Panel (Only for Roleplay Mode) */}
            {arenaMode === 'roleplay' && (
                <div className="w-80 flex flex-col gap-6 shrink-0 glass-panel rounded-3xl border border-white/10 overflow-hidden bg-black/20">
                    <div className="p-4 border-b border-white/5 flex items-center gap-2 bg-white/5">
                        <BookOpen size={18} className="text-emerald-400" />
                        <h2 className="font-bold text-white text-sm uppercase tracking-wider">Live Feedback</h2>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-6">
                        {!latestFeedback ? (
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
                                    {/* Score */}
                                    <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10">
                                        <div className="flex items-center gap-3">
                                            <div className={clsx(
                                                "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2",
                                                latestFeedback.score >= 80 ? "border-emerald-500 text-emerald-400" :
                                                    latestFeedback.score >= 60 ? "border-yellow-500 text-yellow-400" : "border-red-500 text-red-400"
                                            )}>
                                                {latestFeedback.score}
                                            </div>
                                            <div>
                                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Score</h3>
                                                <p className="text-[10px] text-slate-500">Based on clarity & tone</p>
                                            </div>
                                        </div>
                                    </div>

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

                                    {/* Better Way */}
                                    <div className="space-y-2">
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                            <MessageCircle size={14} /> Better Way
                                        </h3>
                                        <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-200">
                                            {latestFeedback.better_way}
                                        </div>
                                    </div>

                                    {/* Tone Analysis */}
                                    <div className="space-y-2">
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                            <Settings size={14} /> Tone Analysis
                                        </h3>
                                        <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-sm text-purple-200 leading-relaxed">
                                            {latestFeedback.tone_analysis}
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// Sub-component for Speech Review Item
const DetailsDisclosure = ({ item }: { item: any }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="group">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full text-left p-4 hover:bg-white/5 rounded-xl transition-colors"
            >
                <div className="flex items-start gap-3">
                    <div className={clsx(
                        "mt-1 w-2 h-2 rounded-full shrink-0",
                        item.status === 'correct' ? "bg-emerald-500" :
                            item.status === 'minor_error' ? "bg-amber-500" : "bg-red-500"
                    )} />
                    <div>
                        <div className="text-slate-200 text-base">{item.original}</div>
                    </div>
                </div>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="ml-9 mr-4 mb-4 p-4 bg-white/5 rounded-xl border border-white/10 text-sm space-y-3">
                            <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                                <div className="text-slate-500 font-bold uppercase text-xs pt-1">Better:</div>
                                <div className="text-emerald-300 font-medium">{item.improved}</div>

                                <div className="text-slate-500 font-bold uppercase text-xs pt-1">Why:</div>
                                <div className="text-slate-400">{item.explanation}</div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RoleplayArena;
