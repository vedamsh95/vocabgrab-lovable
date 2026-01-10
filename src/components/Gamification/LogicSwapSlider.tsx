import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, ArrowRight, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
// import { useTTS } from '../../hooks/useTTS';
import { updateQuestProgress } from '../../lib/gamification';

interface LogicSwapSliderProps {
    trap: string;      // English Logic (The Mistake)
    solution: string;  // Target Logic (The Fix)
    explanation: string; // The "Logic Swap" explanation
    ghostSentence?: string; // SOTA: Literal translation layer
}

const LogicSwapSlider: React.FC<LogicSwapSliderProps> = ({ trap, solution, explanation, ghostSentence }) => {
    const [progress, setProgress] = useState(0); // 0 to 100
    const [isComplete, setIsComplete] = useState(false);
    // const { speak } = useTTS();

    // Reset when props change
    useEffect(() => {
        setProgress(0);
        setIsComplete(false);
    }, [trap, solution]);

    // Audio feedback (simple)
    const playSuccess = () => {
        // User requested no audio after swiping
        // speak(solution, targetLanguage);
    };



    // Derived Styles based on progress
    // 0% -> Red (Semantics: Wrong/English)
    // 100% -> Emerald (Semantics: Correct/German)

    const getFontSize = (text: string) => {
        if (text.length > 80) return "text-sm md:text-base";
        if (text.length > 50) return "text-base md:text-lg";
        if (text.length > 30) return "text-lg md:text-xl";
        return "text-xl md:text-3xl";
    };

    return (
        <div className="bg-black/40 border border-white/10 rounded-2xl p-6 relative overflow-hidden group select-none transition-all duration-500 hover:border-white/20">
            {/* Header / Context */}
            <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="flex items-center gap-2">
                    <div className={clsx(
                        "flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors duration-500",
                        isComplete ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                    )}>
                        {isComplete ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                        {isComplete ? "Target Logic" : "English Logic"}
                    </div>
                </div>
                <button
                    onClick={() => { setProgress(0); setIsComplete(false); }}
                    className={clsx(
                        "p-2 rounded-full hover:bg-white/10 text-slate-500 transition-opacity duration-300",
                        progress > 0 ? "opacity-100" : "opacity-0"
                    )}
                >
                    <RefreshCw size={14} />
                </button>
            </div>

            {/* The Morphing Text Display - Fixed height, fluid text size */}
            <div className="grid place-items-center text-center mb-8 px-4 h-40 relative">

                {/* SOTA: Ghost Sentence Layer (Literal Translation) */}
                {ghostSentence && (
                    <div
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full transition-all duration-500 pointer-events-none"
                        style={{
                            opacity: isComplete ? 0 : Math.max(0, (progress / 100) * 0.5), // Fades IN as you slide, then SHATTERS
                            transform: `translate(-50%, -50%) scale(${1 + (progress / 200)})`,
                            filter: 'blur(1px)'
                        }}
                    >
                        <p className="text-white/20 font-mono text-sm md:text-base tracking-widest uppercase">
                            {ghostSentence}
                        </p>
                    </div>
                )}

                {/* Layer 1: The Trap (Fades Out) */}
                <div
                    className="col-start-1 row-start-1 transition-all duration-300 pointer-events-none w-full"
                    style={{
                        opacity: Math.max(0, 1 - (progress / 50)),
                        transform: `scale(${1 - (progress / 200)}) blur(${progress > 50 ? '4px' : '0px'})`
                    }}
                >
                    <h3 className={clsx(
                        "font-medium text-red-300 line-through decoration-red-500/50 decoration-2 transition-all",
                        getFontSize(trap)
                    )}>
                        "{trap}"
                    </h3>
                </div>

                {/* Layer 2: The Solution (Fades In) */}
                <div
                    className="col-start-1 row-start-1 transition-all duration-300 pointer-events-none w-full"
                    style={{
                        opacity: Math.max(0, (progress - 50) / 50),
                        transform: `scale(${0.9 + (progress / 1000)})`
                    }}
                >
                    <h3 className={clsx(
                        "font-bold text-emerald-400 font-serif leading-tight py-2 transition-all relative z-10",
                        getFontSize(solution)
                    )}>
                        "{solution}"
                    </h3>
                </div>
            </div>

            {/* The Slider Interaction */}
            <div className="relative h-14 bg-white/5 rounded-full border border-white/10 overflow-hidden mx-auto max-w-md">
                {/* Progress Fill */}
                <div
                    className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-red-500/20 to-emerald-500/20 transition-all duration-75 ease-out"
                    style={{ width: `${progress}%` }}
                />

                {/* Text Label in Track */}
                <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-slate-500 pointer-events-none uppercase tracking-widest opacity-50">
                    {isComplete ? "LOGIC SWAPPED" : "SLIDE TO FIX LOGIC ->"}
                </div>

                {/* Draggable Thumb (Using native range input for accessible touch handling since framer-drag can be finicky in nested scrolls) */}
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setProgress(val);
                        if (val === 100 && !isComplete) {
                            setIsComplete(true);
                            playSuccess();
                            updateQuestProgress('logic_swap', 1);
                        }
                        if (val < 100 && isComplete) {
                            setIsComplete(false);
                        }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                />

                {/* Visual Thumb */}
                <div
                    className="absolute top-1 bottom-1 w-12 bg-white rounded-full shadow-lg flex items-center justify-center pointer-events-none transition-all duration-75 ease-out z-10"
                    style={{
                        left: `calc(${progress}% - ${progress * 0.48}px)` // visual correction to keep inside
                    }}
                >
                    {isComplete ? (
                        <CheckCircle className="text-emerald-500" size={20} />
                    ) : (
                        <ArrowRight className="text-slate-900" size={20} />
                    )}
                </div>
            </div>

            {/* Explanation Reveal */}
            <div className={clsx(
                "mt-6 text-center transition-all duration-500 overflow-hidden",
                isComplete ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            )}>
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl text-sm text-emerald-100 leading-relaxed shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                    <span className="block text-xs font-bold uppercase text-emerald-500 mb-2">Why this works</span>
                    {explanation}
                </div>
            </div>
        </div>
    );
};

export default LogicSwapSlider;
