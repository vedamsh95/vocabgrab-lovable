import React, { useState } from 'react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface ClickableSentenceProps {
    sentence: string;
    patternIndices: number[];
    onVerify: (success: boolean) => void;
    isVerified?: boolean;
}

const ClickableSentence: React.FC<ClickableSentenceProps> = ({
    sentence,
    patternIndices = [],
    onVerify,
    isVerified = false
}) => {
    // Split by space to get tokens (naive tokenization for simple AI sentences)
    const tokens = sentence.split(' ');

    const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
    const [shake, setShake] = useState(false);

    const handleTokenClick = (index: number) => {
        if (isVerified) return;

        // Toggle selection
        const newSelection = selectedIndices.includes(index)
            ? selectedIndices.filter(i => i !== index)
            : [...selectedIndices, index];

        setSelectedIndices(newSelection);

        // Check if the current CLICK was correct (immediate feedback)
        if (!patternIndices.includes(index)) {
            // Wrong click -> Shake and remove
            setShake(true);
            setTimeout(() => setShake(false), 500);

            // Remove the wrong index from selection
            setSelectedIndices(prev => prev.filter(i => i !== index));
            return;
        }

        // Check for FULL completion (all pattern indices found)
        // We need to check if all unique patternIndices are present in newSelection
        const uniquePatterns = Array.from(new Set(patternIndices));
        const allFound = uniquePatterns.every(i => newSelection.includes(i));

        if (allFound) {
            onVerify(true);
        }
    };

    return (
        <motion.div
            className={clsx(
                "relative p-4 rounded-xl border transition-all duration-500",
                isVerified
                    ? "bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                    : shake
                        ? "bg-red-500/10 border-red-500/50"
                        : "bg-black/40 border-white/10 hover:border-white/20"
            )}
            animate={shake ? { x: [-5, 5, -5, 5, 0] } : {}}
            transition={{ duration: 0.4 }}
        >
            {/* Status Icon */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
                {isVerified && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-emerald-400 bg-emerald-500/20 p-1 rounded-full"
                    >
                        <Check size={16} strokeWidth={3} />
                    </motion.div>
                )}
            </div>

            <div className="flex flex-wrap gap-2 text-lg md:text-xl font-light leading-relaxed pr-8">
                {tokens.map((token, idx) => {
                    const isSelected = selectedIndices.includes(idx);
                    const isPattern = patternIndices.includes(idx);
                    const isRevealed = isVerified && isPattern;

                    return (
                        <button
                            key={idx}
                            onClick={() => handleTokenClick(idx)}
                            disabled={isVerified}
                            className={clsx(
                                "px-1.5 rounded transition-all duration-300 relative",
                                // Interactive States
                                !isVerified && !isSelected && "hover:bg-white/10 hover:text-white text-slate-300",
                                !isVerified && isSelected && "bg-emerald-500/20 text-emerald-300",
                                // Verified State
                                isRevealed && "bg-emerald-500 text-black font-bold shadow-lg scale-105",
                                isVerified && !isPattern && "text-slate-500 opacity-50"
                            )}
                        >
                            {token}
                        </button>
                    );
                })}
            </div>
        </motion.div>
    );
};

export default ClickableSentence;
