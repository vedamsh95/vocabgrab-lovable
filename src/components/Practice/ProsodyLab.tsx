import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Activity, RefreshCw, Wand2, Volume2 } from 'lucide-react';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useGroqWhisper } from '../../hooks/useGroqWhisper';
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

interface ProsodyLabProps {
    initialSentence?: string;
    targetLanguage?: string;
    onClose?: () => void;
}

const ProsodyLab: React.FC<ProsodyLabProps> = ({
    initialSentence = "Hello, how are you doing today?",
    targetLanguage = "en",
    onClose
}) => {
    const [targetSentence] = useState(initialSentence);
    const [transcript, setTranscript] = useState<string | null>(null);
    const [score, setScore] = useState<number | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { isRecording, startRecording, stopRecording, audioData, devices } = useAudioRecorder();
    const { transcribe, isLoading: isTranscribing } = useGroqWhisper();
    const { speak, isSpeaking: isTTSPlaying } = useTTS();

    // Load API Key
    const [apiKey, setApiKey] = useState('');
    useEffect(() => {
        const key = localStorage.getItem('groq_api_key');
        if (key) setApiKey(key);
    }, []);

    // Set default device
    useEffect(() => {
        if (devices.length > 0 && !selectedDeviceId) {
            setSelectedDeviceId(devices[0].deviceId);
        }
    }, [devices]);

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
            const blob = await stopRecording();
            if (blob) {
                setAudioBlob(blob);
                handleAnalyze(blob);
            }
        } else {
            setTranscript(null);
            setScore(null);
            setFeedback(null);
            setAudioBlob(null);
            await startRecording(selectedDeviceId);
        }
    };

    const handleAnalyze = async (blob: Blob) => {
        if (!apiKey) {
            setFeedback("Please add your Groq API Key in Settings.");
            return;
        }

        try {
            const text = await transcribe(blob, apiKey);
            setTranscript(text);

            const similarity = calculateSimilarity(targetSentence, text);
            setScore(similarity);

            // Vibe Check Feedback
            if (similarity >= 80) {
                setFeedback("Perfect flow! You nailed the rhythm.");
            } else if (similarity >= 50) {
                setFeedback("Good effort! Watch the highlighted words.");
            } else {
                setFeedback("Let's try that again. Listen to the target once more.");
            }

        } catch (err) {
            setFeedback("Error analyzing audio. Please try again.");
            console.error(err);
        }
    };

    const playUserAudio = () => {
        if (audioBlob) {
            const url = URL.createObjectURL(audioBlob);
            const audio = new Audio(url);
            audio.play();
        }
    };

    return (
        <div className="h-full flex flex-col bg-[#0a0c14] text-white overflow-hidden relative">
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
                {onClose && (
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        Close
                    </button>
                )}
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 relative">

                {/* Target Sentence */}
                <div className="text-center mb-12 max-w-2xl">
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight">
                        "{targetSentence}"
                    </h1>
                    <button
                        onClick={() => speak(targetSentence, targetLanguage)}
                        disabled={isTTSPlaying}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-emerald-400 transition-colors"
                    >
                        {isTTSPlaying ? <Volume2 size={18} className="animate-pulse" /> : <Volume2 size={18} />}
                        Listen to Target
                    </button>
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

                {/* Device Selector */}
                {!isRecording && devices.length > 0 && (
                    <div className="mt-6 flex items-center gap-2">
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Mic:</span>
                        <select
                            value={selectedDeviceId}
                            onChange={(e) => setSelectedDeviceId(e.target.value)}
                            className="bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-300 focus:outline-none focus:border-emerald-500/50"
                        >
                            {devices.map(device => (
                                <option key={device.deviceId} value={device.deviceId}>
                                    {device.label || `Microphone ${device.deviceId.slice(0, 5)}...`}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Results & Feedback */}
                <AnimatePresence>
                    {transcript && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="absolute bottom-0 left-0 right-0 bg-black/80 backdrop-blur-xl border-t border-white/10 p-8 rounded-t-3xl"
                        >
                            <div className="max-w-3xl mx-auto">
                                <div className="flex items-start justify-between gap-8">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-bold text-white">Vibe Check</h3>
                                            <span className={clsx(
                                                "px-2 py-0.5 rounded text-xs font-bold uppercase",
                                                (score || 0) >= 80 ? "bg-emerald-500/20 text-emerald-400" :
                                                    (score || 0) >= 50 ? "bg-yellow-500/20 text-yellow-400" :
                                                        "bg-red-500/20 text-red-400"
                                            )}>
                                                {score}% Match
                                            </span>
                                        </div>
                                        <p className="text-slate-300 mb-4">{feedback}</p>

                                        <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                            <p className="text-slate-400 text-sm mb-1">You said:</p>
                                            <p className="text-white italic">"{transcript}"</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        <button
                                            onClick={playUserAudio}
                                            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors w-full justify-center"
                                        >
                                            <Wand2 size={18} className="text-purple-400" />
                                            <span>Magic Mirror</span>
                                        </button>
                                        <button
                                            onClick={() => {
                                                setTranscript(null);
                                                setScore(null);
                                            }}
                                            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors w-full justify-center"
                                        >
                                            <RefreshCw size={18} />
                                            <span>Try Again</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Loading Overlay */}
                {isTranscribing && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                        <div className="flex flex-col items-center">
                            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-emerald-400 font-medium animate-pulse">Analyzing Vibe...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProsodyLab;
