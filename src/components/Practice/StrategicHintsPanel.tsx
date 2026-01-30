// StrategicHintsPanel - Shows Correction for Previous Turn & Hints for Next Turn
import React from 'react';
import { motion } from 'framer-motion';
import { XCircle, Lightbulb, Sparkles, RefreshCcw } from 'lucide-react';
import type { TurnAnalysis, NextTurnHint } from '../../types/behavioral_forensics';

interface Props {
    isVisible: boolean;
    turnAnalysis?: TurnAnalysis | null;
    nextTurnHint?: NextTurnHint;
}

const StrategicHintsPanel: React.FC<Props> = ({ isVisible, turnAnalysis, nextTurnHint }) => {
    if (!isVisible) return null;

    const hasFailure = turnAnalysis?.persona_failure_type || (turnAnalysis?.influence_delta && turnAnalysis.influence_delta < 0);
    const betterResponse = turnAnalysis?.better_response;

    return (
        <div className="space-y-4">

            {/* 1. BETTER REPLY (Correction for PREVIOUS turn) */}
            {betterResponse && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 shadow-sm"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 rounded-lg bg-orange-500/20">
                            <RefreshCcw size={14} className="text-orange-400" />
                        </div>
                        <h3 className="text-xs font-bold text-orange-400 uppercase tracking-wider">Better Reply</h3>
                    </div>

                    <div className="pl-2 border-l-2 border-orange-500/30">
                        <p className="text-sm text-orange-100/90 font-medium font-serif italic">
                            "{betterResponse}"
                        </p>
                    </div>

                    {turnAnalysis?.suggested_correction && (
                        <p className="mt-2 text-xs text-orange-300/80">
                            Why: {turnAnalysis.suggested_correction}
                        </p>
                    )}
                </motion.div>
            )}

            {/* 2. NEXT TURN HINT (Forward Looking) */}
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
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Next Move</h3>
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

            {/* What Went Wrong Section (Failures) */}
            {hasFailure && turnAnalysis && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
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
        </div>
    );
};

export default StrategicHintsPanel;
