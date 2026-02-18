// StrategicHintsPanel - Shows Correction for Previous Turn & Hints for Next Turn
import React from 'react';
import { motion } from 'framer-motion';
import { XCircle, Lightbulb, Sparkles, RefreshCcw } from 'lucide-react';
import type {
    TurnAnalysis,
    NextTurnHint,
    BetterResponseOption
} from '../../types/behavioral_forensics';

interface Props {
    isVisible: boolean;
    turnAnalysis?: TurnAnalysis | null;
    nextTurnHint?: NextTurnHint;
    betterResponseOptions?: BetterResponseOption[];
}

const StrategicHintsPanel: React.FC<Props> = ({ isVisible, turnAnalysis, nextTurnHint, betterResponseOptions }) => {
    if (!isVisible) return null;

    const hasFailure = turnAnalysis?.persona_failure_type || ((turnAnalysis?.influence_delta ?? 0) < 0);

    return (
        <div className="space-y-4">

            {/* 1. BETTER WAYS TO RESPOND (Past Correction Options) */}
            {betterResponseOptions && betterResponseOptions.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="p-1 rounded bg-orange-500/20">
                            <RefreshCcw size={14} className="text-orange-400" />
                        </div>
                        <h3 className="text-xs font-bold text-orange-400 uppercase tracking-wider">Better Ways to Respond</h3>
                    </div>

                    <div className="space-y-2">
                        {betterResponseOptions.map((option, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="p-3 rounded-xl bg-orange-500/5 border border-orange-500/10 hover:bg-orange-500/10 transition-colors group"
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${option.risk_level === 'safe' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                        option.risk_level === 'risky' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                            'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                        }`}>
                                        {option.label}
                                    </span>
                                </div>

                                <p className="text-xs font-medium text-text-primary mb-1 italic">
                                    "{option.message}"
                                </p>
                                <p className="text-[10px] text-text-muted">
                                    {option.explanation}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* 2. NEXT TURN HINT (Future Guidance - Always shown if available) */}
            {nextTurnHint && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 shadow-lg shadow-indigo-500/10"
                >
                    <div className="flex items-center gap-2 mb-3">
                        <div className="p-1.5 rounded-lg bg-indigo-500/20">
                            <Lightbulb size={16} className="text-indigo-600 dark:text-indigo-300" />
                        </div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">Next Move</h3>
                    </div>

                    <div className="space-y-3">
                        {/* Target Word */}
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-300 uppercase">Try using:</span>
                            <div className="text-lg font-bold text-gray-900 dark:text-white font-mono tracking-tight">
                                {nextTurnHint.target_word}
                            </div>
                        </div>

                        {/* Grammar Tip */}
                        <div className="p-2 rounded-lg bg-white/50 dark:bg-bg-base/50 border border-indigo-500/10">
                            <div className="flex gap-2">
                                <Sparkles size={14} className="text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                                <p className="text-xs text-indigo-900/90 dark:text-indigo-100/90 leading-relaxed">
                                    {nextTurnHint.grammar_tip}
                                </p>
                            </div>
                        </div>

                        {/* Motivation */}
                        <div className="text-xs text-indigo-700 dark:text-indigo-200 italic text-center mt-1">
                            "{nextTurnHint.motivation}"
                        </div>
                    </div>
                </motion.div>
            )}

            {/* What Went Wrong Section (Failures) */}
            {hasFailure && turnAnalysis && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20"
                >
                    <div className="flex items-center gap-2 mb-1">
                        <XCircle size={14} className="text-red-600 dark:text-red-400" />
                        <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">Analysis</span>
                    </div>
                    <p className="text-sm text-red-800/90 dark:text-red-200/90">
                        {turnAnalysis.persona_failure_reason || `Lost ${Math.abs(turnAnalysis.influence_delta || 0)} influence points this turn.`}
                    </p>
                </motion.div>
            )}
        </div>
    );
};

export default StrategicHintsPanel;
