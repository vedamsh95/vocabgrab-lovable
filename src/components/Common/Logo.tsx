import React from 'react';
import { motion } from 'framer-motion';
import PrismImage from '../../assets/LogoPrism.png';
import CoreImage from '../../assets/LogoCore.png';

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
            scale: 0.25,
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

    // Parallax Animation Variants
    const containerVariants = {
        rest: { scale: 1 },
        hover: { scale: 1.05 }
    };

    const backLayerVariants = {
        rest: { y: 0, scale: 0.9, opacity: 0.6 },
        hover: { y: -10, scale: 0.85, opacity: 0.4, transition: { duration: 0.4 } }
    };

    const frontLayerVariants = {
        rest: { y: 0, scale: 1, opacity: 1 },
        hover: { y: 10, scale: 1.1, opacity: 1, transition: { duration: 0.4 } }
    };

    const coreVariants = {
        rest: { rotate: 0, scale: 0.85, opacity: 0.9 },
        hover: {
            rotate: 360,
            scale: 1.0,
            opacity: 1,
            transition: { rotate: { duration: 20, repeat: Infinity, ease: "linear" as const } }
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
                <div style={{ transform: `scale(${scale})`, transformOrigin: 'center' }} className="absolute inset-0 flex items-center justify-center w-full h-full">
                    <motion.div
                        className="relative w-48 h-48 perspective-1000 flex items-center justify-center"
                        variants={containerVariants}
                    >
                        {/* LAYER 1: Back Prism Panel */}
                        {/* We reuse the prism image but darken/blur it for the back layer */}
                        <motion.div
                            variants={backLayerVariants}
                            className="absolute inset-0 z-0 opacity-50"
                            style={{ filter: 'brightness(0.5) blur(2px)' }}
                        >
                            <img src={PrismImage} alt="" className="w-full h-full object-contain mix-blend-screen" />
                        </motion.div>

                        {/* LAYER 2: The Core (Generated Asset) */}
                        <motion.div
                            variants={coreVariants}
                            className="absolute inset-0 z-10 p-2"
                        >
                            <img src={CoreImage} alt="" className="w-full h-full object-contain mix-blend-screen" />
                        </motion.div>

                        {/* LAYER 3: Front Prism Panel */}
                        <motion.div
                            variants={frontLayerVariants}
                            className="absolute inset-0 z-20"
                        >
                            <img src={PrismImage} alt="" className="w-full h-full object-contain mix-blend-screen" />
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
