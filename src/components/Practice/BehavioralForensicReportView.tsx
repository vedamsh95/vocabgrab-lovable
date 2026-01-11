// BehavioralForensicReportView - Comprehensive post-session analysis UI
// Shows: Grade, Persona Sync, Aggression Heatmap, Forensic Analysis, Influence Index

import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import {
    Target, TrendingDown, TrendingUp, AlertTriangle,
    CheckCircle, XCircle, Zap, BookOpen, ArrowRight, RotateCcw,
    Activity, User, MessageCircle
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
            default: return Target;
        }
    };

    const OutcomeIcon = getOutcomeIcon(report.psychological_arc.mission_outcome);

    // Calculate max values for heatmap scaling
    const maxAggression = Math.max(...report.psychological_arc.turns.map(t => t.aggression), 10);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg overflow-y-auto">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-5xl glass-panel rounded-3xl border border-white/10 overflow-hidden my-4 max-h-[90vh] flex flex-col"
            >
                {/* Header with Grade */}
                <div className="relative p-8 border-b border-white/5 bg-gradient-to-r from-purple-500/10 via-transparent to-emerald-500/10 overflow-hidden">
                    {/* Large Grade Display */}
                    <div className="flex items-center gap-8">
                        <div className={clsx(
                            "w-28 h-28 rounded-2xl flex items-center justify-center text-5xl font-black text-white shadow-2xl bg-gradient-to-br",
                            getGradeColor(report.grade.letter)
                        )}>
                            {report.grade.letter}
                        </div>
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-white mb-1">{report.grade.title}</h2>
                            <div className="flex items-center gap-4 text-slate-400">
                                <span className="font-mono text-lg">{report.grade.score}/100</span>
                                <span className="text-slate-600">•</span>
                                <div className="flex items-center gap-1.5">
                                    <OutcomeIcon size={16} className={clsx(
                                        report.psychological_arc.mission_outcome === 'success' && 'text-emerald-400',
                                        report.psychological_arc.mission_outcome === 'stalled' && 'text-yellow-400',
                                        report.psychological_arc.mission_outcome === 'failure' && 'text-red-400'
                                    )} />
                                    <span className="capitalize">{report.psychological_arc.mission_outcome}</span>
                                </div>
                            </div>
                            <p className="text-sm text-slate-500 mt-2">
                                {report.psychological_arc.outcome_explanation}
                            </p>
                        </div>
                    </div>

                    {/* Persona Badge */}
                    <div className="absolute top-6 right-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                        <User size={14} className="text-purple-400" />
                        <span className="text-xs text-slate-300">{report.persona_sync.selected_ego.icon} {report.persona_sync.selected_ego.name}</span>
                    </div>
                </div>

                {/* Main Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {/* Row 1: Persona Sync & Goal Progress */}
                    <div className="grid grid-cols-2 gap-6">
                        {/* Persona Sync Gauge */}
                        <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <User size={14} /> Persona Sync
                            </h3>
                            <div className="flex items-center gap-6">
                                {/* Circular Progress */}
                                <div className="relative w-20 h-20">
                                    <svg className="w-20 h-20 -rotate-90">
                                        <circle cx="40" cy="40" r="35" stroke="rgba(255,255,255,0.1)" strokeWidth="6" fill="none" />
                                        <circle
                                            cx="40" cy="40" r="35"
                                            stroke="url(#personaSyncGradient)"
                                            strokeWidth="6"
                                            fill="none"
                                            strokeLinecap="round"
                                            strokeDasharray={`${(report.persona_sync.authenticity_score / 100) * 220} 220`}
                                        />
                                        <defs>
                                            <linearGradient id="personaSyncGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#a855f7" />
                                                <stop offset="100%" stopColor="#10b981" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-xl font-bold text-white">{report.persona_sync.authenticity_score}%</span>
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        {report.persona_sync.consistency_trend === 'stable' && <TrendingUp className="text-emerald-400" size={16} />}
                                        {report.persona_sync.consistency_trend === 'declining' && <TrendingDown className="text-red-400" size={16} />}
                                        {report.persona_sync.consistency_trend === 'improved' && <TrendingUp className="text-blue-400" size={16} />}
                                        <span className="text-sm text-slate-300 capitalize">{report.persona_sync.consistency_trend}</span>
                                    </div>
                                    {report.persona_sync.mask_failure_points.length > 0 && (
                                        <p className="text-xs text-red-400">
                                            Persona cracked at: {report.persona_sync.mask_failure_points.map(t => `Turn ${t}`).join(', ')}
                                        </p>
                                    )}
                                </div>
                            </div>
                            {/* Failure Patterns */}
                            {report.persona_sync.failure_patterns.length > 0 && (
                                <div className="mt-4 space-y-1">
                                    {report.persona_sync.failure_patterns.map((pattern, i) => (
                                        <p key={i} className="text-xs text-slate-500 flex items-start gap-1">
                                            <AlertTriangle size={10} className="text-yellow-400 mt-0.5 shrink-0" />
                                            {pattern}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Goal Progress */}
                        <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <Target size={14} /> Mission Progress
                            </h3>
                            <div className="mb-4">
                                <div className="flex justify-between text-xs text-slate-400 mb-1">
                                    <span>Closeness to Goal</span>
                                    <span className="font-mono">{report.psychological_arc.closeness_to_goal}%</span>
                                </div>
                                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${report.psychological_arc.closeness_to_goal}%` }}
                                        transition={{ duration: 1, delay: 0.5 }}
                                        className={clsx(
                                            "h-full rounded-full",
                                            report.psychological_arc.closeness_to_goal >= 80 && "bg-gradient-to-r from-emerald-500 to-teal-400",
                                            report.psychological_arc.closeness_to_goal >= 50 && report.psychological_arc.closeness_to_goal < 80 && "bg-gradient-to-r from-yellow-500 to-orange-400",
                                            report.psychological_arc.closeness_to_goal < 50 && "bg-gradient-to-r from-red-500 to-rose-400"
                                        )}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                                    <div className="text-lg font-bold text-red-400">{report.psychological_arc.peak_aggression_turn}</div>
                                    <div className="text-[10px] text-red-300/70 uppercase">Peak Crisis</div>
                                </div>
                                {report.psychological_arc.recovery_turn && (
                                    <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                        <div className="text-lg font-bold text-emerald-400">{report.psychological_arc.recovery_turn}</div>
                                        <div className="text-[10px] text-emerald-300/70 uppercase">Recovery</div>
                                    </div>
                                )}
                                <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                                    <div className="text-lg font-bold text-purple-400">{report.psychological_arc.turns.length}</div>
                                    <div className="text-[10px] text-purple-300/70 uppercase">Total Turns</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Row 2: Aggression Heatmap */}
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Activity size={14} /> Social Temperature Graph
                        </h3>
                        <div className="relative h-32">
                            {/* Y-Axis Labels */}
                            <div className="absolute left-0 top-0 bottom-0 w-8 flex flex-col justify-between text-[10px] text-slate-500">
                                <span>Hostile</span>
                                <span>Neutral</span>
                                <span>Friendly</span>
                            </div>

                            {/* Chart Area */}
                            <div className="ml-10 h-full relative">
                                {/* Grid Lines */}
                                <div className="absolute inset-0 flex flex-col justify-between">
                                    <div className="border-b border-white/5" />
                                    <div className="border-b border-dashed border-white/10" />
                                    <div className="border-b border-white/5" />
                                </div>

                                {/* SVG Line Chart */}
                                <svg className="w-full h-full" preserveAspectRatio="none">
                                    <defs>
                                        <linearGradient id="aggressionGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                            <stop offset="0%" stopColor="rgba(239,68,68,0.3)" />
                                            <stop offset="100%" stopColor="rgba(239,68,68,0)" />
                                        </linearGradient>
                                    </defs>

                                    {/* Area Fill */}
                                    <path
                                        d={`
                                            M 0 ${128 - (report.psychological_arc.turns[0]?.aggression || 5) / maxAggression * 128}
                                            ${report.psychological_arc.turns.map((t, i) => {
                                            const x = (i / (report.psychological_arc.turns.length - 1 || 1)) * 100;
                                            const y = 128 - (t.aggression / maxAggression) * 128;
                                            return `L ${x}% ${y}`;
                                        }).join(' ')}
                                            L 100% 128 L 0 128 Z
                                        `}
                                        fill="url(#aggressionGradient)"
                                    />

                                    {/* Line */}
                                    <path
                                        d={`
                                            M 0 ${128 - (report.psychological_arc.turns[0]?.aggression || 5) / maxAggression * 128}
                                            ${report.psychological_arc.turns.map((t, i) => {
                                            const x = (i / (report.psychological_arc.turns.length - 1 || 1)) * 100;
                                            const y = 128 - (t.aggression / maxAggression) * 128;
                                            return `L ${x}% ${y}`;
                                        }).join(' ')}
                                        `}
                                        fill="none"
                                        stroke="#ef4444"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />

                                    {/* Data Points */}
                                    {report.psychological_arc.turns.map((t, i) => {
                                        const x = (i / (report.psychological_arc.turns.length - 1 || 1)) * 100;
                                        const y = 128 - (t.aggression / maxAggression) * 128;
                                        const isPeak = t.turn === report.psychological_arc.peak_aggression_turn;
                                        const isRecovery = t.turn === report.psychological_arc.recovery_turn;

                                        return (
                                            <circle
                                                key={i}
                                                cx={`${x}%`}
                                                cy={y}
                                                r={isPeak || isRecovery ? 6 : 4}
                                                fill={isPeak ? '#ef4444' : isRecovery ? '#10b981' : '#fff'}
                                                stroke={isPeak ? '#fca5a5' : isRecovery ? '#6ee7b7' : 'transparent'}
                                                strokeWidth="2"
                                            />
                                        );
                                    })}
                                </svg>
                            </div>
                        </div>

                        {/* X-Axis Labels */}
                        <div className="ml-10 flex justify-between text-[10px] text-slate-500 mt-2">
                            {report.psychological_arc.turns.map((t, i) => (
                                <span key={i} className={clsx(
                                    t.turn === report.psychological_arc.peak_aggression_turn && 'text-red-400 font-bold',
                                    t.turn === report.psychological_arc.recovery_turn && 'text-emerald-400 font-bold'
                                )}>
                                    T{t.turn}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Row 3: Forensic Analysis */}
                    {report.forensic_analysis.length > 0 && (
                        <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <MessageCircle size={14} /> Critical Moments Analysis
                            </h3>
                            <div className="space-y-3">
                                {report.forensic_analysis.map((item, i) => (
                                    <div
                                        key={i}
                                        className={clsx(
                                            "p-4 rounded-xl border",
                                            item.severity === 'critical' && "bg-red-500/10 border-red-500/30",
                                            item.severity === 'moderate' && "bg-yellow-500/10 border-yellow-500/30",
                                            item.severity === 'minor' && "bg-blue-500/10 border-blue-500/30"
                                        )}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <span className="text-xs font-mono text-slate-500">Turn {item.turn_number}</span>
                                            <span className={clsx(
                                                "text-[10px] uppercase font-bold px-2 py-0.5 rounded-full",
                                                item.severity === 'critical' && "bg-red-500/20 text-red-300",
                                                item.severity === 'moderate' && "bg-yellow-500/20 text-yellow-300",
                                                item.severity === 'minor' && "bg-blue-500/20 text-blue-300"
                                            )}>
                                                {item.severity}
                                            </span>
                                        </div>
                                        <p className="text-sm text-white/80 italic mb-2">"{item.user_message}"</p>
                                        <div className="space-y-1 text-xs">
                                            <p><span className="text-red-400 font-bold">Flaw:</span> <span className="text-slate-300">{item.behavioral_flaw}</span></p>
                                            <p><span className="text-yellow-400 font-bold">Cultural Issue:</span> <span className="text-slate-300">{item.cultural_mismatch}</span></p>
                                            <p><span className="text-emerald-400 font-bold">Fix:</span> <span className="text-slate-300">{item.logic_repair}</span></p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Row 4: Influence Index & Next Steps */}
                    <div className="grid grid-cols-2 gap-6">
                        {/* Influence Index */}
                        {report.influence_index.length > 0 && (
                            <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Zap size={14} /> What Worked
                                </h3>
                                <div className="space-y-2">
                                    {report.influence_index.map((item, i) => (
                                        <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-black/20">
                                            <div className={clsx(
                                                "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold",
                                                item.was_effective ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                                            )}>
                                                {item.impact_score}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-white font-medium truncate">{item.cheat_code}</p>
                                                <p className="text-[10px] text-slate-500">Turn {item.turn_used} • {item.ai_reaction}</p>
                                            </div>
                                            {item.was_effective ? (
                                                <CheckCircle size={14} className="text-emerald-400" />
                                            ) : (
                                                <XCircle size={14} className="text-red-400" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Next Steps */}
                        <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-500/10 to-emerald-500/10 border border-purple-500/20">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <BookOpen size={14} /> Real-Life Transfer
                            </h3>
                            <p className="text-sm text-white/90 mb-4 leading-relaxed">
                                {report.real_life_transfer.key_takeaway}
                            </p>
                            <div className="p-3 rounded-xl bg-black/30 border border-white/10 flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-purple-500/20">
                                    <BookOpen size={16} className="text-purple-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-white font-medium">{report.real_life_transfer.actionable_drill}</p>
                                    <p className="text-[10px] text-slate-500">{report.real_life_transfer.recommended_study_time_minutes} min recommended</p>
                                </div>
                                <ArrowRight size={16} className="text-purple-400" />
                            </div>
                            {report.real_life_transfer.related_cheat_codes.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-1">
                                    {report.real_life_transfer.related_cheat_codes.map((code, i) => (
                                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10">
                                            {code}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-white/5 bg-black/20 flex justify-between items-center">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all font-medium"
                    >
                        Close
                    </button>
                    {onRetry && (
                        <button
                            onClick={onRetry}
                            className="px-6 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold flex items-center gap-2 transition-all"
                        >
                            <RotateCcw size={16} />
                            Retry Mission
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default BehavioralForensicReportView;
