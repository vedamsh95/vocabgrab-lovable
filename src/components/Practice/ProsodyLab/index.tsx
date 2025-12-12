import React, { useState, useRef, useEffect } from 'react';
import { Mic, RefreshCw, Activity, StopCircle, Award, Volume2, AlertCircle, BookOpen, Layers, Play, Settings2, BarChart3, Speaker } from 'lucide-react';
import { AudioStatus, type FeedbackResult, type PracticePhrase, type WordMetric, type Language, type Difficulty, type Topic, type SpeakingPace, type AppSettings } from './types';
import { GeminiService } from '../../../services/geminiService';
import { GroqService } from '../../../services/groqService';
import type { AIService } from '../../../services/aiService';
import * as AudioUtils from '../../../utils/audioUtils';
import * as AudioAnalysis from '../../../utils/audioAnalysis';
import Visualizer from './Visualizer';
import WaveformComparison from './WaveformComparison';
import SettingsModal from './SettingsModal';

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
    useEffect(() => {
        initService(settings);
        localStorage.setItem('prosody_settings', JSON.stringify(settings));
    }, [settings]);

    const initService = (cfg: AppSettings) => {
        try {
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
        if (!aiService) return;
        stopAllAudio();
        setErrorMsg(null);
        setStatus(AudioStatus.GENERATING_TTS);
        setFeedback(null);
        setReferenceAudioBuffer(null);
        setUserAudioBuffer(null);
        setSelectedWord(null);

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
        if (!phrase || !aiService) return;
        setStatus(AudioStatus.ANALYZING);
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
        } catch (err) {
            setErrorMsg("Analysis failed. Ensure you have internet and a valid API Key.");
            setStatus(AudioStatus.IDLE);
        }
    };

    const getWordColor = (status: string, score: number) => {
        if (status === 'omitted') return 'text-slate-600 line-through decoration-red-500 decoration-2';
        if (status === 'distorted' || score < 80) return 'text-red-400 border-b-2 border-red-500/30';
        if (score < 95) return 'text-yellow-400 border-b-2 border-yellow-500/30';
        return 'text-emerald-400';
    };

    return (
        <div className="h-full w-full bg-[#0a0c14] text-slate-200 flex flex-col overflow-hidden font-sans rounded-3xl border border-white/10 shadow-2xl relative">

            {/* Settings Modal */}
            <SettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                currentSettings={settings}
                onSave={setSettings}
            />

            {/* 3-Column Layout */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">

                {/* LEFT PANEL: Settings & Config (25%) */}
                <aside className="lg:col-span-3 bg-black/20 backdrop-blur-xl border-r border-white/10 flex flex-col overflow-y-auto">
                    <div className="p-6">
                        {/* Branding */}
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="bg-emerald-500/20 p-2 rounded-lg text-emerald-400">
                                    <Activity className="w-6 h-6" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-slate-200">Prosody Lab</h1>
                                    <p className="text-slate-500 text-xs font-medium">AI Pronunciation Coach</p>
                                </div>
                            </div>
                            <button onClick={() => setIsSettingsOpen(true)} className="p-2 bg-white/5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors border border-white/5">
                                <Settings2 className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Controls */}
                        <div className="space-y-5">

                            <div className="space-y-1">
                                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider ml-1">Language</label>
                                <select
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value as Language)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all hover:border-slate-700"
                                >
                                    {['English', 'Spanish', 'French', 'German', 'Japanese', 'Hindi'].map(l => <option key={l}>{l}</option>)}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider ml-1">Target Difficulty</label>
                                <select
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all hover:border-slate-700"
                                >
                                    <option value="Rookie">Rookie (Basic)</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Advanced">Advanced</option>
                                    <option value="Native">Native Level</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-emerald-400 font-semibold uppercase tracking-wider ml-1 flex items-center gap-2"><Settings2 className="w-3 h-3" /> Ghost Speed</label>
                                <select
                                    value={speakingPace}
                                    onChange={(e) => setSpeakingPace(e.target.value as SpeakingPace)}
                                    className="w-full bg-slate-900 border border-emerald-900/50 rounded-xl px-4 py-3 text-sm text-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all hover:border-emerald-500/50"
                                >
                                    <option value="Slow">Slow (Learning)</option>
                                    <option value="Moderate">Moderate</option>
                                    <option value="Fast">Fast (Native)</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider ml-1">Topic</label>
                                <select
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value as Topic)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all hover:border-slate-700"
                                >
                                    <option value="General">General</option>
                                    <option value="Business">Business</option>
                                    <option value="Travel">Travel</option>
                                    <option value="Tongue Twister">Tongue Twister</option>
                                    <option value="Custom">Custom Text</option>
                                </select>
                            </div>

                            {topic === 'Custom' && (
                                <div className="animate-in fade-in slide-in-from-top-2">
                                    <textarea
                                        value={customText}
                                        onChange={(e) => setCustomText(e.target.value)}
                                        placeholder="Paste text here..."
                                        className="w-full h-24 bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 resize-none"
                                    />
                                </div>
                            )}

                            <button
                                onClick={handleGeneratePhrase}
                                disabled={status !== AudioStatus.IDLE || (topic === 'Custom' && !customText.trim()) || !aiService}
                                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 mt-4"
                            >
                                {status === AudioStatus.GENERATING_TTS ? <RefreshCw className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                                {topic === 'Custom' ? 'Load Text' : 'Generate New'}
                            </button>

                        </div>
                    </div>

                    <div className="mt-auto p-6 border-t border-slate-800">
                        <div className="flex items-center justify-center gap-2 p-2 bg-slate-900 rounded-lg">
                            <span className="text-xs text-slate-500 flex items-center gap-1.5">
                                Powered by
                                <span className={`font-bold ${settings.provider === 'Groq' ? 'text-orange-500' : 'text-emerald-500'}`}>
                                    {settings.provider}
                                </span>
                            </span>
                        </div>
                    </div>
                </aside>

                {/* MIDDLE PANEL: Studio/Audio Workspace (50%) */}
                <main className="lg:col-span-6 bg-gradient-to-b from-[#0a0c14] to-[#11131f] relative overflow-y-auto flex flex-col">
                    <div className="p-6 md:p-8 max-w-3xl mx-auto w-full flex-1 flex flex-col">

                        {/* Error Toast */}
                        {errorMsg && (
                            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 animate-in fade-in slide-in-from-top-4">
                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                <p className="text-sm font-medium">{errorMsg}</p>
                            </div>
                        )}

                        {/* Phrase Card */}
                        <div className="flex-shrink-0 mb-8">
                            <div className="relative bg-gradient-to-b from-slate-900 to-slate-900/50 border border-slate-800 rounded-3xl p-8 md:p-12 text-center shadow-2xl">
                                {status === AudioStatus.GENERATING_TTS ? (
                                    <div className="flex flex-col items-center gap-4 animate-pulse py-4">
                                        <div className="h-4 w-24 bg-slate-800 rounded-full"></div>
                                        <div className="h-8 w-3/4 bg-slate-800 rounded-lg"></div>
                                        <div className="h-4 w-1/2 bg-slate-800 rounded-lg"></div>
                                    </div>
                                ) : (
                                    <div className="animate-in zoom-in duration-300">
                                        <span className="inline-block px-3 py-1 bg-slate-800/80 text-[10px] font-bold tracking-widest text-slate-400 uppercase rounded-full mb-6 border border-slate-700/50">{language} • {phrase?.difficulty}</span>
                                        <h2 className="text-2xl md:text-4xl font-medium text-slate-100 leading-relaxed tracking-tight">
                                            "{phrase?.text}"
                                        </h2>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Action Area */}
                        <div className="flex-1 flex flex-col items-center">

                            {/* Visualizer */}
                            <div className="w-full mb-8 relative">
                                <div className="absolute top-3 left-4 z-10 flex gap-3 pointer-events-none">
                                    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-950/50 border border-slate-800/50 backdrop-blur-sm transition-opacity ${status === AudioStatus.PLAYING_TTS ? 'opacity-100' : 'opacity-40'}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${status === AudioStatus.PLAYING_TTS ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-500'}`}></div>
                                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Ghost</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-950/50 border border-slate-800/50 backdrop-blur-sm transition-opacity ${status === AudioStatus.RECORDING ? 'opacity-100' : 'opacity-40'}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${status === AudioStatus.RECORDING ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-slate-500'}`}></div>
                                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Voice</span>
                                    </div>
                                </div>
                                <Visualizer analyserRef={analyserRef} isRecording={status === AudioStatus.RECORDING} isPlaying={status === AudioStatus.PLAYING_TTS} />
                            </div>

                            {/* Primary Controls */}
                            <div className="flex items-center gap-8 mb-10">
                                {/* Listen Button */}
                                <button
                                    onClick={playReference}
                                    disabled={status !== AudioStatus.IDLE || !phrase}
                                    className={`group flex flex-col items-center gap-2 transition-all ${status !== AudioStatus.IDLE && status !== AudioStatus.PLAYING_TTS ? 'opacity-30 grayscale' : ''}`}
                                >
                                    <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center group-hover:bg-slate-700 group-hover:border-emerald-500/50 group-hover:text-emerald-400 transition-all shadow-lg">
                                        <Volume2 className={`w-6 h-6 ${status === AudioStatus.PLAYING_TTS ? 'text-emerald-500 animate-pulse' : 'text-slate-400'}`} />
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 group-hover:text-emerald-500">Listen</span>
                                </button>

                                {/* Record Button (Center) */}
                                {status === AudioStatus.RECORDING ? (
                                    <button onClick={stopRecording} className="group flex flex-col items-center gap-3">
                                        <div className="relative">
                                            <span className="absolute inset-0 rounded-full bg-red-500 opacity-20 animate-ping"></span>
                                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.4)] border-4 border-slate-900 transition-transform transform scale-110">
                                                <StopCircle className="w-8 h-8 text-white fill-current" />
                                            </div>
                                        </div>
                                        <span className="text-xs font-bold text-red-500 uppercase tracking-wider animate-pulse">Recording...</span>
                                    </button>
                                ) : (
                                    <button
                                        onClick={startRecording}
                                        disabled={status !== AudioStatus.IDLE}
                                        className={`group flex flex-col items-center gap-3 ${status !== AudioStatus.IDLE ? 'opacity-30 blur-[1px]' : ''}`}
                                    >
                                        <div className="w-20 h-20 rounded-full bg-slate-100 hover:bg-white flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all transform hover:scale-105">
                                            <Mic className="w-8 h-8 text-slate-900" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-white">Record</span>
                                    </button>
                                )}

                                {/* Playback User with Slow Motion Toggle */}
                                <div className="flex flex-col items-center gap-2">
                                    <button
                                        onClick={playUserRecording}
                                        disabled={!userAudioBuffer || status !== AudioStatus.IDLE}
                                        className={`group w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center group-hover:bg-slate-700 group-hover:border-slate-500 group-hover:text-white transition-all shadow-lg ${!userAudioBuffer || status !== AudioStatus.IDLE ? 'opacity-30 grayscale cursor-not-allowed' : ''}`}
                                    >
                                        <Play className="w-6 h-6 text-slate-400 ml-1 group-hover:text-white" />
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Replay</span>
                                        <button
                                            onClick={() => setSlowPlayback(!slowPlayback)}
                                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border transition-colors ${slowPlayback ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' : 'bg-slate-800 text-slate-500 border-slate-700 hover:border-slate-500'}`}
                                        >
                                            {slowPlayback ? '0.75x' : '1.0x'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Waveforms & Comparison - Only show if we have data */}
                            {feedback && (
                                <div className="w-full animate-in fade-in slide-in-from-bottom-8 duration-700">
                                    {referenceAudioBuffer ? (
                                        <>
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                                    <Activity className="w-4 h-4" /> Signal Comparison
                                                </h3>
                                                <button onClick={playOverlayComparison} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-medium rounded-lg transition-colors border border-emerald-500/20">
                                                    <Layers className="w-3.5 h-3.5" /> Play Overlay
                                                </button>
                                            </div>
                                            <WaveformComparison
                                                referenceBuffer={referenceAudioBuffer}
                                                userBuffer={userAudioBuffer}
                                                analysis={feedback.waveformAnalysis}
                                                targetPace={speakingPace}
                                            />
                                        </>
                                    ) : (
                                        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 text-center">
                                            <p className="text-sm text-slate-400">
                                                Ghost Trace visualization not available with this TTS provider.
                                                <br />
                                                <span className="text-xs text-slate-500">Switch providers in settings to enable full waveform comparison.</span>
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                {/* RIGHT PANEL: Analysis & Feedback (25%) */}
                <aside className="lg:col-span-3 bg-black/20 backdrop-blur-xl border-l border-white/10 flex flex-col overflow-y-auto">
                    <div className="p-6">
                        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 border-b border-slate-800 pb-2">Analysis Report</h2>

                        {status === AudioStatus.ANALYZING && (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-4 animate-pulse">
                                <div className="w-12 h-12 rounded-full border-2 border-slate-800 border-t-emerald-500 animate-spin"></div>
                                <p className="text-sm font-medium">Analyzing pronunciation...</p>
                            </div>
                        )}

                        {!feedback && status !== AudioStatus.ANALYZING && (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-600 gap-3 text-center">
                                <BarChart3 className="w-12 h-12 opacity-20" />
                                <p className="text-sm">Record your voice to see detailed analytics and feedback here.</p>
                            </div>
                        )}

                        {feedback && status === AudioStatus.IDLE && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">

                                {/* Score Card */}
                                <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 relative overflow-hidden">
                                    <div className={`absolute top-0 right-0 p-20 rounded-full blur-3xl opacity-10 ${feedback.score >= 80 ? 'bg-emerald-500' : feedback.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                                    <div className="relative z-10">
                                        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pronunciation Score</span>
                                        <div className="flex items-end gap-3 mt-2">
                                            <span className={`text-5xl font-bold tracking-tight ${feedback.score >= 90 ? 'text-emerald-400' : feedback.score >= 70 ? 'text-yellow-400' : 'text-red-400'}`}>
                                                {feedback.score}
                                            </span>
                                            <span className="text-lg text-slate-500 font-medium mb-1">/100</span>
                                        </div>
                                        <div className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-950/50 w-fit px-3 py-1.5 rounded-lg border border-slate-800/50">
                                            <Award className="w-3.5 h-3.5" />
                                            {feedback.score >= 90 ? 'Excellent' : feedback.score >= 75 ? 'Good Effort' : 'Needs Practice'}
                                        </div>
                                    </div>
                                </div>

                                {/* Word Breakdown */}
                                <div>
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <BookOpen className="w-3.5 h-3.5" /> Word Analysis
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {feedback.wordBreakdown?.map((wb, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setSelectedWord(wb)}
                                                className={`px-2.5 py-1.5 text-sm rounded-lg border transition-all ${selectedWord === wb
                                                    ? 'bg-slate-800 border-slate-500 ring-1 ring-slate-500 text-white shadow-md'
                                                    : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                                                    }`}
                                            >
                                                <span className={`${getWordColor(wb.status, wb.score)}`}>{wb.word}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Selected Word Detail */}
                                {selectedWord ? (
                                    <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800 animate-in fade-in zoom-in-95 duration-200">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <div className="text-xs text-slate-500 uppercase font-bold mb-1">Selected Word</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="text-xl font-medium text-white">"{selectedWord.word}"</div>
                                                    <button
                                                        onClick={() => playSingleWord(selectedWord.word)}
                                                        className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-full text-emerald-400 transition-colors border border-emerald-500/20"
                                                        title="Hear correct pronunciation"
                                                    >
                                                        <Speaker className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${selectedWord.status === 'correct' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                                {selectedWord.status}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 mb-4">
                                            <div className="bg-slate-950 p-2 rounded border border-slate-800/50 flex flex-col relative group">
                                                <div className="flex justify-between items-start">
                                                    <span className="text-[10px] text-slate-500 uppercase font-bold mb-1">You Said</span>
                                                    {selectedWord.spokenWord && selectedWord.spokenWord.toLowerCase() !== selectedWord.word.toLowerCase() && (
                                                        <button
                                                            onClick={() => playSingleWord(selectedWord.spokenWord || '')}
                                                            className="p-1 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                                                            title={`Hear your error: "${selectedWord.spokenWord}"`}
                                                        >
                                                            <Speaker className="w-3 h-3" />
                                                        </button>
                                                    )}
                                                </div>
                                                <span className="font-mono text-sm text-red-300">/{selectedWord.ipa || '...'}/</span>
                                                {selectedWord.spokenWord && (
                                                    <span className="text-[10px] text-slate-600 mt-1 italic">"{selectedWord.spokenWord}"</span>
                                                )}
                                            </div>
                                            <div className="bg-slate-950 p-2 rounded border border-slate-800/50 flex flex-col">
                                                <span className="text-[10px] text-slate-500 uppercase font-bold mb-1">Expected</span>
                                                <span className="font-mono text-sm text-emerald-300">/{selectedWord.targetIpa || '...'}/</span>
                                            </div>
                                        </div>

                                        {selectedWord.suggestion && (
                                            <div className="text-xs text-slate-400 leading-relaxed bg-slate-800/30 p-2 rounded-lg border border-slate-800/50">
                                                <span className="text-emerald-500 font-bold mr-1">Tip:</span>
                                                {selectedWord.suggestion}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="bg-slate-900/30 border border-dashed border-slate-800 rounded-xl p-4 text-center">
                                        <p className="text-xs text-slate-600 italic">Select a word above to analyze gap</p>
                                    </div>
                                )}

                                {/* Overall Feedback */}
                                <div className="pt-4 border-t border-slate-800">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Coach's Feedback</h3>
                                    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800/80">
                                        <p className="text-sm text-slate-300 leading-relaxed">{feedback.feedback}</p>
                                        {feedback.phoneticComparison && (
                                            <div className="mt-3 pt-3 border-t border-slate-800/50">
                                                <p className="text-xs text-slate-500 italic">{feedback.phoneticComparison}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>
                        )}
                    </div>
                </aside>

            </div>
        </div>
    );
};

export default ProsodyLab;
