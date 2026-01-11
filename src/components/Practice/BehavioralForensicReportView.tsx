// BehavioralForensicReportView - Concise post-session analysis with gradient scores
// Shows: Grade, Score Cards (gradient bars), Key Moments, Grammar, Next Steps

import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import {
    CheckCircle, XCircle, RotateCcw, User, MessageCircle, BookOpen,
    TrendingUp, TrendingDown, AlertTriangle, Sparkles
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

    // Get top critical moment (if any)
    const criticalMoment = report.forensic_analysis.find(f => f.severity === 'critical') || report.forensic_analysis[0];

    // Gradient bar component
    const ScoreBar = ({ score, label, description, color }: { score: number; label: string; description: string; color: string }) => (
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-white">{label}</span>
                <span className={clsx("text-xl font-black", color)}>{score}/10</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-2">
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
            <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-4xl glass-panel rounded-3xl border border-white/10 overflow-hidden max-h-[85vh] flex flex-col"
            >
                {/* Compact Header with Grade */}
                <div className="p-6 border-b border-white/5 bg-gradient-to-r from-purple-500/10 via-transparent to-emerald-500/10">
                    <div className="flex items-center gap-6">
                        {/* Grade Badge */}
                        <div className={clsx(
                            "w-20 h-20 rounded-2xl flex items-center justify-center text-4xl font-black text-white shadow-xl bg-gradient-to-br shrink-0",
                            getGradeColor(report.grade.letter)
                        )}>
                            {report.grade.letter}
                        </div>
                        {/* Title & Summary */}
                        <div className="flex-1 min-w-0">
                            <h2 className="text-xl font-bold text-white mb-1">{report.grade.title}</h2>
                            <div className="flex items-center gap-3 text-sm text-slate-400">
                                <span className="font-mono">{report.grade.score}/100</span>
                                <span className="text-slate-600">•</span>
                                <div className="flex items-center gap-1.5">
                                    <OutcomeIcon size={14} className={clsx(
                                        report.psychological_arc.mission_outcome === 'success' && 'text-emerald-400',
                                        report.psychological_arc.mission_outcome === 'stalled' && 'text-yellow-400',
                                        report.psychological_arc.mission_outcome === 'failure' && 'text-red-400'
                                    )} />
                                    <span className="capitalize">{report.psychological_arc.mission_outcome}</span>
                                </div>
                                <span className="text-slate-600">•</span>
                                <div className="flex items-center gap-1">
                                    <User size={12} className="text-purple-400" />
                                    <span>{report.persona_sync.selected_ego.icon} {report.persona_sync.selected_ego.name}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Score Cards Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <ScoreBar
                            score={personaScore}
                            label="Persona Authenticity"
                            description={report.persona_sync.consistency_trend === 'stable'
                                ? "Maintained character throughout the conversation."
                                : report.persona_sync.consistency_trend === 'improved'
                                    ? "Got better at staying in character over time."
                                    : `Broke character ${report.persona_sync.mask_failure_points.length} time(s).`}
                            color="text-purple-400"
                        />
                        <ScoreBar
                            score={influenceScore}
                            label="Goal Progress"
                            description={report.psychological_arc.outcome_explanation.slice(0, 80) + (report.psychological_arc.outcome_explanation.length > 80 ? '...' : '')}
                            color="text-emerald-400"
                        />
                        <ScoreBar
                            score={controlScore}
                            label="Situation Control"
                            description={controlScore >= 7
                                ? "Kept the AI calm and cooperative."
                                : controlScore >= 4
                                    ? "Some tension but mostly manageable."
                                    : "Triggered significant resistance from the AI."}
                            color="text-blue-400"
                        />
                        <ScoreBar
                            score={Math.min(10, report.influence_index.filter(i => i.was_effective).length * 2 + 4)}
                            label="Tactics Effectiveness"
                            description={report.influence_index.filter(i => i.was_effective).length > 0
                                ? `${report.influence_index.filter(i => i.was_effective).length} of ${report.influence_index.length} power moves landed.`
                                : "No advanced tactics used this session."}
                            color="text-amber-400"
                        />
                    </div>

                    {/* Key Moment (if any critical issues) */}
                    {criticalMoment && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                            <div className="flex items-center gap-2 mb-2">
                                <AlertTriangle size={16} className="text-red-400" />
                                <span className="text-sm font-bold text-red-300">Critical Moment (Turn {criticalMoment.turn_number})</span>
                            </div>
                            <p className="text-sm text-white/80 italic mb-2">"{criticalMoment.user_message}"</p>
                            <div className="text-xs text-slate-300 space-y-1">
                                <p><span className="text-red-400 font-bold">Issue:</span> {criticalMoment.behavioral_flaw}</p>
                                <p><span className="text-emerald-400 font-bold">Fix:</span> {criticalMoment.logic_repair}</p>
                            </div>
                        </div>
                    )}

                    {/* Grammar Highlights (simulated from persona failures) */}
                    {report.persona_sync.failure_patterns.length > 0 && (
                        <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                            <div className="flex items-center gap-2 mb-3">
                                <MessageCircle size={16} className="text-yellow-400" />
                                <span className="text-sm font-bold text-yellow-300">Communication Patterns</span>
                            </div>
                            <div className="space-y-2">
                                {report.persona_sync.failure_patterns.slice(0, 2).map((pattern, i) => (
                                    <div key={i} className="flex items-start gap-2 text-xs">
                                        <TrendingDown size={12} className="text-yellow-400 mt-0.5 shrink-0" />
                                        <span className="text-slate-300">{pattern}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* What Worked (if any) */}
                    {report.influence_index.filter(i => i.was_effective).length > 0 && (
                        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                            <div className="flex items-center gap-2 mb-3">
                                <Sparkles size={16} className="text-emerald-400" />
                                <span className="text-sm font-bold text-emerald-300">What Worked</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {report.influence_index.filter(i => i.was_effective).slice(0, 3).map((item, i) => (
                                    <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/30 border border-emerald-500/20">
                                        <span className="text-sm font-bold text-emerald-400">{item.impact_score}</span>
                                        <span className="text-xs text-slate-300">{item.cheat_code}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Next Steps (Compact) */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-emerald-500/10 border border-purple-500/20">
                        <div className="flex items-center gap-2 mb-2">
                            <BookOpen size={16} className="text-purple-400" />
                            <span className="text-sm font-bold text-white">Next Steps</span>
                        </div>
                        <p className="text-sm text-white/80 mb-2">{report.real_life_transfer.key_takeaway}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                            <TrendingUp size={12} className="text-emerald-400" />
                            <span>{report.real_life_transfer.actionable_drill}</span>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-white/5 bg-black/20 flex justify-between items-center">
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
            </motion.div>
        </div>
    );
};

export default BehavioralForensicReportView;
