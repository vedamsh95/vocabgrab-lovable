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
            // Responsive padding and full height to fit container
            "h-full flex flex-col p-3 sm:p-4",
            cardGradient
        )}>
            {/* Decorative glow effect */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

            {/* Header - More compact */}
            <div className="relative flex items-center justify-between mb-4 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <span className="text-3xl sm:text-4xl drop-shadow-lg">{icon}</span>
                    <span className="text-xs sm:text-sm font-black uppercase tracking-widest text-white/90">
                        {title}
                    </span>
                </div>
                {audioText && (
                    <button
                        onClick={handleAudio}
                        className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition-all hover:scale-110 active:scale-95"
                    >
                        <Volume2 size={20} className="text-white" />
                    </button>
                )}
            </div>

            {/* Content - Centered with flex-1 */}
            <div className="relative flex flex-col items-center justify-center flex-1 min-h-0 overflow-y-auto no-scrollbar">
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
// TAP TO REVEAL BUTTON - More compact
// ==========================================

export const TapToReveal: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
    <button
        onClick={(e) => { e.stopPropagation(); onClick?.(); }}
        className={clsx(
            "mt-4 px-6 py-3 rounded-xl",
            "bg-white/15 hover:bg-white/25 backdrop-blur-sm",
            "text-white text-base font-semibold",
            "transition-all hover:scale-105 active:scale-95",
            "border border-white/20",
            "animate-pulse"
        )}
    >
        👆 Tap to reveal
    </button>
);

// ==========================================
// ANSWER BUTTON - Compact but touchable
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
                // Base - Compact touch target
                "w-full px-4 py-3 rounded-xl text-left font-semibold transition-all",
                "border flex items-center gap-3",
                "text-sm sm:text-base",
                "min-h-[44px]",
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
                    "flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold",
                    isSelected
                        ? isCorrect
                            ? "bg-emerald-400 text-emerald-900"
                            : "bg-red-400 text-red-900"
                        : "bg-white/20 text-white"
                )}>
                    {letters[index]}
                </span>
            )}
            <span className="flex-1 leading-tight">{label}</span>
            {/* Result icon */}
            {isSelected && (
                <span className="flex-shrink-0">
                    {isCorrect ? (
                        <Check size={20} className="text-emerald-400" />
                    ) : (
                        <X size={20} className="text-red-400" />
                    )}
                </span>
            )}
        </button>
    );
};

// ==========================================
// MAIN CONTENT TEXT - Auto-scaling
// ==========================================

// Helper to extract text length from React children
const getTextLength = (children: React.ReactNode): number => {
    if (!children) return 0;
    if (typeof children === 'string') return children.length;
    if (typeof children === 'number') return children.toString().length;
    if (Array.isArray(children)) return children.reduce((acc, child) => acc + getTextLength(child), 0);
    // Cast to access props safely
    if (React.isValidElement(children)) {
        const props = children.props as { children?: React.ReactNode };
        if (props.children) return getTextLength(props.children);
    }
    return 0;
};

interface MainContentProps {
    children: React.ReactNode;
    size?: 'normal' | 'large' | 'xl';
}

export const MainContent: React.FC<MainContentProps> = ({ children, size: manualSize }) => {
    // Determine size based on content length
    let sizeClass = "text-xl sm:text-2xl"; // SAFER DEFAULT (Compact)

    if (!manualSize) {
        const length = getTextLength(children);

        if (length === 0) {
            // Fallback if no text found but content exists
            sizeClass = "text-xl sm:text-2xl";
        } else if (length < 20) {
            // Very short: Huge
            sizeClass = "text-3xl sm:text-4xl md:text-5xl";
        } else if (length < 60) {
            // Short: Large
            sizeClass = "text-2xl sm:text-3xl md:text-4xl";
        } else if (length < 120) {
            // Medium: Normal
            sizeClass = "text-xl sm:text-2xl md:text-3xl";
        } else if (length < 200) {
            // Long: Compact
            sizeClass = "text-lg sm:text-xl";
        } else {
            // Very Long: Small
            sizeClass = "text-base sm:text-lg";
        }
    } else {
        // Manual override
        if (manualSize === 'xl') sizeClass = "text-3xl sm:text-4xl md:text-5xl";
        if (manualSize === 'large') sizeClass = "text-2xl sm:text-3xl md:text-4xl";
        if (manualSize === 'normal') sizeClass = "text-xl sm:text-2xl";
    }

    return (
        <div className={clsx(
            "text-center font-bold text-white leading-tight break-words max-w-full overflow-hidden line-clamp-5",
            sizeClass
        )}>
            {children}
        </div>
    );
};

// ==========================================
// SUBTEXT - Supporting info
// ==========================================

interface SubtextProps {
    children: React.ReactNode;
}

export const Subtext: React.FC<SubtextProps> = ({ children }) => (
    <p className="text-sm sm:text-base text-white/60 text-center mt-2 font-medium">
        {children}
    </p>
);

// ==========================================
// ANSWER REVEAL - Clear feedback
// ==========================================

interface AnswerRevealProps {
    answer: string;
    tip?: string;
    isCorrect?: boolean;
}

export const AnswerReveal: React.FC<AnswerRevealProps> = ({ answer, tip, isCorrect }) => (
    <div className="text-center space-y-3">
        <div className={clsx(
            "text-xl sm:text-2xl font-bold",
            isCorrect === true && "text-emerald-300",
            isCorrect === false && "text-red-300",
            isCorrect === undefined && "text-white"
        )}>
            {answer}
        </div>
        {tip && (
            <div className="px-3 py-2 rounded-lg bg-white/10 text-white/70 text-sm max-w-md mx-auto">
                💡 {tip}
            </div>
        )}
    </div>
);
