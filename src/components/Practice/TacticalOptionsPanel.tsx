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
                bg: 'bg-info/10',
                border: 'border-info/30',
                hoverBorder: 'hover:border-info/60',
                text: 'text-info',
                accent: 'bg-info/20'
            };
            case 'crusader': return {
                bg: 'bg-error/10',
                border: 'border-error/30',
                hoverBorder: 'hover:border-error/60',
                text: 'text-error',
                accent: 'bg-error/20'
            };
            case 'local': return {
                bg: 'bg-primary-muted',
                border: 'border-primary-border',
                hoverBorder: 'hover:border-primary/60',
                text: 'text-primary',
                accent: 'bg-primary/20'
            };
            default: return {
                bg: 'bg-roleplay/10',
                border: 'border-roleplay/30',
                hoverBorder: 'hover:border-roleplay/60',
                text: 'text-roleplay',
                accent: 'bg-roleplay/20'
            };
        }
    };

    const getIntensityBadge = (level: IntensityLevel) => {
        switch (level) {
            case 'low': return { label: 'Low', color: 'bg-info/20 text-info' };
            case 'medium': return { label: 'Med', color: 'bg-warning/20 text-warning' };
            case 'high': return { label: 'High', color: 'bg-error/20 text-error' };
            default: return { label: 'Low', color: 'bg-info/20 text-info' };
        }
    };

    const getRiskBadge = (level: RiskLevel) => {
        switch (level) {
            case 'safe': return { label: 'Safe', icon: CheckCircle, color: 'text-success' };
            case 'medium': return { label: 'Risky', icon: AlertTriangle, color: 'text-warning' };
            case 'risky': return { label: 'Danger', icon: AlertTriangle, color: 'text-error' };
            default: return { label: 'Safe', icon: CheckCircle, color: 'text-success' };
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
                    className="p-3 rounded-xl bg-error-muted border border-error-border"
                >
                    <div className="flex items-center gap-2 mb-1">
                        <XCircle size={14} className="text-error" />
                        <span className="text-xs font-bold text-error uppercase tracking-wider">What Went Wrong</span>
                    </div>
                    <p className="text-sm text-error/90">
                        {turnAnalysis.persona_failure_reason || `Lost ${Math.abs(turnAnalysis.influence_delta || 0)} influence points this turn.`}
                    </p>
                    {turnAnalysis.persona_failure_type && (
                        <span className="mt-1 inline-block text-[10px] px-2 py-0.5 rounded-full bg-error/20 text-error">
                            {turnAnalysis.persona_failure_type.replace('_', ' ')}
                        </span>
                    )}
                    {turnAnalysis.suggested_correction && (
                        <div className="mt-2 pt-2 border-t border-error/20">
                            <span className="text-[10px] uppercase font-bold text-error block mb-0.5">Gold Standard Option:</span>
                            <span className="text-xs text-text-primary italic">"{turnAnalysis.suggested_correction}"</span>
                        </div>
                    )}
                </motion.div>
            )
            }

            <div className="relative">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                        <Zap size={14} className="text-roleplay" />
                        Tactical Options
                    </h3>
                    <button
                        onClick={() => setIsRevealed(!isRevealed)}
                        className={clsx(
                            "w-9 h-5 rounded-full relative transition-colors duration-300 focus:outline-none",
                            isRevealed ? "bg-roleplay" : "bg-bg-elevated"
                        )}
                        title={isRevealed ? "Hide Options" : "Show Options"}
                    >
                        <motion.div
                            className="w-3 h-3 rounded-full bg-white absolute top-1 shadow-sm"
                            animate={{ left: isRevealed ? 20 : 4 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {isRevealed && (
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
                                const risk = getRiskBadge(option.risk_level) || { label: 'Unknown', icon: AlertTriangle, color: 'text-text-muted' };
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

                                        {/* Strategy Hint (The "Why") */}
                                        {option.strategy_hint && (
                                            <div className="mb-2 px-2 py-1.5 rounded-lg bg-bg-surface border border-border-default flex items-start gap-2">
                                                <Zap size={12} className="text-secondary mt-0.5 shrink-0" />
                                                <span className="text-xs text-text-secondary font-medium italic">
                                                    {option.strategy_hint}
                                                </span>
                                            </div>
                                        )}

                                        {/* Suggested Message (The "What") */}
                                        <div className="p-2 rounded-lg bg-bg-base/50 mb-2 border border-border-subtle group-hover:bg-bg-base transition-colors">
                                            <p className="text-sm text-text-primary/90 font-medium font-serif">
                                                "{option.suggested_message}"
                                            </p>
                                        </div>

                                        {/* Key Vocabulary (The "How") */}
                                        {option.key_vocabulary && option.key_vocabulary.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 mb-2">
                                                {option.key_vocabulary.map((word, i) => (
                                                    <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-md bg-accent/10 text-accent font-mono border border-accent/20">
                                                        {word}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        {option.expected_ai_reaction && (
                                            <p className="text-[10px] text-text-disabled flex items-center gap-1 mt-1">
                                                <ArrowRight size={10} />
                                                {option.expected_ai_reaction}
                                            </p>
                                        )}

                                        {option.linguistic_analysis && (
                                            <p className="text-[10px] text-text-muted mt-1 opacity-75">
                                                <span className="font-bold mr-1">Analysis:</span>
                                                {option.linguistic_analysis}
                                            </p>
                                        )}

                                        {/* Use Button Indicator */}
                                        <div className="mt-2 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-[10px] uppercase tracking-wider font-bold text-text-disabled">
                                                Click to use →
                                            </span>
                                        </div>
                                    </motion.button>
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
