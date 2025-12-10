import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Activity, RefreshCw, Wand2, Volume2, Settings, ChevronRight, ChevronLeft, Sparkles, BookOpen, Type, X, PanelRightClose, PanelRightOpen, Globe, AlertCircle, Mic2, CheckCircle } from 'lucide-react';
import HelpButton from '../Common/HelpButton';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useGroqWhisper } from '../../hooks/useGroqWhisper';
import { useGroqChat } from '../../hooks/useGroqChat';
import { useTTS } from '../../hooks/useTTS';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

// Fuzzy matching helper
const calculateSimilarity = (str1: string, str2: string): number => {
    const s1 = str1.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();
    const s2 = str2.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();

    if (s1 === s2) return 100;

    const words1 = s1.split(/\s+/);
    const words2 = s2.split(/\s+/);

    // Simple word overlap for "Vibe Check" (Lenient)
    const intersection = words1.filter(word => words2.includes(word));
    const overlap = (intersection.length / Math.max(words1.length, words2.length)) * 100;

    return Math.round(overlap);
};

import type { Session } from '../../types/schema';

interface ProsodyLabProps {
    initialSentence?: string;
    targetLanguage?: string;
    onClose?: () => void;
    initialPlaylist?: string[]; // For Story Mode
    sessionMode?: boolean;
    sessionData?: Session;
    onComplete?: () => void;
}

interface Word {
    word: string;
    start: number;
    end: number;
}

const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'de', name: 'German' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'it', name: 'Italian' },
    { code: 'ja', name: 'Japanese' },
    { code: 'zh', name: 'Chinese' },
];

const ProsodyLab: React.FC<ProsodyLabProps> = ({
    initialSentence = "Hello, how are you doing today?",
    targetLanguage: initialLang = "en",
    onClose,
    initialPlaylist = [],
    sessionMode,
    sessionData,
    onComplete
}) => {
    // Determine initial playlist from session data if available
    const sessionPlaylist = sessionMode && sessionData?.vocabulary
        ? sessionData.vocabulary.map(v => v.word)
        : [];

    const effectivePlaylist = sessionPlaylist.length > 0 ? sessionPlaylist : initialPlaylist;
    const effectiveInitialSentence = effectivePlaylist.length > 0 ? effectivePlaylist[0] : initialSentence;

    // Core State
    const [targetSentence, setTargetSentence] = useState(effectiveInitialSentence);
    const [targetLanguage, setTargetLanguage] = useState(sessionData?.targetLanguage || initialLang);
    const [sttProvider, setSttProvider] = useState<'groq' | 'local'>('groq');
    const [transcript, setTranscript] = useState<string | null>(null);
    const [words, setWords] = useState<Word[]>([]); // For Magic Mirror Karaoke
    const [score, setScore] = useState<number | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
    const [isPanelOpen, setIsPanelOpen] = useState(!sessionMode); // Auto-close panel in session mode

    // Playback State
    const [playbackTime, setPlaybackTime] = useState(0);
    const [isPlayingUserAudio, setIsPlayingUserAudio] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Dynamic Content State
    const [mode, setMode] = useState<'quick' | 'custom' | 'story' | 'speech'>(
        sessionMode ? 'story' : (effectivePlaylist.length > 0 ? 'story' : 'quick')
    );
    const [topic, setTopic] = useState('');
    const [customText, setCustomText] = useState('');
    const [storyText, setStoryText] = useState(''); // For pasting stories
    const [speechText, setSpeechText] = useState(''); // For pasting speeches
    const [playlist, setPlaylist] = useState<string[]>(
        effectivePlaylist.length > 0 ? effectivePlaylist : [effectiveInitialSentence]
    );
    const [currentIndex, setCurrentIndex] = useState(0);
    const [aiError, setAiError] = useState<string | null>(null);

    // Hooks
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { isRecording, startRecording, stopRecording, audioData, devices } = useAudioRecorder();
    const { transcribe, isLoading: isTranscribing, progress: sttProgress } = useGroqWhisper();
    const { generateSentence, isLoading: isGenerating } = useGroqChat();
    const { speak, stop, isSpeaking: isTTSPlaying } = useTTS();

    // Load API Key
    const [apiKey, setApiKey] = useState('');
    useEffect(() => {
        const key = localStorage.getItem('groq_api_key');
        if (key) setApiKey(key);
    }, []);

    // Set default device
    useEffect(() => {
        if (devices.length > 0 && !selectedDeviceId) {
            // Try to find a device that ISN'T Stereo Mix
            const bestDevice = devices.find(d => !d.label.toLowerCase().includes('stereo mix')) || devices[0];
            console.log("Setting default device:", bestDevice.label);
            setSelectedDeviceId(bestDevice.deviceId);
        }
    }, [devices]);

    // Playlist Management
    useEffect(() => {
        if (playlist.length > 0) {
            setTargetSentence(playlist[currentIndex]);
            // Reset results when changing sentence
            setTranscript(null);
            setWords([]);
            setScore(null);
            setFeedback(null);
            setAudioBlob(null);
            setPlaybackTime(0);
        }
    }, [currentIndex, playlist]);

    // Visualizer Effect (The Ghost Trace)
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;

        const draw = () => {
            const width = canvas.width;
            const height = canvas.height;

            ctx.clearRect(0, 0, width, height);

            // Draw "The Road" (Safe Zone)
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            ctx.lineTo(width, height / 2);
            ctx.lineWidth = 40; // The margin of error
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.1)'; // Faint Emerald
            ctx.lineCap = 'round';
            ctx.stroke();

            // Draw "The Ghost Trace" (User's Voice)
            if (isRecording && audioData.length > 0) {
                ctx.beginPath();
                const sliceWidth = width / audioData.length;
                let x = 0;

                for (let i = 0; i < audioData.length; i++) {
                    const v = audioData[i] / 128.0; // Normalize
                    const y = (v * height) / 2;

                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);

                    x += sliceWidth;
                }

                ctx.lineWidth = 3;
                ctx.strokeStyle = '#34d399'; // Emerald 400
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#34d399';
                ctx.stroke();
                ctx.shadowBlur = 0;
            } else {
                // Idle line
                ctx.beginPath();
                ctx.moveTo(0, height / 2);
                ctx.lineTo(width, height / 2);
                ctx.lineWidth = 2;
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
                ctx.stroke();
            }

            animationId = requestAnimationFrame(draw);
        };

        draw();

        return () => cancelAnimationFrame(animationId);
    }, [isRecording, audioData]);

    const handleToggleRecording = async () => {
        if (isRecording) {
            console.log("handleToggleRecording: Stopping...");
            const blob = await stopRecording();
            console.log("handleToggleRecording: Stopped, blob:", blob);

            if (blob) {
                setAudioBlob(blob);
                handleAnalyze(blob);
            } else {
                console.error("No audio blob returned from stopRecording");
                setFeedback("Recording failed. Please try again.");
            }
        } else {
            console.log("handleToggleRecording: Starting...");
            setTranscript(null);
            setWords([]);
            setScore(null);
            setFeedback(null);
            setAudioBlob(null);
            setPlaybackTime(0);
            await startRecording(selectedDeviceId);
        }
    };

    const handleAnalyze = async (blob: Blob) => {
        if (sttProvider === 'groq' && !apiKey) {
            console.warn("handleAnalyze: Missing API Key");
            setFeedback("Please add your Groq API Key in Settings to analyze speech.");
            setIsPanelOpen(true); // Auto-open settings
            return;
        }

        try {
            console.log("handleAnalyze: Transcribing...");
            const langCode = getTTSLangCode(targetLanguage);

            // Expect structured response with words
            const result = await transcribe(blob, apiKey, langCode, sttProvider);
            console.log("handleAnalyze: Transcription result:", result);

            let text = result.text;
            let wordData = result.words || [];

            if (!text || text.trim().length === 0) {
                text = "[No speech detected]";
                setFeedback("We didn't hear anything. Check your microphone settings (avoid 'Stereo Mix').");
            }

            setTranscript(text);
            setWords(wordData);

            const similarity = calculateSimilarity(targetSentence, text);
            setScore(similarity);

            // Vibe Check Feedback
            if (text === "[No speech detected]") {
                setScore(0);
            } else if (similarity >= 80) {
                setFeedback("Perfect flow! You nailed the rhythm.");
            } else if (similarity >= 50) {
                setFeedback("Good effort! Watch the highlighted words.");
            } else {
                setFeedback("Let's try that again. Listen to the target once more.");
            }

        } catch (err) {
            setFeedback("Error analyzing audio. Please try again.");
            console.error("handleAnalyze Error:", err);
        }
    };

    const handleGenerate = async () => {
        if (!apiKey) {
            setAiError("Please add your Groq API Key.");
            return;
        }
        setAiError(null);
        try {
            const sentence = await generateSentence(topic || "Daily Life", targetLanguage, apiKey);
            setPlaylist([sentence]);
            setCurrentIndex(0);
        } catch (err) {
            console.error(err);
            setAiError("Failed to generate. Try a different topic.");
        }
    };

    const handleSetCustom = () => {
        if (!customText) return;
        setPlaylist([customText]);
        setCurrentIndex(0);
    };

    const handleLoadStory = () => {
        if (!storyText) return;
        // Split by sentence delimiters (. ! ?)
        const sentences = storyText.match(/[^.!?]+[.!?]+/g) || [storyText];
        const cleanSentences = sentences.map(s => s.trim()).filter(s => s.length > 0);

        if (cleanSentences.length > 0) {
            setPlaylist(cleanSentences);
            setCurrentIndex(0);
        }
    };

    const handleLoadSpeech = () => {
        if (!speechText) return;
        // Treat the entire text as one "sentence"
        setPlaylist([speechText]);
        setCurrentIndex(0);
    };

    const stopUserAudio = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
            setIsPlayingUserAudio(false);
            setPlaybackTime(0);
        }
    };

    const playUserAudio = () => {
        if (audioBlob) {
            stopUserAudio(); // Stop any existing playback first

            const url = URL.createObjectURL(audioBlob);
            const audio = new Audio(url);
            audioRef.current = audio;

            audio.onplay = () => {
                setIsPlayingUserAudio(true);
                const trackTime = () => {
                    if (audioRef.current && !audioRef.current.paused) {
                        setPlaybackTime(audioRef.current.currentTime);
                        requestAnimationFrame(trackTime);
                    }
                };
                requestAnimationFrame(trackTime);
            };

            audio.onended = () => {
                setIsPlayingUserAudio(false);
                setPlaybackTime(0);
            };

            audio.play();
        }
    };

    const nextSentence = () => {
        if (currentIndex < playlist.length - 1) setCurrentIndex(prev => prev + 1);
    };

    const prevSentence = () => {
        if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
    };

    // Helper to get language code for TTS
    const getTTSLangCode = (langName: string) => {
        const lang = LANGUAGES.find(l => l.name === langName);
        return lang ? lang.code : 'en';
    };

    return (
        <div className="h-full flex bg-[#0a0c14] text-white overflow-hidden relative">

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col relative">
                {/* Header */}
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20 z-10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                            <Activity size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">Prosody Lab</h2>
                            <p className="text-xs text-slate-400">Shadowing & Pronunciation</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <HelpButton feature="prosody" />
                        <button
                            onClick={() => setIsPanelOpen(!isPanelOpen)}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            {isPanelOpen ? <PanelRightClose size={24} /> : <PanelRightOpen size={24} />}
                        </button>
                        {onClose && (
                            <button onClick={onClose} className="text-slate-400 hover:text-white">
                                <X size={24} />
                            </button>
                        )}
                        {sessionMode && onComplete && (
                            <button
                                onClick={onComplete}
                                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full font-bold text-sm transition-colors flex items-center gap-2"
                            >
                                <CheckCircle size={16} />
                                Next Phase
                            </button>
                        )}
                    </div>
                </div>

                {/* Practice Area */}
                <div className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-y-auto">

                    {/* Target Sentence */}
                    <div className="text-center mb-12 max-w-4xl w-full relative">
                        {/* Story Navigation */}
                        {mode === 'story' && playlist.length > 1 && (
                            <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between pointer-events-none px-4">
                                <button
                                    onClick={prevSentence}
                                    disabled={currentIndex === 0}
                                    className="pointer-events-auto p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                                >
                                    <ChevronLeft size={32} />
                                </button>
                                <button
                                    onClick={nextSentence}
                                    disabled={currentIndex === playlist.length - 1}
                                    className="pointer-events-auto p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                                >
                                    <ChevronRight size={32} />
                                </button>
                            </div>
                        )}

                        {mode === 'speech' ? (
                            <div className="text-lg leading-relaxed text-slate-300 text-left max-h-60 overflow-y-auto p-6 bg-white/5 rounded-2xl border border-white/10 shadow-inner scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                                {targetSentence.match(/[^.!?]+[.!?]+/g)?.map((sentence, idx) => (
                                    <span
                                        key={idx}
                                        onClick={() => speak(sentence.trim(), targetLanguage)}
                                        className="cursor-pointer hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors rounded px-1"
                                    >
                                        {sentence}
                                    </span>
                                )) || (
                                        <span
                                            onClick={() => speak(targetSentence, targetLanguage)}
                                            className="cursor-pointer hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors rounded px-1"
                                        >
                                            {targetSentence}
                                        </span>
                                    )}
                            </div>
                        ) : (
                            <h1 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight px-12">
                                "{targetSentence}"
                            </h1>
                        )}

                        <div className="flex items-center justify-center gap-4 mt-6">
                            <button
                                onClick={() => speak(targetSentence, targetLanguage)}
                                disabled={isTTSPlaying}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-emerald-400 transition-colors"
                            >
                                {isTTSPlaying ? <Volume2 size={18} className="animate-pulse" /> : <Volume2 size={18} />}
                                Listen
                            </button>
                            {isTTSPlaying && (
                                <button
                                    onClick={stop}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-colors"
                                >
                                    <Square size={14} fill="currentColor" />
                                    Stop
                                </button>
                            )}
                            {mode === 'story' && (
                                <span className="text-xs text-slate-500 font-mono">
                                    {currentIndex + 1} / {playlist.length}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* The Ghost Trace Visualizer */}
                    <div className="w-full max-w-3xl h-48 bg-black/40 rounded-2xl border border-white/10 mb-12 relative overflow-hidden shadow-2xl shadow-emerald-900/10">
                        <canvas
                            ref={canvasRef}
                            width={800}
                            height={192}
                            className="w-full h-full"
                        />

                        {/* Overlay Text when Idle */}
                        {!isRecording && !transcript && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <p className="text-slate-500 text-sm font-medium tracking-widest uppercase">
                                    Visualizer Ready
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-6">
                        <button
                            onClick={handleToggleRecording}
                            className={clsx(
                                "w-20 h-20 rounded-full flex items-center justify-center transition-all transform hover:scale-105 shadow-xl",
                                isRecording
                                    ? "bg-red-500 text-white animate-pulse shadow-red-500/30"
                                    : "bg-emerald-500 text-white shadow-emerald-500/30 hover:bg-emerald-400"
                            )}
                        >
                            {isRecording ? <Square size={32} fill="currentColor" /> : <Mic size={32} />}
                        </button>
                    </div>
                    <p className="mt-4 text-slate-400 text-sm">
                        {isRecording ? "Recording... Tap to stop" : "Tap to Record"}
                    </p>

                    {/* Results & Feedback - Now Static Below Controls */}
                    <AnimatePresence>
                        {(transcript || feedback) && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 20 }}
                                className="w-full max-w-3xl mt-8 bg-black/40 border border-white/10 p-8 rounded-2xl"
                            >
                                <div className="flex items-start justify-between gap-8">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-bold text-white">Vibe Check</h3>
                                            {score !== null && (
                                                <span className={clsx(
                                                    "px-2 py-0.5 rounded text-xs font-bold uppercase",
                                                    (score || 0) >= 80 ? "bg-emerald-500/20 text-emerald-400" :
                                                        (score || 0) >= 50 ? "bg-yellow-500/20 text-yellow-400" :
                                                            "bg-red-500/20 text-red-400"
                                                )}>
                                                    {score}% Match
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-slate-300 mb-4">{feedback}</p>

                                        {transcript && (
                                            <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                                <p className="text-slate-400 text-sm mb-1">You said:</p>
                                                {words.length > 0 ? (
                                                    <p className="text-white text-lg leading-relaxed">
                                                        {words.map((word, i) => {
                                                            const isActive = isPlayingUserAudio && playbackTime >= word.start && playbackTime <= word.end;
                                                            return (
                                                                <span
                                                                    key={i}
                                                                    className={clsx(
                                                                        "transition-all duration-100 px-0.5 rounded",
                                                                        isActive ? "bg-emerald-500 text-white font-bold scale-110 inline-block" : "text-slate-300"
                                                                    )}
                                                                >
                                                                    {word.word}
                                                                </span>
                                                            );
                                                        })}
                                                    </p>
                                                ) : (
                                                    <p className="text-white italic">"{transcript}"</p>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={playUserAudio}
                                                disabled={!audioBlob || isPlayingUserAudio}
                                                className={clsx(
                                                    "flex items-center gap-2 px-4 py-3 rounded-xl transition-colors flex-1 justify-center disabled:opacity-50",
                                                    isPlayingUserAudio ? "bg-emerald-500/50 text-white cursor-default" : "bg-emerald-500 text-white hover:bg-emerald-400"
                                                )}
                                            >
                                                <Wand2 size={18} />
                                                <span>{isPlayingUserAudio ? "Playing..." : "Magic Mirror"}</span>
                                            </button>

                                            {isPlayingUserAudio && (
                                                <button
                                                    onClick={stopUserAudio}
                                                    className="p-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-colors"
                                                >
                                                    <Square size={18} fill="currentColor" />
                                                </button>
                                            )}
                                        </div>

                                        <button
                                            onClick={() => {
                                                setTranscript(null);
                                                setWords([]);
                                                setScore(null);
                                                setFeedback(null);
                                                stopUserAudio();
                                            }}
                                            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors w-full justify-center"
                                        >
                                            <RefreshCw size={18} />
                                            <span>Try Again</span>
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Loading Overlay */}
                    {(isTranscribing || isGenerating) && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                            <div className="flex flex-col items-center">
                                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                <p className="text-emerald-400 font-medium animate-pulse">
                                    {isGenerating ? "Generating Content..." : "Analyzing Vibe..."}
                                </p>
                                {isTranscribing && sttProgress && (
                                    <div className="mt-2 text-xs text-slate-400">
                                        {sttProgress.status === 'progress'
                                            ? `Downloading Model... ${Math.round(sttProgress.progress || 0)}%`
                                            : sttProgress.status}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Side Panel */}
            <AnimatePresence>
                {isPanelOpen && (
                    <motion.div
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 320, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        className="bg-[#0f111a] border-l border-white/10 flex flex-col overflow-hidden"
                    >
                        <div className="p-6 flex-1 overflow-y-auto space-y-8">

                            {/* Microphone Settings */}
                            <div>
                                <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                                    <Mic size={14} /> Microphone
                                </h3>
                                <select
                                    value={selectedDeviceId}
                                    onChange={(e) => setSelectedDeviceId(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500/50 mb-4"
                                >
                                    {devices.map(device => (
                                        <option key={device.deviceId} value={device.deviceId}>
                                            {device.label || `Microphone ${device.deviceId.slice(0, 5)}...`}
                                        </option>
                                    ))}
                                </select>

                                <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                                    <Activity size={14} /> Speech Provider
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

                            {/* Language Settings */}
                            <div>
                                <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                                    <Globe size={14} /> Target Language
                                </h3>
                                <select
                                    value={targetLanguage}
                                    onChange={(e) => setTargetLanguage(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500/50"
                                >
                                    {LANGUAGES.map(lang => (
                                        <option key={lang.code} value={lang.name}>
                                            {lang.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Content Mode */}
                            <div>
                                <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                                    <Settings size={14} /> Content Source
                                </h3>
                                <div className="flex bg-white/5 p-1 rounded-lg border border-white/10 mb-4">
                                    <button onClick={() => setMode('quick')} className={clsx("flex-1 py-1.5 rounded-md text-xs font-bold uppercase flex items-center justify-center gap-2", mode === 'quick' ? "bg-emerald-500 text-white shadow" : "text-slate-400 hover:text-white")}>
                                        <Sparkles size={14} /> AI
                                    </button>
                                    <button onClick={() => setMode('custom')} className={clsx("flex-1 py-1.5 rounded-md text-xs font-bold uppercase flex items-center justify-center gap-2", mode === 'custom' ? "bg-blue-500 text-white shadow" : "text-slate-400 hover:text-white")}>
                                        <Type size={14} /> Text
                                    </button>
                                    <button onClick={() => setMode('story')} className={clsx("flex-1 py-1.5 rounded-md text-xs font-bold uppercase flex items-center justify-center gap-2", mode === 'story' ? "bg-purple-500 text-white shadow" : "text-slate-400 hover:text-white")}>
                                        <BookOpen size={14} /> Story
                                    </button>
                                    <button onClick={() => setMode('speech')} className={clsx("flex-1 py-1.5 rounded-md text-xs font-bold uppercase flex items-center justify-center gap-2", mode === 'speech' ? "bg-pink-500 text-white shadow" : "text-slate-400 hover:text-white")}>
                                        <Mic2 size={14} /> Speech
                                    </button>
                                </div>

                                {/* Mode Specific Controls */}
                                <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                                    {mode === 'quick' && (
                                        <div className="space-y-3">
                                            <label className="text-xs text-slate-400">Topic</label>
                                            <input
                                                type="text"
                                                value={topic}
                                                onChange={(e) => setTopic(e.target.value)}
                                                placeholder="e.g., Ordering Coffee"
                                                className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                            />
                                            <button
                                                onClick={handleGenerate}
                                                disabled={isGenerating}
                                                className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
                                            >
                                                {isGenerating ? "Generating..." : "Generate Sentence"}
                                            </button>
                                            {aiError && (
                                                <div className="flex items-center gap-2 text-red-400 text-xs mt-2">
                                                    <AlertCircle size={12} /> {aiError}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {mode === 'custom' && (
                                        <div className="space-y-3">
                                            <label className="text-xs text-slate-400">Your Sentence</label>
                                            <textarea
                                                value={customText}
                                                onChange={(e) => setCustomText(e.target.value)}
                                                placeholder="Type here..."
                                                rows={3}
                                                className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50 resize-none"
                                            />
                                            <button
                                                onClick={handleSetCustom}
                                                className="w-full py-2 bg-blue-500 hover:bg-blue-400 text-white rounded-lg font-medium text-sm transition-colors"
                                            >
                                                Set Sentence
                                            </button>
                                        </div>
                                    )}

                                    {mode === 'story' && (
                                        <div className="space-y-3">
                                            <label className="text-xs text-slate-400">Paste Story Text</label>
                                            <textarea
                                                value={storyText}
                                                onChange={(e) => setStoryText(e.target.value)}
                                                placeholder="Paste a full paragraph here. We'll split it into sentences."
                                                rows={6}
                                                className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50 resize-none"
                                            />
                                            <button
                                                onClick={handleLoadStory}
                                                className="w-full py-2 bg-purple-500 hover:bg-purple-400 text-white rounded-lg font-medium text-sm transition-colors"
                                            >
                                                Load Story ({storyText.split(/[.!?]+/).length - 1} sentences)
                                            </button>
                                            {playlist.length > 1 && (
                                                <p className="text-xs text-slate-400 text-center mt-2">
                                                    Current: {currentIndex + 1} / {playlist.length}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {mode === 'speech' && (
                                        <div className="space-y-3">
                                            <label className="text-xs text-slate-400">Paste Speech / Interview</label>
                                            <textarea
                                                value={speechText}
                                                onChange={(e) => setSpeechText(e.target.value)}
                                                placeholder="Paste the full text here. We'll analyze it as one continuous block."
                                                rows={8}
                                                className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-pink-500/50 resize-none"
                                            />
                                            <button
                                                onClick={handleLoadSpeech}
                                                className="w-full py-2 bg-pink-500 hover:bg-pink-400 text-white rounded-lg font-medium text-sm transition-colors"
                                            >
                                                Load Speech
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProsodyLab;
