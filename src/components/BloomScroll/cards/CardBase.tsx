// Enhanced Card Base Component - Bold, Gradient, Responsive
// Design System: Larger typography, consistent colors, mobile-first

import React from 'react';
import { clsx } from 'clsx';
import { Volume2, Check, X } from 'lucide-react';

// ==========================================
// DESIGN SYSTEM - Color Palette
// ==========================================

// Card type to gradient mapping for visual distinction
export const CARD_GRADIENTS: Record<string, string> = {
    quick_recall: 'from-emerald-900/90 via-emerald-800/70 to-teal-900/90',
    fill_gap: 'from-blue-900/90 via-indigo-800/70 to-purple-900/90',
    battle_words: 'from-orange-900/90 via-amber-800/70 to-yellow-900/90',
    pro_tip: 'from-purple-900/90 via-violet-800/70 to-fuchsia-900/90',
    false_friend: 'from-red-900/90 via-rose-800/70 to-pink-900/90',
    spot_pattern: 'from-cyan-900/90 via-sky-800/70 to-blue-900/90',
    dialogue_slice: 'from-indigo-900/90 via-blue-800/70 to-cyan-900/90',
    culture_drop: 'from-amber-900/90 via-orange-800/70 to-rose-900/90',
    word_surgery: 'from-teal-900/90 via-emerald-800/70 to-green-900/90',
    say_it_right: 'from-pink-900/90 via-rose-800/70 to-red-900/90'
};

// Card type to accent color for highlights
export const CARD_ACCENTS: Record<string, string> = {
    quick_recall: 'emerald',
    fill_gap: 'blue',
    battle_words: 'amber',
    pro_tip: 'purple',
    false_friend: 'red',
    spot_pattern: 'cyan',
    dialogue_slice: 'indigo',
    culture_drop: 'orange',
    word_surgery: 'teal',
    say_it_right: 'pink'
};

// ==========================================
// CARD BASE COMPONENT
// ==========================================

interface CardBaseProps {
    icon: string;
    title: string;
    cardType?: string;
    gradient?: string;
    children: React.ReactNode;
    onAudioClick?: () => void;
    audioText?: string;
}

export const CardBase: React.FC<CardBaseProps> = ({
    icon,
    title,
    cardType = 'quick_recall',
    gradient,
    children,
    onAudioClick,
    audioText
}) => {
    const handleAudio = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (audioText && 'speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(audioText);
            speechSynthesis.speak(utterance);
        }
        onAudioClick?.();
    };

    const cardGradient = gradient || CARD_GRADIENTS[cardType] || CARD_GRADIENTS.quick_recall;

    return (
        <div className={clsx(
            // Base styling
            "relative rounded-3xl overflow-hidden",
            "bg-gradient-to-br border border-white/10",
            "shadow-2xl shadow-black/60",
            // Responsive padding and min-height
            "min-h-[420px] sm:min-h-[480px] p-5 sm:p-8",
            cardGradient
        )}>
            {/* Decorative glow effect */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

            {/* Header */}
            <div className="relative flex items-center justify-between mb-6 sm:mb-8">
                <div className="flex items-center gap-3">
                    <span className="text-4xl sm:text-5xl drop-shadow-lg">{icon}</span>
                    <span className="text-sm sm:text-base font-black uppercase tracking-widest text-white/90">
                        {title}
                    </span>
                </div>
                {audioText && (
                    <button
                        onClick={handleAudio}
                        className="p-3 rounded-full bg-white/15 hover:bg-white/25 transition-all hover:scale-110 active:scale-95"
                    >
                        <Volume2 size={22} className="text-white" />
                    </button>
                )}
            </div>

            {/* Content - Centered with larger area */}
            <div className="relative flex flex-col items-center justify-center min-h-[300px] sm:min-h-[340px]">
                {children}
            </div>
        </div>
    );
};

// ==========================================
// REVEAL ANIMATION WRAPPER
// ==========================================

interface RevealWrapperProps {
    isRevealed: boolean;
    children: React.ReactNode;
}

export const RevealWrapper: React.FC<RevealWrapperProps> = ({ isRevealed, children }) => (
    <div className={clsx(
        "transition-all duration-500 ease-out transform",
        isRevealed
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-6 scale-95 pointer-events-none"
    )}>
        {children}
    </div>
);

// ==========================================
// TAP TO REVEAL BUTTON - Larger, more prominent
// ==========================================

export const TapToReveal: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
    <button
        onClick={(e) => { e.stopPropagation(); onClick?.(); }}
        className={clsx(
            "mt-8 px-8 py-4 rounded-2xl",
            "bg-white/15 hover:bg-white/25 backdrop-blur-sm",
            "text-white text-lg sm:text-xl font-semibold",
            "transition-all hover:scale-105 active:scale-95",
            "border border-white/20",
            "animate-pulse"
        )}
    >
        👆 Tap to reveal
    </button>
);

// ==========================================
// ANSWER BUTTON - Larger touch target (44px+)
// ==========================================

interface AnswerButtonProps {
    label: string;
    isCorrect?: boolean;
    isSelected?: boolean;
    onClick: () => void;
    disabled?: boolean;
    index?: number;
}

export const AnswerButton: React.FC<AnswerButtonProps> = ({
    label,
    isCorrect,
    isSelected,
    onClick,
    disabled,
    index
}) => {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    return (
        <button
            onClick={(e) => { e.stopPropagation(); onClick(); }}
            disabled={disabled}
            className={clsx(
                // Base - Larger touch target (min 48px height)
                "w-full px-5 py-4 rounded-2xl text-left font-semibold transition-all",
                "border-2 flex items-center gap-4",
                "text-base sm:text-lg",
                "min-h-[52px]",
                // States
                isSelected
                    ? isCorrect
                        ? "bg-emerald-500/30 border-emerald-400 text-emerald-200 scale-[1.02]"
                        : "bg-red-500/30 border-red-400 text-red-200 shake-animation"
                    : "bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-white/30 hover:scale-[1.01]",
                // Disabled
                disabled && !isSelected && "opacity-50 cursor-not-allowed"
            )}
        >
            {/* Option letter badge */}
            {index !== undefined && (
                <span className={clsx(
                    "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold",
                    isSelected
                        ? isCorrect
                            ? "bg-emerald-400 text-emerald-900"
                            : "bg-red-400 text-red-900"
                        : "bg-white/20 text-white"
                )}>
                    {letters[index]}
                </span>
            )}
            <span className="flex-1">{label}</span>
            {/* Result icon */}
            {isSelected && (
                <span className="flex-shrink-0">
                    {isCorrect ? (
                        <Check size={24} className="text-emerald-400" />
                    ) : (
                        <X size={24} className="text-red-400" />
                    )}
                </span>
            )}
        </button>
    );
};

// ==========================================
// MAIN CONTENT TEXT - Large, bold, readable
// ==========================================

interface MainContentProps {
    children: React.ReactNode;
    size?: 'normal' | 'large' | 'xl';
}

export const MainContent: React.FC<MainContentProps> = ({ children, size = 'large' }) => (
    <div className={clsx(
        "text-center font-bold text-white leading-tight",
        size === 'normal' && "text-xl sm:text-2xl",
        size === 'large' && "text-2xl sm:text-3xl md:text-4xl",
        size === 'xl' && "text-3xl sm:text-4xl md:text-5xl"
    )}>
        {children}
    </div>
);

// ==========================================
// SUBTEXT - Supporting info
// ==========================================

interface SubtextProps {
    children: React.ReactNode;
}

export const Subtext: React.FC<SubtextProps> = ({ children }) => (
    <p className="text-base sm:text-lg text-white/60 text-center mt-3">
        {children}
    </p>
);

// ==========================================
// ANSWER REVEAL - Big, clear feedback
// ==========================================

interface AnswerRevealProps {
    answer: string;
    tip?: string;
    isCorrect?: boolean;
}

export const AnswerReveal: React.FC<AnswerRevealProps> = ({ answer, tip, isCorrect }) => (
    <div className="text-center space-y-4">
        <div className={clsx(
            "text-2xl sm:text-3xl md:text-4xl font-bold",
            isCorrect === true && "text-emerald-300",
            isCorrect === false && "text-red-300",
            isCorrect === undefined && "text-white"
        )}>
            {answer}
        </div>
        {tip && (
            <div className="px-4 py-3 rounded-xl bg-white/10 text-white/70 text-base sm:text-lg max-w-md mx-auto">
                💡 {tip}
            </div>
        )}
    </div>
);
