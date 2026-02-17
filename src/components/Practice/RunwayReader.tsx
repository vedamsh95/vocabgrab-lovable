import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Activity } from 'lucide-react';

interface RunwayReaderProps {
    text: string;
    initialWpm?: number;
    onComplete?: () => void;
}

const RunwayReader: React.FC<RunwayReaderProps> = ({ text, initialWpm = 300, onComplete }) => {
    const [words, setWords] = useState<string[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [wpm, setWpm] = useState(initialWpm);

    // Process text into clean words
    useEffect(() => {
        if (!text) return;
        // Split by spaces but preserve punctuation attached to words
        const split = text.split(/\s+/).filter(w => w.length > 0);
        setWords(split);
        setCurrentIndex(0);
        setIsPlaying(false);
    }, [text]);

    // Timer Logic
    useEffect(() => {
        if (!isPlaying) return;

        const msPerWord = 60000 / wpm;
        const interval = setInterval(() => {
            setCurrentIndex(prev => {
                if (prev >= words.length - 1) {
                    setIsPlaying(false);
                    if (onComplete) onComplete();
                    return prev;
                }
                return prev + 1;
            });
        }, msPerWord);

        return () => clearInterval(interval);
    }, [isPlaying, wpm, words.length, onComplete]);

    const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCurrentIndex(Number(e.target.value));
    };

    const togglePlay = () => setIsPlaying(!isPlaying);

    const restart = () => {
        setCurrentIndex(0);
        setIsPlaying(true);
    };

    // Calculate optimal alignment for RSVP (Fixation point)
    // Roughly 30% into the word is the optimal fixation point
    const currentWord = words[currentIndex] || "";

    // Split word for OVP (Optimal Viewing Position) rendering
    // Pivot index is ~35% of length
    const pivot = Math.ceil(currentWord.length * 0.35);
    const leftPart = currentWord.slice(0, pivot - 1);
    const pivotChar = currentWord[pivot - 1] || "";
    const rightPart = currentWord.slice(pivot);

    return (
        <div className="flex flex-col items-center justify-center min-h-[400px] w-full max-w-2xl mx-auto p-4">

            {/* The Stage */}
            <div className="relative w-full aspect-video bg-bg-surface border border-white/10 rounded-2xl shadow-2xl flex flex-col items-center justify-center overflow-hidden mb-8 group">

                {/* Fixation Guides */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-red-500/20" />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-red-500/20" />
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-white/5 w-full" />

                {/* The Word */}
                <div className="relative z-10 font-mono text-5xl md:text-7xl font-bold text-white tracking-widest flex items-baseline">
                    <span className="text-right w-full text-slate-400">{leftPart}</span>
                    <span className="text-red-500 mx-px scale-110 inline-block">{pivotChar}</span>
                    <span className="text-left w-full text-slate-400">{rightPart}</span>
                </div>

                {/* Progress Bar (Bottom Line) */}
                <div className="absolute bottom-0 left-0 h-1 bg-emerald-500 transition-all duration-100 ease-linear"
                    style={{ width: `${(currentIndex / words.length) * 100}%` }}
                />
            </div>

            {/* Controls */}
            <div className="glass-card p-6 w-full space-y-6">

                {/* Scrubber */}
                <input
                    type="range"
                    min="0"
                    max={words.length - 1}
                    value={currentIndex}
                    onChange={handleProgressChange}
                    className="w-full h-2 bg-bg-elevated rounded-lg appearance-none cursor-pointer accent-primary"
                />

                <div className="flex justify-between items-center">
                    <div className="flex gap-4">
                        <button onClick={restart} className="p-3 rounded-full bg-bg-elevated hover:bg-bg-surface text-text-muted hover:text-text-primary transition-colors">
                            <RotateCcw size={20} />
                        </button>
                        <button onClick={togglePlay} className="p-3 rounded-full bg-white text-black hover:bg-slate-200 transition-colors shadow-lg shadow-white/10">
                            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                        </button>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2">
                            <Activity size={14} className="text-emerald-500" />
                            <span className="font-mono text-xl font-bold text-white">{wpm}</span>
                            <span className="text-xs text-slate-500 uppercase font-bold">WPM</span>
                        </div>
                        <input
                            type="range"
                            min="100"
                            max="800"
                            step="25"
                            value={wpm}
                            onChange={(e) => setWpm(Number(e.target.value))}
                            className="w-32 h-1 bg-bg-elevated rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                    </div>
                </div>

                <div className="text-center text-xs text-slate-500 font-mono">
                    WORD {currentIndex + 1} OF {words.length}
                </div>
            </div>
        </div>
    );
};

export default RunwayReader;
