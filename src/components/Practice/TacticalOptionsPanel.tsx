// TacticalOptionsPanel - Shows 3 tactical response options after each AI turn
// One option per ego type: Diplomat, Crusader, Local

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { Shield, Sword, Home, ArrowRight, AlertTriangle, CheckCircle, Zap, XCircle } from 'lucide-react';
import type { TacticalOption, IntensityLevel, RiskLevel, TurnAnalysis } from '../../types/behavioral_forensics';

interface Props {
    options: TacticalOption[];
    onSelectOption: (option: TacticalOption) => void;
    isVisible: boolean;
    turnAnalysis?: TurnAnalysis | null;  // NEW: For showing what went wrong
}

const TacticalOptionsPanel: React.FC<Props> = ({ options, onSelectOption, isVisible, turnAnalysis }) => {
    if (!isVisible || options.length === 0) return null;

    const [isRevealed, setIsRevealed] = React.useState(false);

    // Reset reveal state when options change (new turn)
    React.useEffect(() => {
        setIsRevealed(false);
    }, [options]);

    const getEgoIcon = (egoType: string) => {
        switch (egoType) {
            case 'diplomat': return Shield;
            case 'crusader': return Sword;
            case 'local': return Home;
            default: return Zap;
        }
    };

    const getEgoColors = (egoType: string) => {
        switch (egoType) {
            case 'diplomat': return {
                bg: 'bg-blue-500/10',
                border: 'border-blue-500/30',
                hoverBorder: 'hover:border-blue-400/60',
                text: 'text-blue-400',
                accent: 'bg-blue-500/20'
            };
            case 'crusader': return {
                bg: 'bg-red-500/10',
                border: 'border-red-500/30',
                hoverBorder: 'hover:border-red-400/60',
                text: 'text-red-400',
                accent: 'bg-red-500/20'
            };
            case 'local': return {
                bg: 'bg-emerald-500/10',
                border: 'border-emerald-500/30',
                hoverBorder: 'hover:border-emerald-400/60',
                text: 'text-emerald-400',
                accent: 'bg-emerald-500/20'
            };
            default: return {
                bg: 'bg-purple-500/10',
                border: 'border-purple-500/30',
                hoverBorder: 'hover:border-purple-400/60',
                text: 'text-purple-400',
                accent: 'bg-purple-500/20'
            };
        }
    };

    const getIntensityBadge = (level: IntensityLevel) => {
        switch (level) {
            case 'low': return { label: 'Low', color: 'bg-blue-500/20 text-blue-300' };
            case 'medium': return { label: 'Med', color: 'bg-yellow-500/20 text-yellow-300' };
            case 'high': return { label: 'High', color: 'bg-red-500/20 text-red-300' };
        }
    };

    const getRiskBadge = (level: RiskLevel) => {
        switch (level) {
            case 'safe': return { label: 'Safe', icon: CheckCircle, color: 'text-emerald-400' };
            case 'medium': return { label: 'Risky', icon: AlertTriangle, color: 'text-yellow-400' };
            case 'risky': return { label: 'Danger', icon: AlertTriangle, color: 'text-red-400' };
        }
    };

    // Check if there's a failure to highlight
    const hasFailure = turnAnalysis?.persona_failure_type || (turnAnalysis?.influence_delta && turnAnalysis.influence_delta < 0);

    return (
        <div className="space-y-3">
            {/* What Went Wrong Section (NEW) */}
            {hasFailure && turnAnalysis && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/30"
                >
                    <div className="flex items-center gap-2 mb-1">
                        <XCircle size={14} className="text-red-400" />
                        <span className="text-xs font-bold text-red-300 uppercase tracking-wider">What Went Wrong</span>
                    </div>
                    <p className="text-sm text-red-200/90">
                        {turnAnalysis.persona_failure_reason || `Lost ${Math.abs(turnAnalysis.influence_delta || 0)} influence points this turn.`}
                    </p>
                    {turnAnalysis.persona_failure_type && (
                        <span className="mt-1 inline-block text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-300">
                            {turnAnalysis.persona_failure_type.replace('_', ' ')}
                        </span>
                    )}
                    {turnAnalysis.suggested_correction && (
                        <div className="mt-2 pt-2 border-t border-red-500/20">
                            <span className="text-[10px] uppercase font-bold text-red-300 block mb-0.5">Gold Standard Option:</span>
                            <span className="text-xs text-white italic">"{turnAnalysis.suggested_correction}"</span>
                        </div>
                    )}
                </motion.div>
            )
            }

            <div className="relative">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                        <Zap size={14} className="text-purple-400" />
                        Tactical Options
                    </h3>
                    <button
                        onClick={() => setIsRevealed(!isRevealed)}
                        className="text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-white transition-colors"
                    >
                        {isRevealed ? "Hide Options" : "Reveal Options"}
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {isRevealed ? (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-2 overflow-hidden"
                        >
                            {options.map((option, index) => {
                                const Icon = getEgoIcon(option.ego_type);
                                const colors = getEgoColors(option.ego_type);
                                const intensity = getIntensityBadge(option.intensity_level);
                                const risk = getRiskBadge(option.risk_level);
                                const RiskIcon = risk.icon;

                                return (
                                    <motion.button
                                        key={option.ego_type}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        onClick={() => onSelectOption(option)}
                                        className={clsx(
                                            "w-full group p-3 rounded-xl border text-left transition-all duration-200",
                                            colors.bg,
                                            colors.border,
                                            colors.hoverBorder,
                                            "hover:shadow-lg hover:scale-[1.01]"
                                        )}
                                    >
                                        {/* Header */}
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <div className={clsx("p-1.5 rounded-lg", colors.accent)}>
                                                    <Icon size={14} className={colors.text} />
                                                </div>
                                                <span className={clsx("font-bold text-sm", colors.text)}>
                                                    {option.label}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <span className={clsx("text-[10px] px-1.5 py-0.5 rounded-full font-bold", intensity.color)}>
                                                    {intensity.label}
                                                </span>
                                                <RiskIcon size={12} className={risk.color} />
                                            </div>
                                        </div>

                                        {/* Suggested Message */}
                                        <div className="p-2 rounded-lg bg-black/30 mb-2">
                                            <p className="text-sm text-white/90 font-medium italic">
                                                "{option.suggested_message}"
                                            </p>
                                        </div>

                                        {/* Description & Expected Reaction */}
                                        <p className="text-[11px] text-slate-400 mb-1">
                                            {option.description}
                                        </p>
                                        {option.expected_ai_reaction && (
                                            <p className="text-[10px] text-slate-500 flex items-center gap-1">
                                                <ArrowRight size={10} />
                                                {option.expected_ai_reaction}
                                            </p>
                                        )}

                                        {/* Linguistic Analysis (NEW) */}
                                        {option.linguistic_analysis && (
                                            <div className="mt-2 text-[10px] text-indigo-300 bg-indigo-500/10 p-1.5 rounded border border-indigo-500/20 italic">
                                                <span className="font-bold not-italic mr-1">💡 Analysis:</span>
                                                {option.linguistic_analysis}
                                            </div>
                                        )}

                                        {/* Use Button Indicator */}
                                        <div className="mt-2 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-[10px] uppercase tracking-wider font-bold text-white/50">
                                                Click to use →
                                            </span>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="relative rounded-xl overflow-hidden border border-white/5 bg-white/5 h-32 flex items-center justify-center group cursor-pointer"
                            onClick={() => setIsRevealed(true)}
                        >
                            {/* Frosted Glass Overlay */}
                            <div className="absolute inset-0 bg-white/5 backdrop-blur-md" />

                            {/* Content Hint (Blurred) */}
                            <div className="absolute inset-0 p-4 space-y-2 opacity-30 select-none pointer-events-none">
                                <div className="h-4 bg-white/20 rounded w-3/4" />
                                <div className="h-4 bg-white/10 rounded w-1/2" />
                            </div>

                            {/* Reveal Button */}
                            <div className="relative z-10 flex flex-col items-center gap-2 group-hover:scale-105 transition-transform">
                                <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
                                    <Zap size={20} className="text-white fill-current" />
                                </div>
                                <span className="text-xs font-bold text-white tracking-wider uppercase">Reveal Options</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default TacticalOptionsPanel;
