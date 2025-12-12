import React from 'react';
import { motion } from 'framer-motion';

interface LogoProps {
    size?: 'small' | 'medium' | 'large';
    className?: string;
    showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = 'small', className = '', showText = true }) => {

    // Size configuration
    const sizeConfig = {
        small: {
            container: 'w-10 h-10',
            scale: 0.25, // Scale down the 48/192px design
            text: 'text-xl',
            gap: 'gap-2'
        },
        medium: {
            container: 'w-16 h-16',
            scale: 0.4,
            text: 'text-2xl',
            gap: 'gap-3'
        },
        large: {
            container: 'w-24 h-24',
            scale: 0.6,
            text: 'text-4xl',
            gap: 'gap-4'
        }
    };

    const { container, scale, text: textSize, gap } = sizeConfig[size];

    // Animation Variants from User Request
    const containerVariants = {
        rest: { scale: 1 },
        hover: { scale: 1.05 }
    };

    const backGlassVariants = {
        rest: { y: 0, scale: 0.9, opacity: 0.5 },
        hover: { y: -15, scale: 0.85, opacity: 0.3, transition: { duration: 0.4 } }
    };

    const frontGlassVariants = {
        rest: { y: 0, scale: 1 },
        hover: { y: 15, scale: 1.1, transition: { duration: 0.4 } }
    };

    const coreVariants = {
        rest: { rotate: 0, scale: 0.8 },
        hover: {
            rotate: 360,
            scale: 1.1,
            transition: { rotate: { duration: 8, repeat: Infinity, ease: "linear" as const } }
        }
    };

    return (
        <motion.div
            className={`flex items-center ${gap} ${className} select-none`}
            initial="rest"
            whileHover="hover"
            animate="rest"
        >
            {/* Mascot Container */}
            <div className={`${container} relative flex items-center justify-center`}>
                {/* 
                   Scale Wrapper: The original design is hardcoded to w-48 (192px). 
                   We use a transform scale to fit it into our target container sizes 
                   without rewriting all internal absolute positioning.
                */}
                <div style={{ transform: `scale(${scale})`, transformOrigin: 'center' }} className="absolute inset-0 flex items-center justify-center w-full h-full">
                    <motion.div
                        className="relative w-40 h-40 perspective-1000" // Reduced from w-48 to w-40 for tighter bounds
                        variants={containerVariants}
                    >
                        {/* LAYER 1: Back Glass Panel */}
                        <motion.div
                            variants={backGlassVariants}
                            className="absolute inset-0 z-0 rounded-[2rem] border border-white/10 bg-slate-800/50 backdrop-blur-md shadow-2xl rotate-12"
                        />

                        {/* LAYER 2: The Linguistic Core */}
                        <motion.div
                            variants={coreVariants}
                            className="absolute inset-0 z-10 flex items-center justify-center"
                        >
                            <div className="relative w-24 h-24 rounded-full bg-gradient-to-tr from-purple-500/20 to-emerald-500/20 blur-xl animate-pulse" />

                            <div className="absolute inset-0 flex items-center justify-center font-serif text-3xl text-emerald-400 font-bold translate-x-4 -translate-y-4 shadow-emerald-500/50 drop-shadow-lg">あ</div>
                            <div className="absolute inset-0 flex items-center justify-center font-mono text-2xl text-purple-400 font-bold -translate-x-4 translate-y-2 shadow-purple-500/50 drop-shadow-lg">Ω</div>
                            <div className="absolute inset-0 flex items-center justify-center font-sans text-2xl text-orange-400 font-bold translate-x-0 translate-y-6 shadow-orange-500/50 drop-shadow-lg">ñ</div>
                            <div className="absolute inset-0 flex items-center justify-center font-serif text-2xl text-cyan-400 font-bold -translate-x-6 -translate-y-2 shadow-cyan-500/50 drop-shadow-lg">文</div>
                        </motion.div>

                        {/* LAYER 3: Front Glass Panel */}
                        <motion.div
                            variants={frontGlassVariants}
                            className="absolute inset-0 z-20 rounded-[2rem] border-t border-l border-white/30 bg-gradient-to-br from-white/10 to-transparent backdrop-blur-sm shadow-glass -rotate-6 flex items-center justify-center"
                        >
                            <div className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/20 blur-md" />
                        </motion.div>
                    </motion.div>
                </div>
            </div>

            {/* Text Logo */}
            {showText && (
                <div className="flex flex-col justify-center z-30">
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
