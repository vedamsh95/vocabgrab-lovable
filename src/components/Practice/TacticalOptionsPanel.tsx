// TacticalOptionsPanel - Shows 3 tactical response options after each AI turn
// One option per ego type: Diplomat, Crusader, Local

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { Zap, XCircle, Lightbulb, Sparkles } from 'lucide-react';
import type { TacticalOption, IntensityLevel, TurnAnalysis, NextTurnHint } from '../../types/behavioral_forensics';

interface Props {
    options: TacticalOption[];
    onSelectOption: (option: TacticalOption) => void;
    isVisible: boolean;
    turnAnalysis?: TurnAnalysis | null;
    nextTurnHint?: NextTurnHint; // NEW
}

const TacticalOptionsPanel: React.FC<Props> = ({ options, onSelectOption: _onSelectOption, isVisible, turnAnalysis, nextTurnHint }) => {
    if (!isVisible || options.length === 0) return null;

    const [isRevealed, setIsRevealed] = React.useState(true); // Default to open for visibility

    // Reset reveal state when options change (new turn)
    React.useEffect(() => {
        setIsRevealed(true);
    }, [options]);

    const getIntensityColors = (level: IntensityLevel) => {
        switch (level) {
            case 'low': return {
                bg: 'bg-emerald-500/10',
                border: 'border-emerald-500/30',
                text: 'text-emerald-200',
                badge: 'bg-emerald-500/20 text-emerald-300'
            };
            case 'medium': return {
                bg: 'bg-amber-500/10',
                border: 'border-amber-500/30',
                text: 'text-amber-200',
                badge: 'bg-amber-500/20 text-amber-300'
            };
            case 'high': return {
                bg: 'bg-rose-500/10',
                border: 'border-rose-500/30',
                text: 'text-rose-200',
                badge: 'bg-rose-500/20 text-rose-300'
            };
            default: return {
                bg: 'bg-slate-800',
                border: 'border-slate-700',
                text: 'text-slate-200',
                badge: 'bg-slate-700 text-slate-300'
            };
        }
    };

    const hasFailure = turnAnalysis?.persona_failure_type || (turnAnalysis?.influence_delta && turnAnalysis.influence_delta < 0);

    return (
        <div className="space-y-4">
            {/* NEXT TURN HINT CARD (NEW) */}
            {nextTurnHint && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 shadow-lg shadow-indigo-500/10"
                >
                    <div className="flex items-center gap-2 mb-3">
                        <div className="p-1.5 rounded-lg bg-indigo-500/20">
                            <Lightbulb size={16} className="text-indigo-300" />
                        </div>
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Next Turn Hint</h3>
                    </div>

                    <div className="space-y-3">
                        {/* Target Word */}
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-bold text-indigo-300 uppercase">Try using:</span>
                            <div className="text-lg font-bold text-white font-mono tracking-tight">
                                {nextTurnHint.target_word}
                            </div>
                        </div>

                        {/* Grammar Tip */}
                        <div className="p-2 rounded-lg bg-bg-base/50 border border-indigo-500/10">
                            <div className="flex gap-2">
                                <Sparkles size={14} className="text-amber-400 shrink-0 mt-0.5" />
                                <p className="text-xs text-indigo-100/90 leading-relaxed">
                                    {nextTurnHint.grammar_tip}
                                </p>
                            </div>
                        </div>

                        {/* Motivation */}
                        <div className="text-xs text-indigo-200 italic text-center mt-1">
                            "{nextTurnHint.motivation}"
                        </div>
                    </div>
                </motion.div>
            )}

            {/* What Went Wrong Section */}
            {hasFailure && turnAnalysis && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20"
                >
                    <div className="flex items-center gap-2 mb-1">
                        <XCircle size={14} className="text-red-400" />
                        <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Analysis</span>
                    </div>
                    <p className="text-sm text-red-200/90">
                        {turnAnalysis.persona_failure_reason || `Lost ${Math.abs(turnAnalysis.influence_delta || 0)} influence points this turn.`}
                    </p>
                </motion.div>
            )}

            {/* Better Replies Section */}
            <div className="relative pt-2">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                        <Zap size={14} className="text-yellow-500" />
                        Better Replies
                    </h3>
                    <button
                        onClick={() => setIsRevealed(!isRevealed)}
                        className={clsx(
                            "w-9 h-5 rounded-full relative transition-colors duration-300 focus:outline-none",
                            isRevealed ? "bg-primary" : "bg-bg-elevated"
                        )}
                    >
                        <motion.div
                            className="w-3 h-3 rounded-full bg-white absolute top-1 shadow-sm"
                            animate={{ left: isRevealed ? 20 : 4 }}
                        />
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {isRevealed && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-3 overflow-hidden"
                        >
                            {options.map((option, index) => {
                                const colors = getIntensityColors(option.intensity_level);

                                return (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className={clsx(
                                            "w-full p-4 rounded-xl border transition-all duration-200",
                                            colors.bg,
                                            colors.border
                                        )}
                                    >
                                        {/* Strategy Hint (The "Why") - Highlighted */}
                                        <div className="mb-3">
                                            <div className="flex items-start gap-2">
                                                <div className={clsx("p-1 rounded shrink-0", colors.badge)}>
                                                    <Zap size={12} />
                                                </div>
                                                <p className={clsx("text-sm font-bold leading-tight", colors.text)}>
                                                    {option.strategy_hint || option.description}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Suggested Message (The Example) */}
                                        <div className="pl-3 border-l-2 border-white/10 mb-3">
                                            <p className="text-sm text-white font-medium font-serif italic opacity-90">
                                                "{option.suggested_message}"
                                            </p>
                                        </div>

                                        {/* Key Vocabulary Chips */}
                                        {option.key_vocabulary && option.key_vocabulary.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {option.key_vocabulary.map((word, i) => (
                                                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-black/30 text-white font-mono border border-white/10">
                                                        {word}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default TacticalOptionsPanel;
