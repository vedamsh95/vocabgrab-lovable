import React from 'react';
import { Volume2 } from 'lucide-react';
import { useTTS } from '../../hooks/useTTS';
import { clsx } from 'clsx';

interface TTSButtonProps {
    text: string;
    language?: string;
    variant?: 'male' | 'female' | 'neutral';
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    showLabel?: boolean;
}

const TTSButton: React.FC<TTSButtonProps> = ({
    text,
    language = 'English',
    variant = 'neutral',
    size = 'md',
    className,
    showLabel = false
}) => {
    const { speak } = useTTS();

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        speak(text, language, variant);
    };

    const sizeClasses = {
        sm: "p-1.5",
        md: "p-2",
        lg: "p-3"
    };

    const iconSizes = {
        sm: 14,
        md: 18,
        lg: 24
    };

    return (
        <button
            onClick={handleClick}
            className={clsx(
                "rounded-full bg-white/5 hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-400 transition-all border border-transparent hover:border-emerald-500/30 flex items-center gap-2",
                sizeClasses[size],
                className
            )}
            title="Play Audio"
        >
            <Volume2 size={iconSizes[size]} />
            {showLabel && <span className="text-xs font-bold uppercase tracking-wider">Play</span>}
        </button>
    );
};

export default TTSButton;
