import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { Check, X } from 'lucide-react';

interface ChoiceGroupProps {
    options: string[];
    correctAnswer: string;
    onComplete: (isCorrect: boolean) => void;
}

const ChoiceGroup: React.FC<ChoiceGroupProps> = ({ options, correctAnswer, onComplete }) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSelect = (option: string) => {
        if (isSubmitted) return;
        setSelected(option);
        setIsSubmitted(true);
        onComplete(option === correctAnswer);
    };

    return (
        <div className="flex flex-wrap gap-3 mt-4">
            {options.map((option, index) => {
                const isSelected = selected === option;
                const isCorrect = option === correctAnswer;

                // Determine state for styling
                let state = 'idle';
                if (isSubmitted) {
                    if (isCorrect) state = 'correct';
                    else if (isSelected && !isCorrect) state = 'incorrect';
                    else state = 'disabled';
                }

                return (
                    <motion.button
                        key={index}
                        onClick={() => handleSelect(option)}
                        disabled={isSubmitted}
                        whileHover={!isSubmitted ? { scale: 1.02 } : {}}
                        whileTap={!isSubmitted ? { scale: 0.98 } : {}}
                        className={clsx(
                            "px-4 py-2 rounded-xl border text-sm font-medium transition-all flex items-center gap-2",
                            state === 'idle' && "bg-bg-elevated border-border-default text-text-secondary hover:bg-white/10 hover:border-primary/30",
                            state === 'correct' && "bg-success-muted border-success text-success",
                            state === 'incorrect' && "bg-error-muted border-error text-error",
                            state === 'disabled' && "opacity-50 cursor-not-allowed border-transparent"
                        )}
                    >
                        {option}
                        {state === 'correct' && <Check className="w-4 h-4" />}
                        {state === 'incorrect' && <X className="w-4 h-4" />}
                    </motion.button>
                );
            })}

            {isSubmitted && (
                <button
                    onClick={() => {
                        setIsSubmitted(false);
                        setSelected(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-bg-elevated hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors flex items-center gap-2 text-sm"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12" />
                        <path d="M3 3v9h9" />
                    </svg>
                    Try Again
                </button>
            )}
        </div>
    );
};

export default ChoiceGroup;
