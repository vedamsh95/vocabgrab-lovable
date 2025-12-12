import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles } from 'lucide-react';

interface LogoProps {
    size?: 'small' | 'large' | 'medium';
    className?: string;
    showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = 'small', className = '', showText = true }) => {

    // Size config
    const config = {
        small: {
            icon: 24,
            text: 'text-xl',
            gap: 'gap-2',
            container: 'h-10'
        },
        medium: {
            icon: 32,
            text: 'text-2xl',
            gap: 'gap-3',
            container: 'h-14'
        },
        large: {
            icon: 48,
            text: 'text-4xl',
            gap: 'gap-4',
            container: 'h-20'
        }
    };

    const { icon: iconSize, text: textSize, gap, container } = config[size];

    return (
        <motion.div
            className={`flex items-center ${gap} ${container} ${className} select-none`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {/* Icon Container */}
            <div className="relative flex items-center justify-center">
                <div className={`absolute inset-0 bg-emerald-500 blur-lg opacity-40 rounded-full scale-150 animate-pulse`} />
                <div className="relative z-10 bg-gradient-to-br from-emerald-400 to-teal-600 text-white p-2 rounded-xl shadow-lg shadow-emerald-500/20 border border-white/10">
                    <Brain size={iconSize} strokeWidth={2.5} />
                    <motion.div
                        className="absolute -top-1 -right-1 text-yellow-300"
                        animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    >
                        <Sparkles size={iconSize * 0.4} fill="currentColor" />
                    </motion.div>
                </div>
            </div>

            {/* Text Logo */}
            {showText && (
                <div className="flex flex-col justify-center">
                    <h1 className={`font-black tracking-tight text-white ${textSize} leading-none flex items-center`}>
                        Vocab
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500">
                            Grab
                        </span>
                    </h1>
                </div>
            )}
        </motion.div>
    );
};

export default Logo;
