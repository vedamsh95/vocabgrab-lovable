// BehavioralForensicReportView - Balanced post-session analysis with gradient scores + text
// Shows: Grade, Score Cards, What Went Wrong + How to Improve, Conversation Summary, Next Steps

import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import {
    CheckCircle, XCircle, RotateCcw, User, MessageCircle, BookOpen,
    TrendingUp, TrendingDown, AlertTriangle, Sparkles, FileText
} from 'lucide-react';
import type { BehavioralForensicReport } from '../../types/behavioral_forensics';

interface Props {
    report: BehavioralForensicReport;
    onClose: () => void;
    onRetry?: () => void;
}

const BehavioralForensicReportView: React.FC<Props> = ({ report, onClose, onRetry }) => {
    const getGradeColor = (letter: string) => {
        switch (letter) {
            case 'S': return 'from-yellow-400 to-amber-500';
            case 'A': return 'from-emerald-400 to-teal-500';
            case 'B': return 'from-blue-400 to-indigo-500';
            case 'C': return 'from-purple-400 to-violet-500';
            case 'D': return 'from-orange-400 to-red-500';
            case 'F': return 'from-red-500 to-rose-600';
            default: return 'from-slate-400 to-slate-500';
        }
    };

    const getOutcomeIcon = (outcome: string) => {
        switch (outcome) {
            case 'success': return CheckCircle;
            case 'stalled': return AlertTriangle;
            case 'failure': return XCircle;
            default: return CheckCircle;
        }
    };

    const OutcomeIcon = getOutcomeIcon(report.psychological_arc.mission_outcome);

    // Calculate scores (converted to 0-10 scale for gradient bars)
    const personaScore = Math.round(report.persona_sync.authenticity_score / 10);
    const influenceScore = Math.round(report.psychological_arc.closeness_to_goal / 10);
    const avgAggression = report.psychological_arc.turns.length > 0
        ? Math.round(report.psychological_arc.turns.reduce((sum, t) => sum + t.aggression, 0) / report.psychological_arc.turns.length)
        : 5;
    const controlScore = 10 - avgAggression; // Lower aggression = better control
    const tacticsScore = Math.min(10, report.influence_index.filter(i => i.was_effective).length * 2 + 4);

    // Gradient bar component
    const ScoreBar = ({ score, label, color }: { score: number; label: string; color: string }) => (
        <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 w-28 shrink-0">{label}</span>
            <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${score * 10}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className={clsx(
                        "h-full rounded-full",
                        score >= 8 ? "bg-gradient-to-r from-emerald-500 to-teal-400" :
                            score >= 5 ? "bg-gradient-to-r from-yellow-500 to-orange-400" :
                                "bg-gradient-to-r from-red-500 to-rose-400"
                    )}
                />
            </div>
            <span className={clsx("text-sm font-bold w-8 text-right", color)}>{score}/10</span>
        </div>
    );

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pb-24 bg-bg-base/90 backdrop-blur-lg">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-4xl glass-panel rounded-3xl border border-white/10 overflow-hidden max-h-[90vh] flex flex-col"
            >
                {/* Compact Header with Grade */}
                <div className="p-5 border-b border-white/5 bg-gradient-to-r from-purple-500/10 via-transparent to-emerald-500/10">
                    <div className="flex items-center gap-5">
                        {/* Grade Badge */}
                        <div className={clsx(
                            "w-16 h-16 rounded-xl flex items-center justify-center text-3xl font-black text-white shadow-xl bg-gradient-to-br shrink-0",
                            getGradeColor(report.grade.letter)
                        )}>
                            {report.grade.letter}
                        </div>
                        {/* Title & Summary */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-1">
                                <h2 className="text-lg font-bold text-white">{report.grade.title}</h2>
                                <span className="font-mono text-sm text-slate-400">{report.grade.score}/100</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-slate-400">
                                <div className="flex items-center gap-1">
                                    <OutcomeIcon size={12} className={clsx(
                                        report.psychological_arc.mission_outcome === 'success' && 'text-emerald-400',
                                        report.psychological_arc.mission_outcome === 'stalled' && 'text-yellow-400',
                                        report.psychological_arc.mission_outcome === 'failure' && 'text-red-400'
                                    )} />
                                    <span className="capitalize">{report.psychological_arc.mission_outcome}</span>
                                </div>
                                <span className="text-slate-600">•</span>
                                <div className="flex items-center gap-1">
                                    <User size={10} className="text-purple-400" />
                                    <span>{report.persona_sync.selected_ego.icon} {report.persona_sync.selected_ego.name}</span>
                                    {report.persona_sync.detected_archetype && (
                                        <span className="text-slate-500">
                                            (Detected: <span className="text-white font-bold">{report.persona_sync.detected_archetype}</span>)
                                        </span>
                                    )}
                                </div>
                                <span className="text-slate-600">•</span>
                                <span>{report.psychological_arc.turns.length} turns</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                    {/* Psychological Autopsy (Respect Meter) */}
                    <div className="p-4 rounded-xl bg-slate-900/50 border border-white/10">
                        <div className="flex items-center gap-2 mb-4">
                            <TrendingUp size={16} className="text-pink-400" />
                            <span className="text-sm font-bold text-white">The Psychological Autopsy (Respect Meter)</span>
                        </div>
                        {/* Simple SVG Line Chart */}
                        <div className="h-32 w-full flex items-end gap-1 relative border-l border-b border-white/10 pl-1 pb-1">
                            {report.psychological_arc.turns.length > 0 ? (
                                <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none">
                                    <polyline
                                        points={report.psychological_arc.turns.map((t, i) =>
                                            `${(i / (report.psychological_arc.turns.length - 1 || 1)) * 100}%,${100 - (t.aggression * 10)}%`
                                        ).join(' ')}
                                        fill="none"
                                        stroke="#f472b6"
                                        strokeWidth="2"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                    {/* Areas */}
                                    <linearGradient id="respectGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#f472b6" stopOpacity="0.2" />
                                        <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
                                    </linearGradient>
                                    <polygon
                                        points={`0,100 ${report.psychological_arc.turns.map((t, i) =>
                                            `${(i / (report.psychological_arc.turns.length - 1 || 1)) * 100}%,${100 - (t.aggression * 10)}%`
                                        ).join(' ')} 100,100`}
                                        fill="url(#respectGradient)"
                                    />
                                </svg>
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-600">No data points</div>
                            )}
                            {/* Labels */}
                            <div className="absolute -left-6 top-0 text-[10px] text-slate-500">10</div>
                            <div className="absolute -left-6 bottom-0 text-[10px] text-slate-500">0</div>
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono uppercase">
                            <span>Start</span>
                            <span>Mid-Point</span>
                            <span>End</span>
                        </div>
                    </div>

                    {/* Score Bars (Compact) */}
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                        <ScoreBar score={personaScore} label="Persona Sync" color="text-purple-400" />
                        <ScoreBar score={influenceScore} label="Goal Progress" color="text-emerald-400" />
                        <ScoreBar score={controlScore} label="Situation Control" color="text-blue-400" />
                        <ScoreBar score={tacticsScore} label="Tactics Used" color="text-amber-400" />
                    </div>

                    {/* Conversation Summary */}
                    <div className="p-4 rounded-xl bg-slate-500/10 border border-slate-500/20">
                        <div className="flex items-center gap-2 mb-3">
                            <FileText size={16} className="text-slate-400" />
                            <span className="text-sm font-bold text-white">Conversation Summary</span>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed">
                            {report.psychological_arc.outcome_explanation}
                        </p>
                        <div className="mt-3 flex gap-3 text-xs">
                            <div className="flex items-center gap-1 text-red-400">
                                <TrendingDown size={12} /> Peak Tension: Turn {report.psychological_arc.peak_aggression_turn}
                            </div>
                            {report.psychological_arc.recovery_turn && (
                                <div className="flex items-center gap-1 text-emerald-400">
                                    <TrendingUp size={12} /> Recovery: Turn {report.psychological_arc.recovery_turn}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* What Went Wrong + How to Improve */}
                    {report.forensic_analysis.length > 0 && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                            <div className="flex items-center gap-2 mb-3">
                                <AlertTriangle size={16} className="text-red-400" />
                                <span className="text-sm font-bold text-red-300">What Went Wrong & How to Improve</span>
                            </div>
                            <div className="space-y-3">
                                {report.forensic_analysis.slice(0, 3).map((item, i) => (
                                    <div key={i} className="p-3 rounded-lg bg-bg-elevated border-l-2 border-red-500/50">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-mono text-slate-500">Turn {item.turn_number}</span>
                                            <span className={clsx(
                                                "text-[10px] px-1.5 py-0.5 rounded-full font-bold",
                                                item.severity === 'critical' && "bg-red-500/20 text-red-300",
                                                item.severity === 'moderate' && "bg-yellow-500/20 text-yellow-300",
                                                item.severity === 'minor' && "bg-blue-500/20 text-blue-300"
                                            )}>
                                                {item.severity}
                                            </span>
                                        </div>
                                        <p className="text-sm text-white/80 italic mb-2">"{item.user_message}"</p>
                                        <div className="space-y-1 text-xs">
                                            <p><span className="text-red-400 font-bold">❌ Issue:</span> <span className="text-slate-300">{item.behavioral_flaw}</span></p>
                                            <p><span className="text-yellow-400 font-bold">🎯 Why:</span> <span className="text-slate-300">{item.cultural_mismatch}</span></p>
                                            {item.internal_thought && (
                                                <p><span className="text-pink-400 font-bold">💭 AI Internal Thought:</span> <span className="text-slate-300 italic">"{item.internal_thought}"</span></p>
                                            )}
                                            <p><span className="text-emerald-400 font-bold">✅ Better:</span> <span className="text-slate-300">{item.logic_repair}</span></p>
                                            {item.better_option_message && (
                                                <div className="mt-2 p-2 rounded bg-emerald-500/10 border border-emerald-500/20">
                                                    <span className="text-[10px] uppercase font-bold text-emerald-400 block pb-1">Gold Standard Phrasing</span>
                                                    <span className="text-sm font-medium text-emerald-200">"{item.better_option_message}"</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Grammar Analysis (NEW) */}
                    {report.grammar_analysis && (
                        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                            <div className="flex items-center gap-2 mb-3">
                                <BookOpen size={16} className="text-blue-400" />
                                <span className="text-sm font-bold text-blue-300">Linguistic Diagnostics</span>
                                <span className="text-xs text-blue-400/60 ml-auto">Grade: {report.grammar_analysis.overall_quality}</span>
                            </div>

                            {/* Common Errors */}
                            {report.grammar_analysis.common_errors?.length > 0 && (
                                <div className="mb-3">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Pattern Failures:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {report.grammar_analysis.common_errors.map((err, i) => (
                                            <span key={i} className="text-xs px-2 py-1 bg-blue-500/20 text-blue-200 rounded-md border border-blue-500/30">
                                                {err}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Specific Tips */}
                            {report.grammar_analysis.tips?.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-slate-400 uppercase">Corrections:</p>
                                    {report.grammar_analysis.tips.map((tip, i) => (
                                        <div key={i} className="p-2 rounded bg-bg-elevated text-xs">
                                            <div className="flex items-start gap-2">
                                                <XCircle size={12} className="text-red-400 mt-0.5" />
                                                <span className="text-slate-400 line-through decoration-red-500/50">{tip.error}</span>
                                            </div>
                                            <div className="flex items-start gap-2 mt-1">
                                                <CheckCircle size={12} className="text-emerald-400 mt-0.5" />
                                                <span className="text-emerald-300 font-medium">{tip.correction}</span>
                                            </div>
                                            <p className="mt-1 ml-5 text-[10px] text-slate-500 italic">{tip.reason}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Communication Patterns */}
                    {report.persona_sync.failure_patterns.length > 0 && (
                        <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                            <div className="flex items-center gap-2 mb-3">
                                <MessageCircle size={16} className="text-yellow-400" />
                                <span className="text-sm font-bold text-yellow-300">Persona Slip-Ups</span>
                            </div>
                            <div className="space-y-2">
                                {report.persona_sync.failure_patterns.slice(0, 3).map((pattern, i) => (
                                    <div key={i} className="flex items-start gap-2 text-sm">
                                        <TrendingDown size={14} className="text-yellow-400 mt-0.5 shrink-0" />
                                        <span className="text-slate-300">{pattern}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* What Worked */}
                    {report.influence_index.filter(i => i.was_effective).length > 0 && (
                        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                            <div className="flex items-center gap-2 mb-3">
                                <Sparkles size={16} className="text-emerald-400" />
                                <span className="text-sm font-bold text-emerald-300">What Worked</span>
                            </div>
                            <div className="space-y-2">
                                {report.influence_index.filter(i => i.was_effective).slice(0, 3).map((item, i) => (
                                    <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-bg-elevated">
                                        <span className="text-lg font-bold text-emerald-400">{item.impact_score}</span>
                                        <div className="flex-1">
                                            <span className="text-sm text-white font-medium">{item.cheat_code}</span>
                                            <p className="text-xs text-slate-400">Turn {item.turn_used} → {item.ai_reaction}</p>
                                        </div>
                                        <CheckCircle size={14} className="text-emerald-400" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Next Steps */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-emerald-500/10 border border-purple-500/20">
                        <div className="flex items-center gap-2 mb-2">
                            <BookOpen size={16} className="text-purple-400" />
                            <span className="text-sm font-bold text-white">Next Steps</span>
                        </div>
                        <p className="text-sm text-white/80 mb-3">{report.real_life_transfer.key_takeaway}</p>
                        <div className="p-3 rounded-lg bg-bg-elevated flex items-center gap-3">
                            <TrendingUp size={16} className="text-emerald-400 shrink-0" />
                            <div>
                                <p className="text-sm text-white">{report.real_life_transfer.actionable_drill}</p>
                                <p className="text-xs text-slate-500">{report.real_life_transfer.recommended_study_time_minutes} min practice suggested</p>
                            </div>
                        </div>
                        {report.real_life_transfer.related_cheat_codes.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1">
                                {report.real_life_transfer.related_cheat_codes.slice(0, 4).map((code, i) => (
                                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10">
                                        {code}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-border-default bg-bg-elevated flex justify-between items-center">
                    <button
                        onClick={onClose}
                        className="px-5 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all font-medium"
                    >
                        Close
                    </button>
                    {onRetry && (
                        <button
                            onClick={onRetry}
                            className="px-5 py-2 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold flex items-center gap-2 transition-all"
                        >
                            <RotateCcw size={16} />
                            Try Again
                        </button>
                    )}
                </div>
            </motion.div >
        </div >
    );
};

export default BehavioralForensicReportView;
