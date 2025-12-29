// Shared Card Base Component

import React from 'react';
import { clsx } from 'clsx';
import { Volume2 } from 'lucide-react';

interface CardBaseProps {
    icon: string;
    title: string;
    gradient: string;
    children: React.ReactNode;
    onAudioClick?: () => void;
    audioText?: string;
}

export const CardBase: React.FC<CardBaseProps> = ({
    icon,
    title,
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

    return (
        <div className={clsx(
            "relative rounded-3xl overflow-hidden",
            "bg-gradient-to-br border border-white/10",
            "shadow-2xl shadow-black/50",
            "min-h-[400px] p-6",
            gradient
        )}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">{icon}</span>
                    <span className="text-xs font-bold uppercase tracking-widest text-white/70">
                        {title}
                    </span>
                </div>
                {audioText && (
                    <button
                        onClick={handleAudio}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                    >
                        <Volume2 size={18} className="text-white/70" />
                    </button>
                )}
            </div>

            {/* Content */}
            <div className="flex flex-col items-center justify-center min-h-[280px]">
                {children}
            </div>
        </div>
    );
};

// Reveal Animation Wrapper
interface RevealWrapperProps {
    isRevealed: boolean;
    children: React.ReactNode;
}

export const RevealWrapper: React.FC<RevealWrapperProps> = ({ isRevealed, children }) => (
    <div className={clsx(
        "transition-all duration-500 ease-out",
        isRevealed
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-4 pointer-events-none"
    )}>
        {children}
    </div>
);

// Tap to Reveal Button
export const TapToReveal: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
    <button
        onClick={(e) => { e.stopPropagation(); onClick?.(); }}
        className="mt-6 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white/70 text-sm font-medium transition-all animate-pulse"
    >
        Tap to reveal
    </button>
);

// Answer Button
interface AnswerButtonProps {
    label: string;
    isCorrect?: boolean;
    isSelected?: boolean;
    onClick: () => void;
    disabled?: boolean;
}

export const AnswerButton: React.FC<AnswerButtonProps> = ({
    label,
    isCorrect,
    isSelected,
    onClick,
    disabled
}) => (
    <button
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        disabled={disabled}
        className={clsx(
            "w-full px-4 py-3 rounded-xl text-left font-medium transition-all",
            "border-2",
            isSelected
                ? isCorrect
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                    : "bg-red-500/20 border-red-500 text-red-300"
                : "bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20"
        )}
    >
        {label}
    </button>
);
