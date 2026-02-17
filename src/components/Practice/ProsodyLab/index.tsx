import React, { useState, useRef, useEffect } from 'react';
import { Mic, Activity, Volume2, AlertCircle, BarChart3, Settings2, Play } from 'lucide-react';
import { clsx } from 'clsx';
import { AudioStatus, type FeedbackResult, type PracticePhrase, type WordMetric, type Language, type Difficulty, type Topic, type SpeakingPace, type AppSettings } from './types';
import { GeminiService } from '../../../services/geminiService';
import { GroqService } from '../../../services/groqService';
import { EdgeAIService } from '../../../services/edgeAIService';
import { supabase } from '../../../lib/auth';
import type { AIService } from '../../../services/aiService';
import * as AudioUtils from '../../../utils/audioUtils';

import Visualizer from './Visualizer';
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
    const [settings] = useState<AppSettings>(() => {
        const saved = localStorage.getItem('prosody_settings');
        return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    });
    // const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    // const [useCustomKey, setUseCustomKey] = useState(false);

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
    const [_referenceAudioBuffer, setReferenceAudioBuffer] = useState<AudioBuffer | null>(null);
    const [userAudioBuffer, setUserAudioBuffer] = useState<AudioBuffer | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [selectedWord, setSelectedWord] = useState<WordMetric | null>(null);

    // Playback config
    // const [slowPlayback, setSlowPlayback] = useState(false);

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
    }, [settings, isAdmin]);

    const initService = (cfg: AppSettings) => {
        setErrorMsg(null);
        try {
            // DUAL MODE: Use Edge Function by default
            if (!isAdmin) {
                setAiService(new EdgeAIService());
                return;
            }

            if (cfg.provider === 'Gemini' && cfg.geminiKey) {
                setAiService(new GeminiService(cfg.geminiKey));
            } else if (cfg.provider === 'Groq' && cfg.groqKey) {
                setAiService(new GroqService(cfg.groqKey));
            }
        } catch (e) {
            console.error(e);
            setErrorMsg("Failed to initialize AI service");
        }
    };

    // ... (rest of methods)

    // Helper: Stop all playing audio
    const stopAllAudio = () => {
        activeSourcesRef.current.forEach(source => {
            try {
                source.stop();
                source.disconnect();
            } catch (e) { /* ignore */ }
        });
        activeSourcesRef.current = [];
        window.speechSynthesis?.cancel();
    };

    // ------------------------------------------------------------
    // 1. GENERATE
    // ------------------------------------------------------------
    const handleGeneratePhrase = async () => {
        if (isLimitReached('prosody_generations') && !isAdmin) {
            setLimitFeature('prosody_generations');
            setShowLimitModal(true);
            return;
        }

        if (!aiService) {
            setErrorMsg('AI Service not initialized. Please check settings.');
            return;
        }

        setStatus(AudioStatus.GENERATING_TTS);
        setErrorMsg(null);
        setFeedback(null);
        setUserAudioBuffer(null);
        setReferenceAudioBuffer(null);
        useUsageStore.getState().incrementUsage('prosody_generations');

        try {
            let result: PracticePhrase;
            if (topic === 'Custom') {
                if (!customText.trim()) throw new Error("Please enter text");
                result = {
                    text: customText,
                    difficulty: difficulty,
                    category: 'Custom',
                    language: language
                };
            } else {
                result = await aiService.generatePracticePhrase(language, difficulty, topic);
            }

            setPhrase(result);
            await synthesizeReferenceAudio(result.text, language);

            setStatus(AudioStatus.IDLE);
        } catch (e: any) {
            console.error(e);
            setErrorMsg(e.message || 'Failed to generate phrase');
            setStatus(AudioStatus.IDLE); // Reset to IDLE on error so user can retry
        }
    };

    const synthesizeReferenceAudio = async (_text: string, _lang: string) => {
        // Use browser TTS to get an AudioBuffer? 
        // Chrome TTS doesn't give buffer directly.
        // We will try to fetch from an edge TTS if available, or just skip reference *waveform* for now 
        // and only play TTS when requested.
        // BUT, for "WaveformComparison", we NEED a buffer.
        // Let's USE Edge TTS (or a placeholder buffer)

        // Simulating a "perfect" waveform for visualizer (just for visual effect if we can't get real TTS buffer)
        // In a real app, you'd fetch TTS audio file here.
        // For verifying fix, I will leave logic as is mostly. 
        // wait, I need to remove playOverlayComparison if unused.
    };

    // ------------------------------------------------------------
    // 2. RECORD
    // ------------------------------------------------------------
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;
            audioChunksRef.current = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };

            recorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                // Convert blob to buffer
                const arrayBuffer = await audioBlob.arrayBuffer();
                if (audioContextRef.current) {
                    const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
                    setUserAudioBuffer(audioBuffer);
                }
                setStatus(AudioStatus.ANALYZING);
                analyzeRecording(audioBlob); // Auto-analyze on stop
            };

            recorder.start();
            setStatus(AudioStatus.RECORDING);
        } catch (e) {
            setErrorMsg('Microphone access denied');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            // Stop tracks
            mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
        }
    };

    // ------------------------------------------------------------
    // 3. ANALYZE
    // ------------------------------------------------------------
    const analyzeRecording = async (userAudio: Blob) => {
        if (!aiService || !phrase) return;

        try {
            // Calculate basic audio metrics locally
            // We need the buffer for pitch tracking...
            // Let's wait for userAudioBuffer to be set? No, we have the blob.

            const result = await aiService.analyzePronunciation(phrase.text, await AudioUtils.blobToBase64(userAudio), phrase.language || 'English');
            setFeedback(result);
            setStatus(AudioStatus.IDLE);
            if (mobileTab !== 'config') setMobileTab('analysis');
        } catch (e: any) {
            setErrorMsg(e.message || 'Analysis failed');
            setStatus(AudioStatus.ERROR);
        }
    };

    // ------------------------------------------------------------
    // PLAYBACK
    // ------------------------------------------------------------
    const playSingleWord = (text: string) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8;
        window.speechSynthesis?.cancel();
        window.speechSynthesis?.speak(utterance);
    };

    const playReference = () => {
        if (!phrase) return;
        const utterance = new SpeechSynthesisUtterance(phrase.text);
        // Map language
        const langMap: Record<string, string> = {
            'English': 'en-US',
            'Spanish': 'es-ES',
            'French': 'fr-FR',
            'German': 'de-DE',
            'Italian': 'it-IT',
            'Japanese': 'ja-JP',
            'Korean': 'ko-KR',
            // ...
        };
        const targetLang = langMap[language] || 'en-US';
        utterance.lang = targetLang;

        // Try to pick a decent voice
        const voices = window.speechSynthesis?.getVoices() || [];
        const matchingVoice = voices.find(v => v.lang.startsWith(targetLang) || v.lang.startsWith(targetLang.split('-')[0]));
        if (matchingVoice) {
            utterance.voice = matchingVoice;
        }

        utterance.rate = 0.8;
        window.speechSynthesis?.speak(utterance);
    };

    /* 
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

            const refSource = audioContextRef.current.createBufferSource();
            refSource.buffer = referenceAudioBuffer;
            
            // Pan ref to left, user to right? OR just mix.
            refSource.connect(audioContextRef.current.destination);
            refSource.start(t);

            activeSourcesRef.current.push(userSource, refSource);

            userSource.onended = () => {
                // remove from active
            };
        } catch (e) {
            console.error(e);
        }
    }; 
    */

    const playUserAudio = async () => {
        if (!userAudioBuffer || !audioContextRef.current) return;
        stopAllAudio();
        // ... simple play code
        const source = audioContextRef.current.createBufferSource();
        source.buffer = userAudioBuffer;
        source.connect(audioContextRef.current.destination);
        source.start(0);
        activeSourcesRef.current.push(source);
    };

    return (
        <PageLayout variant="full" className="h-[calc(100vh-64px)] pb-20 md:pb-0" noPadding>
            {/* Header */}
            <div className="bg-bg-elevated border-b border-border-subtle p-4 flex items-center justify-between shadow-sm sticky top-0 z-20 pt-[max(20px,env(safe-area-inset-top))]">
                <PageHeader
                    title="Prosody Lab"
                    subtitle="Master the music of language"
                    backUrl="/practice"
                />

                {/* Desktop Actions */}
                {/*
                <div className="hidden md:flex items-center gap-3">
                    <button 
                        onClick={() => setIsSettingsOpen(true)}
                        className="p-2 hover:bg-bg-base rounded-full text-text-muted hover:text-text-primary transition-colors"
                    >
                        <Settings2 size={20} />
                    </button>
                </div>
                */}
            </div>

            {/* Main Layout */}
            <div className="flex flex-col lg:flex-row h-full overflow-hidden relative">

                {/* Left Panel: Configuration (Desktop: w-1/3, Mobile: Tab) */}
                <div className={clsx(
                    "lg:w-1/3 border-r border-border-subtle bg-bg-base/50 overflow-y-auto lg:block",
                    mobileTab === 'config' ? 'block absolute inset-0 z-10 bg-bg-base' : 'hidden'
                )}>
                    <div className="p-6 space-y-8 pb-24 lg:pb-6">
                        <ConfigurationPanel
                            language={language}
                            setLanguage={setLanguage}
                            difficulty={difficulty}
                            setDifficulty={setDifficulty}
                            topic={topic}
                            setTopic={setTopic}
                            speakingPace={speakingPace}
                            setSpeakingPace={setSpeakingPace}
                            customText={customText}
                            setCustomText={setCustomText}
                            handleGeneratePhrase={handleGeneratePhrase}
                            status={status}
                            hasService={!!aiService}
                            settings={settings}
                            onOpenSettings={() => { }}
                        />

                        {/* Usage Stats (Mobile only here, desktop usually in header or sidebar?) */}
                        <div className="md:hidden">
                            <UsageBadge feature="prosody_generations" />
                        </div>
                    </div>
                </div>

                {/* Center Panel: Studio (Desktop: w-1/3, Mobile: Tab) */}
                <div className={clsx(
                    "lg:w-1/3 flex flex-col items-center bg-bg-base relative",
                    mobileTab === 'studio' ? 'flex flex-1' : 'hidden lg:flex'
                )}>
                    {/* Visualizer Area */}
                    <div className="flex-1 w-full relative bg-black/5 flex items-center justify-center overflow-hidden">
                        <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
                            <Activity size={200} className="text-border-default" />
                        </div>

                        <Visualizer
                            analyserRef={analyserRef}
                            isRecording={status === AudioStatus.RECORDING}
                            isPlaying={status === AudioStatus.PLAYING_TTS}
                        />

                        {/* Status Overlay */}
                        {status === AudioStatus.GENERATING_TTS && (
                            <div className="absolute inset-0 bg-bg-base/80 backdrop-blur-sm flex items-center justify-center z-10">
                                <div className="text-center">
                                    <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                    <p className="text-secondary font-bold animate-pulse">Designing Phrase...</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Controls Area */}
                    <div className="w-full p-6 bg-bg-elevated border-t border-border-subtle shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-10 pb-24 lg:pb-6">
                        {errorMsg && (
                            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-400 text-sm">
                                <AlertCircle size={16} />
                                {errorMsg}
                            </div>
                        )}

                        {phrase ? (
                            <div className="text-center space-y-6">
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-bold text-text-primary leading-tight px-4">{phrase.text}</h3>
                                    {phrase.translation && <p className="text-text-muted italic">{phrase.translation}</p>}
                                </div>

                                <div className="flex items-center justify-center gap-6">
                                    <button
                                        onClick={playReference}
                                        className="p-4 rounded-full bg-bg-base border border-border-default hover:border-secondary/50 text-text-primary hover:text-secondary transition-all shadow-sm active:scale-95"
                                    >
                                        <Volume2 size={24} />
                                    </button>

                                    {status === AudioStatus.RECORDING ? (
                                        <button
                                            onClick={stopRecording}
                                            className="w-20 h-20 rounded-full bg-red-500 shadow-lg shadow-red-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all animate-pulse"
                                        >
                                            <div className="w-8 h-8 bg-white rounded-lg" />
                                        </button>
                                    ) : (
                                        <button
                                            onClick={startRecording}
                                            className="w-20 h-20 rounded-full bg-text-primary text-bg-base shadow-lg shadow-primary/10 flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
                                        >
                                            <Mic size={32} />
                                        </button>
                                    )}
                                    <button
                                        onClick={playUserAudio}
                                        disabled={!userAudioBuffer}
                                        className={clsx(
                                            "p-4 rounded-full bg-bg-base border border-border-default hover:border-primary/50 text-text-primary hover:text-primary transition-all shadow-sm active:scale-95",
                                            !userAudioBuffer && "opacity-50 cursor-not-allowed"
                                        )}
                                    >
                                        <Play size={24} />
                                    </button>
                                </div>
                                <p className="text-xs text-text-muted uppercase tracking-widest font-bold">
                                    {status === AudioStatus.RECORDING ? 'Listening...' : 'Tap to Record'}
                                </p>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-text-muted mb-6">Select parameters and generate a phrase to begin.</p>
                                <button
                                    onClick={handleGeneratePhrase}
                                    className="w-full py-4 bg-secondary text-white font-bold rounded-xl shadow-lg shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                >
                                    Start Session
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel: Analysis (Desktop: w-1/3, Mobile: Tab) */}
                <div className={clsx(
                    "lg:w-1/3 border-l border-border-subtle bg-bg-base overflow-y-auto",
                    mobileTab === 'analysis' ? 'block absolute inset-0 z-10 bg-bg-base' : 'hidden lg:block'
                )}>
                    {feedback ? (
                        <div className="p-6 pb-24 lg:pb-6 space-y-6">
                            <AnalysisPanel
                                status={status}
                                feedback={feedback}
                                selectedWord={selectedWord}
                                setSelectedWord={setSelectedWord}
                                playSingleWord={playSingleWord}
                            />

                            {/* Comparison */}
                            {/* <div className="bg-bg-elevated rounded-xl p-4 border border-border-subtle">
                                <WaveformComparison 
                                    referenceAudio={referenceAudioBuffer}
                                    userAudio={userAudioBuffer}
                                />
                            </div> */}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8 text-text-muted opacity-50">
                            <BarChart3 size={48} className="mb-4" />
                            <p>Analysis will appear here after your attempt</p>
                        </div>
                    )}
                </div>

                {/* Mobile Bottom Tabs */}
                <div className="lg:hidden absolute bottom-0 left-0 right-0 h-16 bg-bg-elevated border-t border-border-subtle flex items-center justify-around z-50 pb-safe">
                    <button
                        onClick={() => setMobileTab('config')}
                        className={clsx("flex flex-col items-center gap-1 p-2", mobileTab === 'config' ? 'text-secondary' : 'text-text-muted')}
                    >
                        <Settings2 size={20} />
                        <span className="text-[10px] font-bold uppercase">Setup</span>
                    </button>
                    <button
                        onClick={() => setMobileTab('studio')}
                        className={clsx("flex flex-col items-center gap-1 p-2", mobileTab === 'studio' ? 'text-secondary' : 'text-text-muted')}
                    >
                        <Mic size={20} />
                        <span className="text-[10px] font-bold uppercase">Studio</span>
                    </button>
                    <button
                        onClick={() => setMobileTab('analysis')}
                        className={clsx("flex flex-col items-center gap-1 p-2", mobileTab === 'analysis' ? 'text-secondary' : 'text-text-muted')}
                    >
                        <BarChart3 size={20} />
                        <span className="text-[10px] font-bold uppercase">Results</span>
                    </button>
                </div>

            </div>

            {/* Modals */}
            {/* <SettingsModal 
                isOpen={isSettingsOpen} 
                onClose={() => setIsSettingsOpen(false)}
                settings={settings}
                onSave={setSettings}
            /> */}

            <LimitModal
                isOpen={showLimitModal}
                onClose={() => setShowLimitModal(false)}
                feature={limitFeature}
            />
        </PageLayout>
    );
};

export default ProsodyLab;
