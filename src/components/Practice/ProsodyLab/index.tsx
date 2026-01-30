
import React, { useState, useRef, useEffect } from 'react';
import { Mic, Activity, StopCircle, Volume2, AlertCircle, Play, Settings2, BarChart3, X } from 'lucide-react';
import { clsx } from 'clsx';
import { AudioStatus, type FeedbackResult, type PracticePhrase, type WordMetric, type Language, type Difficulty, type Topic, type SpeakingPace, type AppSettings } from './types';
import { GeminiService } from '../../../services/geminiService';
import { GroqService } from '../../../services/groqService';
import { EdgeAIService } from '../../../services/edgeAIService';
import { supabase } from '../../../lib/auth';
import type { AIService } from '../../../services/aiService';
import * as AudioUtils from '../../../utils/audioUtils';
import * as AudioAnalysis from '../../../utils/audioAnalysis';
import Visualizer from './Visualizer';
import WaveformComparison from './WaveformComparison';
import SettingsModal from './SettingsModal';
import ConfigurationPanel from './ConfigurationPanel';
import AnalysisPanel from './AnalysisPanel';
import { PageLayout } from '../../Layout/PageLayout';
import { PageHeader } from '../../Layout/PageHeader';
import { useUsageStore } from '../../../store/useUsageStore';
import { UsageBadge } from '../../Common/UsageBadge';
import { LimitModal } from '../../Common/LimitModal';

const DEFAULT_SETTINGS: AppSettings = {
    provider: 'Gemini',
    geminiKey: import.meta.env.VITE_GOOGLE_API_KEY || '',
    groqKey: import.meta.env.VITE_GROQ_API_KEY || ''
};

const ProsodyLab: React.FC = () => {
    // Persistent Settings
    const [settings, setSettings] = useState<AppSettings>(() => {
        const saved = localStorage.getItem('prosody_settings');
        return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    });
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [useCustomKey, setUseCustomKey] = useState(false);

    // Mobile Navigation State
    const [mobileTab, setMobileTab] = useState<'config' | 'studio' | 'analysis'>('studio');

    // AI Service Instance
    const [aiService, setAiService] = useState<AIService | null>(null);

    // Session State
    const [language, setLanguage] = useState<Language>('English');
    const [difficulty, setDifficulty] = useState<Difficulty>('Intermediate');
    const [speakingPace, setSpeakingPace] = useState<SpeakingPace>('Moderate');
    const [topic, setTopic] = useState<Topic>('General');
    const [customText, setCustomText] = useState<string>('');

    // App State
    const [status, setStatus] = useState<AudioStatus>(AudioStatus.IDLE);
    const [phrase, setPhrase] = useState<PracticePhrase | null>(null);
    const [feedback, setFeedback] = useState<FeedbackResult | null>(null);
    const [referenceAudioBuffer, setReferenceAudioBuffer] = useState<AudioBuffer | null>(null);
    const [userAudioBuffer, setUserAudioBuffer] = useState<AudioBuffer | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [selectedWord, setSelectedWord] = useState<WordMetric | null>(null);

    // Playback config
    const [slowPlayback, setSlowPlayback] = useState(false);

    // Audio Refs
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

    // Admin Check
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setIsAdmin(!!session?.user?.user_metadata?.is_admin);
        });
        useUsageStore.getState().fetchUsage();
    }, []);

    const { isLimitReached } = useUsageStore();
    const [showLimitModal, setShowLimitModal] = useState(false);
    const [limitFeature, setLimitFeature] = useState<string>('prosody_generations');


    // Initialize Audio & AI Service
    useEffect(() => {
        const initAudio = () => {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            const ctx = new AudioCtx();
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 2048;
            analyser.smoothingTimeConstant = 0.8;
            audioContextRef.current = ctx;
            analyserRef.current = analyser;
        };
        initAudio();

        initService(settings);

        // Load initial content if keys exist
        if ((settings.provider === 'Gemini' && settings.geminiKey) || (settings.provider === 'Groq' && settings.groqKey)) {
            if (topic !== 'Custom') {
                // Defer slightly to ensure service is set
                setTimeout(() => handleGeneratePhrase(), 500);
            }
        }

        return () => {
            stopAllAudio();
            if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
                audioContextRef.current.close();
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Re-init service when settings change
    // Re-init service when settings or mode change
    useEffect(() => {
        initService(settings);
    }, [settings, isAdmin, useCustomKey]);

    const initService = (cfg: AppSettings) => {
        setErrorMsg(null);
        try {
            // DUAL MODE: Use Edge Function by default unless Admin explicitly uses Custom Key
            if (!isAdmin || (isAdmin && !useCustomKey)) {
                setAiService(new EdgeAIService());
                return;
            }

            // Custom Key Logic
            if (cfg.provider === 'Gemini') {
                setAiService(new GeminiService(cfg.geminiKey));
            } else {
                setAiService(new GroqService(cfg.groqKey));
            }
        } catch (e) {
            console.error("Failed to init service", e);
            setErrorMsg("Failed to initialize AI service. Please check your API keys.");
        }
    };

    const stopAllAudio = () => {
        activeSourcesRef.current.forEach(node => {
            try { node.stop(); } catch (e) { }
            try { node.disconnect(); } catch (e) { }
        });
        activeSourcesRef.current = [];
        window.speechSynthesis.cancel();
        setStatus(AudioStatus.IDLE);
    };

    const handleGeneratePhrase = async () => {
        // Usage Check
        if ((!isAdmin || (isAdmin && !useCustomKey)) && isLimitReached('prosody_generations')) {
            setLimitFeature('prosody_generations');
            setShowLimitModal(true);
            return;
        }

        if (!aiService) return;
        stopAllAudio();
        setErrorMsg(null);
        setStatus(AudioStatus.GENERATING_TTS);
        setFeedback(null);
        setReferenceAudioBuffer(null);
        setUserAudioBuffer(null);
        setSelectedWord(null);

        // Switch to studio tab on mobile when generating
        setMobileTab('studio');

        try {
            let newPhrase: PracticePhrase;

            if (topic === 'Custom') {
                if (!customText.trim()) {
                    setErrorMsg("Please enter text to practice.");
                    setStatus(AudioStatus.IDLE);
                    return;
                }
                newPhrase = {
                    text: customText,
                    difficulty: difficulty,
                    category: 'Custom',
                    language: language
                };
            } else {
                newPhrase = await aiService.generatePracticePhrase(language, difficulty, topic);
            }

            setPhrase(newPhrase);

            // Generate Audio
            try {
                const b64Audio = await aiService.generateReferenceAudio(newPhrase.text, language, speakingPace);

                if (b64Audio && audioContextRef.current) {
                    const buffer = await AudioUtils.decodeAudioData(b64Audio, audioContextRef.current, 24000);
                    setReferenceAudioBuffer(buffer);
                } else {
                    // Fallback to Native Browser TTS handled in playReference
                    setReferenceAudioBuffer(null);
                }
            } catch (ttsErr) {
                console.warn("TTS Generation failed, falling back to browser.", ttsErr);
                setReferenceAudioBuffer(null);
            }

            setStatus(AudioStatus.IDLE);
        } catch (e: any) {
            console.error(e);
            setErrorMsg("Failed to generate content. Check your API Key/Internet.");
            setStatus(AudioStatus.IDLE);
        }
    };

    const playReference = async () => {
        stopAllAudio();

        // 1. If we have AI Audio Buffer
        if (referenceAudioBuffer && audioContextRef.current && analyserRef.current) {
            try {
                if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();

                setStatus(AudioStatus.PLAYING_TTS);
                const source = audioContextRef.current.createBufferSource();
                source.buffer = referenceAudioBuffer;
                source.connect(analyserRef.current);
                analyserRef.current.connect(audioContextRef.current.destination);
                source.onended = () => setStatus(AudioStatus.IDLE);
                source.start();
                activeSourcesRef.current.push(source);
            } catch (err) {
                setErrorMsg("Playback Error");
                setStatus(AudioStatus.IDLE);
            }
            return;
        }

        // 2. Fallback: Browser Native TTS (No Waveform)
        if (phrase?.text) {
            setStatus(AudioStatus.PLAYING_TTS);
            const utterance = new SpeechSynthesisUtterance(phrase.text);
            // Simple language mapping
            const langMap: Record<string, string> = {
                'English': 'en-US', 'Spanish': 'es-ES', 'French': 'fr-FR',
                'German': 'de-DE', 'Japanese': 'ja-JP', 'Hindi': 'hi-IN'
            };
            utterance.lang = langMap[language] || 'en-US';
            // Adjust rate based on pace
            utterance.rate = speakingPace === 'Slow' ? 0.7 : speakingPace === 'Fast' ? 1.1 : 0.9;

            utterance.onend = () => setStatus(AudioStatus.IDLE);
            utterance.onerror = () => {
                setErrorMsg("Browser TTS not supported or failed.");
                setStatus(AudioStatus.IDLE);
            };
            window.speechSynthesis.speak(utterance);
        }
    };

    const playUserRecording = async () => {
        if (!userAudioBuffer || !audioContextRef.current) return;
        stopAllAudio();
        try {
            if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
            const source = audioContextRef.current.createBufferSource();
            source.buffer = userAudioBuffer;
            source.playbackRate.value = slowPlayback ? 0.75 : 1.0;
            source.connect(audioContextRef.current.destination);
            source.start();
            activeSourcesRef.current.push(source);
        } catch (err) { console.error(err); }
    };

    const playSingleWord = (text: string) => {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const langMap: Record<string, string> = {
            'English': 'en-US', 'Spanish': 'es-ES', 'French': 'fr-FR',
            'German': 'de-DE', 'Japanese': 'ja-JP', 'Hindi': 'hi-IN'
        };
        const targetLang = langMap[language] || 'en-US';
        utterance.lang = targetLang;

        // 1. Try to find a voice that matches the language
        const voices = window.speechSynthesis.getVoices();
        const matchingVoice = voices.find(v => v.lang.startsWith(targetLang) || v.lang.startsWith(targetLang.split('-')[0]));
        if (matchingVoice) {
            utterance.voice = matchingVoice;
        }

        utterance.rate = 0.8;
        window.speechSynthesis.speak(utterance);
    };

    const playOverlayComparison = async () => {
        if (!userAudioBuffer || !referenceAudioBuffer || !audioContextRef.current) return;
        stopAllAudio();
        try {
            if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
            const t = audioContextRef.current.currentTime + 0.1;

            const userSource = audioContextRef.current.createBufferSource();
            userSource.buffer = userAudioBuffer;
            userSource.connect(audioContextRef.current.destination);
            userSource.start(t);
            activeSourcesRef.current.push(userSource);

            const refSource = audioContextRef.current.createBufferSource();
            refSource.buffer = referenceAudioBuffer;
            const gain = audioContextRef.current.createGain();
            gain.gain.value = 0.3;
            refSource.connect(gain);
            gain.connect(audioContextRef.current.destination);
            refSource.start(t);
            activeSourcesRef.current.push(refSource);
        } catch (err) { console.error(err); }
    };

    const startRecording = async () => {
        setErrorMsg(null);
        stopAllAudio();
        setUserAudioBuffer(null);
        setSelectedWord(null);
        if (!audioContextRef.current || !analyserRef.current) return;

        try {
            if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const micSource = audioContextRef.current.createMediaStreamSource(stream);
            try { analyserRef.current.disconnect(); } catch (e) { }
            micSource.connect(analyserRef.current);

            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) audioChunksRef.current.push(event.data);
            };
            mediaRecorder.onstop = async () => {
                micSource.disconnect();
                stream.getTracks().forEach(track => track.stop());
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                await processRecording(audioBlob);
            };
            mediaRecorder.start();
            setStatus(AudioStatus.RECORDING);
        } catch (err) {
            console.error("Mic Error:", err);
            setErrorMsg("Microphone access denied.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
    };

    const processRecording = async (blob: Blob) => {
        // Usage Check
        if ((!isAdmin || (isAdmin && !useCustomKey)) && isLimitReached('prosody_analysis')) {
            setLimitFeature('prosody_analysis');
            setShowLimitModal(true);
            return;
        }

        if (!phrase || !aiService) return;
        setStatus(AudioStatus.ANALYZING);

        // Auto-switch to analysis on mobile after recording stops
        if (window.innerWidth < 1280) {
            // Wait a bit for analysis to finish
            // Actually, we switch when analysis is DONE, so below
        }

        try {
            let tempUserBuffer: AudioBuffer | null = null;
            let analysisData = null;
            if (audioContextRef.current) {
                try {
                    tempUserBuffer = await AudioUtils.blobToAudioBuffer(blob, audioContextRef.current);
                    setUserAudioBuffer(tempUserBuffer);
                    if (referenceAudioBuffer) {
                        analysisData = AudioAnalysis.compareAudioBuffers(referenceAudioBuffer, tempUserBuffer);
                    }
                } catch (e) { console.warn(e); }
            }
            const b64 = await AudioUtils.blobToBase64(blob);
            const feedbackResult = await aiService.analyzePronunciation(phrase.text, b64, phrase.language || 'English');
            setFeedback({ ...feedbackResult, waveformAnalysis: analysisData || undefined });
            setStatus(AudioStatus.IDLE);

            // Auto-switch to analysis tab on mobile
            if (window.innerWidth < 1280) {
                setMobileTab('analysis');
            }

        } catch (err) {
            setErrorMsg("Analysis failed. Ensure you have internet and a valid API Key.");
            setStatus(AudioStatus.IDLE);
        }
    };

    return (
        <PageLayout variant="full" noPadding className="h-screen pb-32 lg:pb-0 overflow-hidden">
            <PageHeader
                title="Prosody Lab"
                subtitle="Master your pronunciation"
                backUrl="/dashboard"
                actions={
                    <div className="flex items-center gap-3">
                        <div className="flex gap-2">
                            <UsageBadge feature="prosody_generations" compact />
                            <UsageBadge feature="prosody_analysis" compact />
                        </div>
                        {isAdmin && (
                            <div className="flex items-center gap-2 bg-bg-elevated p-1 rounded-lg border border-border-default">
                                <button
                                    onClick={() => setUseCustomKey(false)}
                                    className={clsx("px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-colors", !useCustomKey ? "bg-primary/20 text-primary" : "text-text-muted hover:text-text-primary")}
                                >
                                    Server
                                </button>
                                <button
                                    onClick={() => setUseCustomKey(true)}
                                    className={clsx("px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-colors", useCustomKey ? "bg-primary/20 text-primary " : "text-text-muted hover:text-text-primary")}
                                >
                                    Custom
                                </button>
                            </div>
                        )}
                    </div>
                }
            />
            <div className="h-[calc(100%-64px)] flex flex-col xl:flex-row gap-4 xl:gap-6 p-4 md:p-6 max-w-[1600px] mx-auto relative">

                {/* Global Settings Modal (API Keys) */}
                <SettingsModal
                    isOpen={isSettingsOpen}
                    onClose={() => setIsSettingsOpen(false)}
                    currentSettings={settings}
                    onSave={setSettings}
                    isAdmin={isAdmin}
                />

                {/* MOBILE NAVIGATION HEADER */}
                <div className="xl:hidden flex items-center justify-between gap-2 p-1 bg-bg-elevated border border-border-default rounded-2xl mb-4 shrink-0">
                    <button
                        onClick={() => setMobileTab('config')}
                        className={clsx(
                            "flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                            mobileTab === 'config' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-text-muted hover:text-text-primary"
                        )}
                    >
                        <Settings2 size={16} /> <span className="hidden sm:inline">Settings</span>
                    </button>
                    <button
                        onClick={() => setMobileTab('studio')}
                        className={clsx(
                            "flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                            mobileTab === 'studio' ? "bg-prosody text-white shadow-lg shadow-prosody/20" : "text-text-muted hover:text-text-primary"
                        )}
                    >
                        <Activity size={16} /> <span className="hidden sm:inline">Studio</span>
                    </button>
                    <button
                        onClick={() => setMobileTab('analysis')}
                        className={clsx(
                            "flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                            mobileTab === 'analysis' ? "bg-prosody text-white shadow-lg shadow-prosody/20" : "text-text-muted hover:text-text-primary"
                        )}
                    >
                        <BarChart3 size={16} /> <span className="hidden sm:inline">Analysis</span>
                    </button>
                </div>

                {/* LEFT PANEL: Settings & Config (Desktop Fixed, Mobile Absolute/Hidden) */}
                <aside className={clsx(
                    "fixed inset-0 z-30 xl:static xl:flex xl:w-72 xl:flex-col xl:gap-6 xl:shrink-0 bg-bg-base/95 xl:bg-transparent backdrop-blur-xl xl:backdrop-blur-none p-6 xl:p-0 transition-transform duration-300 ease-in-out overflow-y-auto pb-24 xl:overflow-visible xl:pb-0",
                    mobileTab === 'config' ? "translate-x-0" : "-translate-x-full xl:translate-x-0"
                )}>
                    <div className="xl:hidden flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-text-primary">Configuration</h2>
                        <button onClick={() => setMobileTab('studio')} className="p-2 text-text-muted hover:text-text-primary">
                            <X size={24} />
                        </button>
                    </div>

                    <ConfigurationPanel
                        settings={settings}
                        language={language}
                        setLanguage={setLanguage}
                        difficulty={difficulty}
                        setDifficulty={setDifficulty}
                        speakingPace={speakingPace}
                        setSpeakingPace={setSpeakingPace}
                        topic={topic}
                        setTopic={setTopic}
                        customText={customText}
                        setCustomText={setCustomText}
                        status={status}
                        handleGeneratePhrase={handleGeneratePhrase}
                        hasService={!!aiService}
                        onOpenSettings={() => setIsSettingsOpen(true)}
                    />
                </aside>

                {/* CENTER PANEL: Studio/Audio Workspace (Fluid) */}
                <main className={clsx(
                    "flex-1 flex flex-col bg-bg-surface rounded-3xl border border-border-default overflow-y-auto relative min-w-0 change-scroll",
                    mobileTab === 'studio' ? "flex h-full" : "hidden xl:flex"
                )}>
                    <div className="p-6 md:p-8 max-w-3xl mx-auto w-full flex-1 flex flex-col justify-center">

                        {/* Error Toast */}
                        {errorMsg && (
                            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 animate-in fade-in slide-in-from-top-4">
                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                <p className="text-sm font-medium">{errorMsg}</p>
                            </div>
                        )}

                        {/* Phrase Card - Centered and Prominent */}
                        <div className="flex-shrink-0 mb-12">
                            <div className="relative bg-gradient-to-br from-amber-900/10 to-bg-elevated border border-border-default rounded-[2rem] p-8 md:p-12 text-center shadow-2xl backdrop-blur-md">
                                {status === AudioStatus.GENERATING_TTS ? (
                                    <div className="flex flex-col items-center gap-4 animate-pulse py-4">
                                        <div className="h-4 w-24 bg-bg-elevated rounded-full"></div>
                                        <div className="h-8 w-3/4 bg-bg-elevated rounded-lg"></div>
                                        <div className="h-4 w-1/2 bg-bg-elevated rounded-lg"></div>
                                    </div>
                                ) : (
                                    <div className="animate-in zoom-in duration-300">
                                        <span className="inline-block px-3 py-1 bg-bg-elevated text-[10px] font-bold tracking-widest text-text-muted uppercase rounded-full mb-6 border border-border-subtle">{language} • {phrase?.difficulty || difficulty}</span>
                                        <h2 className="text-2xl md:text-5xl font-medium text-text-primary leading-relaxed tracking-tight break-words">
                                            "{phrase?.text || 'Ready to practice?'}"
                                        </h2>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Action Area */}
                        <div className="flex flex-col items-center w-full">

                            {/* Visualizer */}
                            <div className="w-full h-32 mb-10 relative bg-bg-elevated rounded-2xl border border-border-subtle overflow-hidden">
                                <div className="absolute top-3 left-4 z-10 flex gap-3 pointer-events-none">
                                    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full bg-bg-surface border border-border-default backdrop-blur-sm transition-opacity ${status === AudioStatus.PLAYING_TTS ? 'opacity-100' : 'opacity-40'}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${status === AudioStatus.PLAYING_TTS ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-text-muted'}`}></div>
                                        <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Ghost</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full bg-bg-surface border border-border-default backdrop-blur-sm transition-opacity ${status === AudioStatus.RECORDING ? 'opacity-100' : 'opacity-40'}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${status === AudioStatus.RECORDING ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-text-muted'}`}></div>
                                        <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Voice</span>
                                    </div>
                                </div>
                                <Visualizer analyserRef={analyserRef} isRecording={status === AudioStatus.RECORDING} isPlaying={status === AudioStatus.PLAYING_TTS} />
                            </div>

                            {/* Primary Controls */}
                            <div className="flex items-center gap-8 md:gap-12 mb-10">
                                {/* Listen Button */}
                                <button
                                    onClick={playReference}
                                    disabled={status !== AudioStatus.IDLE || !phrase}
                                    className={`group flex flex-col items-center gap-2 transition-all ${status !== AudioStatus.IDLE && status !== AudioStatus.PLAYING_TTS ? 'opacity-30 grayscale' : ''}`}
                                >
                                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-bg-elevated border border-border-default flex items-center justify-center group-hover:bg-bg-surface group-hover:border-prosody/50 group-hover:text-prosody transition-all shadow-lg hover:scale-105 active:scale-95">
                                        <Volume2 className={`w-6 h-6 md:w-7 md:h-7 ${status === AudioStatus.PLAYING_TTS ? 'text-prosody animate-pulse' : 'text-text-muted'}`} />
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted group-hover:text-prosody">Listen</span>
                                </button>

                                {/* Record Button (Hero) */}
                                {status === AudioStatus.RECORDING ? (
                                    <button onClick={stopRecording} className="group flex flex-col items-center gap-3">
                                        <div className="relative">
                                            <span className="absolute inset-0 rounded-full bg-red-500 opacity-20 animate-ping"></span>
                                            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-[0_0_40px_rgba(239,68,68,0.4)] border-4 border-bg-surface transition-transform transform scale-110">
                                                <StopCircle className="w-8 h-8 md:w-10 md:h-10 text-white fill-current" />
                                            </div>
                                        </div>
                                        <span className="text-xs font-bold text-red-500 uppercase tracking-wider animate-pulse">Running...</span>
                                    </button>
                                ) : (
                                    <button
                                        onClick={startRecording}
                                        disabled={status !== AudioStatus.IDLE}
                                        className={`group flex flex-col items-center gap-3 ${status !== AudioStatus.IDLE ? 'opacity-30 blur-[1px]' : ''}`}
                                    >
                                        <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-bg-surface hover:bg-bg-elevated flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.15)] transition-all transform hover:scale-105 active:scale-95 border border-border-default">
                                            <Mic className="w-8 h-8 md:w-10 md:h-10 text-text-primary" />
                                        </div>
                                        <span className="text-xs font-bold text-text-muted uppercase tracking-wider group-hover:text-text-primary">Record</span>
                                    </button>
                                )}

                                {/* Playback User */}
                                <div className="flex flex-col items-center gap-2">
                                    <button
                                        onClick={playUserRecording}
                                        disabled={!userAudioBuffer || status !== AudioStatus.IDLE}
                                        className={`group w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-bg-elevated border border-border-default flex items-center justify-center group-hover:bg-bg-surface group-hover:border-border-strong group-hover:text-text-primary transition-all shadow-lg hover:scale-105 active:scale-95 ${!userAudioBuffer || status !== AudioStatus.IDLE ? 'opacity-30 grayscale cursor-not-allowed' : ''}`}
                                    >
                                        <Play className="w-6 h-6 md:w-7 md:h-7 text-text-muted ml-1 group-hover:text-text-primary" />
                                    </button>
                                    <button
                                        onClick={() => setSlowPlayback(!slowPlayback)}
                                        className={`text-[9px] font-bold px-2 py-0.5 rounded border transition-colors ${slowPlayback ? 'bg-prosody/20 text-prosody border-prosody/50' : 'bg-bg-elevated text-text-muted border-border-default hover:border-border-strong'}`}
                                    >
                                        <span className="flex items-center gap-1">{slowPlayback ? '0.75x' : '1.0x'}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Waveform Helper */}
                    {/* Footer Waveform Helper */}
                    {referenceAudioBuffer && (
                        <div className="p-4 border-t border-border-default bg-bg-elevated animate-in slide-in-from-bottom-5">
                            <div className="flex items-center justify-between mb-2 px-2">
                                <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                                    <Activity className="w-3 h-3" /> Ghost Trace {feedback ? 'Analysis' : 'Target'}
                                </h3>
                                {feedback && (
                                    <button onClick={playOverlayComparison} className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-colors">
                                        Play Overlay
                                    </button>
                                )}
                            </div>
                            <div className="w-full">
                                <WaveformComparison
                                    referenceBuffer={referenceAudioBuffer}
                                    userBuffer={userAudioBuffer}
                                    analysis={feedback?.waveformAnalysis}
                                    targetPace={speakingPace}
                                />
                            </div>
                        </div>
                    )}
                </main>

                {/* RIGHT PANEL: Analysis & Feedback (Desktop Fixed, Mobile Absolute/Hidden) */}
                <aside className={clsx(
                    "fixed inset-0 z-30 xl:static xl:flex xl:w-80 xl:flex-col xl:gap-6 xl:shrink-0 bg-bg-base/95 xl:bg-transparent backdrop-blur-xl xl:backdrop-blur-none p-6 xl:p-0 transition-transform duration-300 ease-in-out overflow-y-auto pb-24 xl:overflow-visible xl:pb-0",
                    mobileTab === 'analysis' ? "translate-x-0" : "translate-x-full xl:translate-x-0"
                )}>
                    <div className="xl:hidden flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-text-primary">Results & Feedback</h2>
                        <button onClick={() => setMobileTab('studio')} className="p-2 text-text-muted hover:text-text-primary">
                            <X size={24} />
                        </button>
                    </div>

                    <AnalysisPanel
                        status={status}
                        feedback={feedback}
                        selectedWord={selectedWord}
                        setSelectedWord={setSelectedWord}
                        playSingleWord={playSingleWord}
                    />
                </aside>

            </div>

            <LimitModal
                isOpen={showLimitModal}
                onClose={() => setShowLimitModal(false)}
                feature={limitFeature}
            />
        </PageLayout>
    );
};

export default ProsodyLab;
