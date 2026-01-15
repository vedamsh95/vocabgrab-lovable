import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, ArrowRight, RefreshCw, Brain, Ghost } from 'lucide-react';
import { clsx } from 'clsx';
import { updateQuestProgress } from '../../lib/gamification';

interface LogicSwapSliderProps {
    trap: string;      // English Logic (The Mistake)
    solution: string;  // Target Logic (The Fix)
    explanation: string; // The "Logic Swap" explanation
    ghostSentence?: string; // SOTA: Literal translation layer
    label?: string; // SOTA: Concept Name (e.g. "False Friend")
    solutionTranslation?: string; // SOTA: English meaning of solution
}

const LogicSwapSlider: React.FC<LogicSwapSliderProps> = ({ trap, solution, explanation, ghostSentence, label, solutionTranslation }) => {
    const [progress, setProgress] = useState(0); // 0 to 100
    const [isComplete, setIsComplete] = useState(false);

    // Reset when props change
    useEffect(() => {
        setProgress(0);
        setIsComplete(false);
    }, [trap, solution]);

    // Audio feedback (simple)
    const playSuccess = () => {
        // Placeholder for future TTS
    };

    const getFontSize = (text: string) => {
        if (text.length > 80) return "text-sm md:text-base";
        if (text.length > 50) return "text-base md:text-lg";
        if (text.length > 30) return "text-lg md:text-xl";
        return "text-xl md:text-3xl";
    };

    return (
        <div className="bg-bg-surface border border-border-subtle rounded-2xl p-6 relative overflow-hidden group select-none transition-all duration-500 hover:border-border-default flex flex-col gap-6">

            {/* Header: Status */}
            <div className="flex justify-between items-start">
                <div className="flex flex-col gap-2">
                    {/* Concept Label */}
                    {label && (
                        <span className="text-xs font-mono text-accent uppercase tracking-widest ml-1">
                            {label}
                        </span>
                    )}

                    <div className={clsx(
                        "flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors duration-500",
                        isComplete ? "bg-success/20 text-success" : "bg-error/20 text-error"
                    )}>
                        {isComplete ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                        {isComplete ? "Logic Repaired" : "Logic Glitch Detected"}
                    </div>
                </div>
                <button
                    onClick={() => { setProgress(0); setIsComplete(false); }}
                    className={clsx(
                        "p-2 rounded-full hover:bg-bg-elevated text-text-muted transition-opacity duration-300",
                        progress > 0 ? "opacity-100" : "opacity-0"
                    )}
                >
                    <RefreshCw size={14} />
                </button>
            </div>

            {/* Main Content Area */}
            <div className="relative min-h-[120px] flex items-center justify-center">

                {/* STATE 1: THE TRAP (English Logic) */}
                <div
                    className="absolute inset-0 flex flex-col items-center justify-center transition-all duration-500"
                    style={{
                        opacity: Math.max(0, 1 - (progress / 60)),
                        transform: `scale(${1 - (progress / 200)}) filter(blur(${progress > 50 ? 4 : 0}px))`
                    }}

                >
                    <h3 className={clsx("font-medium text-error text-center mb-2 line-through decoration-error/50 decoration-2", getFontSize(trap))}>
                        "{trap}"
                    </h3>

                    {/* Ghost Sentence: Literal Translation (User Request: Show this!) */}
                    {ghostSentence && (
                        <div className="flex items-center gap-2 text-text-muted bg-bg-surface px-3 py-1.5 rounded-lg border border-border-subtle mt-2">
                            <Ghost size={12} className="text-accent" />
                            <span className="text-xs font-mono uppercase tracking-wide text-accent/70">
                                LITERAL: "{ghostSentence}"
                            </span>
                        </div>
                    )}
                </div>

                {/* STATE 2: THE SOLUTION (Target Logic) */}
                <div
                    className="absolute inset-0 flex flex-col items-center justify-center transition-all duration-500"
                    style={{
                        opacity: Math.max(0, (progress - 40) / 60),
                        transform: `scale(${0.9 + (progress / 1000)})`
                    }}
                >
                    <h3 className={clsx("font-bold text-success font-serif text-center mb-2", getFontSize(solution))}>
                        "{solution}"
                    </h3>
                    {solutionTranslation && (
                        <p className="text-sm text-success/60 font-serif italic mb-2 text-center">
                            "{solutionTranslation}"
                        </p>
                    )}
                    <div className="text-xs font-mono text-success uppercase tracking-widest mt-2">
                        Native Frequency: High
                    </div>
                </div>
            </div>

            {/* Slider / Interaction */}
            <div className="relative h-14 bg-bg-elevated rounded-full border border-border-default overflow-hidden shrink-0">
                <div
                    className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-accent/20 to-primary/20 transition-all duration-75 ease-out"
                    style={{ width: `${progress}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-text-muted pointer-events-none uppercase tracking-widest opacity-50">
                    {isComplete ? "SYSTEM STABLE" : "SWAP LOGIC KERNEL ->"}
                </div>
                <input
                    type="range" min="0" max="100" value={progress}
                    onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setProgress(val);
                        if (val === 100 && !isComplete) {
                            setIsComplete(true);
                            playSuccess();
                            updateQuestProgress('logic_swap', 1);
                        }
                        if (val < 100 && isComplete) setIsComplete(false);
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                />
                <div
                    className="absolute top-1 bottom-1 w-12 bg-white rounded-full shadow-lg flex items-center justify-center pointer-events-none transition-all duration-75 ease-out z-10"
                    style={{ left: `calc(${progress}% - ${progress * 0.48}px)` }}
                >
                    {isComplete ? <CheckCircle className="text-success" size={20} /> : <ArrowRight className="text-slate-900" size={20} />}
                </div>
            </div>

            {/* Persistent Analysis / Insight (User Request: Context matters) */}
            <div className="bg-bg-elevated rounded-xl p-4 border border-border-subtle relative overflow-hidden group/card hover:bg-bg-elevated-hover transition-colors">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-info/10 rounded-lg text-info shrink-0">
                        <Brain size={16} />
                    </div>
                    <div>
                        <span className="text-xs font-bold uppercase text-info block mb-1">
                            Logic Breach Analysis
                        </span>
                        <p className="text-sm text-text-secondary leading-relaxed">
                            {explanation}
                        </p>
                    </div>
                </div>
            </div>

        </div >
    );
};

export default LogicSwapSlider;
