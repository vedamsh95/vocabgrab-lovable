import React from 'react';
import { motion } from 'framer-motion';
import LogoImage from '../../assets/GeminiLogo.png';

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
            text: 'text-xl',
            gap: 'gap-2'
        },
        medium: {
            container: 'w-16 h-16',
            text: 'text-2xl',
            gap: 'gap-3'
        },
        large: {
            container: 'w-24 h-24',
            text: 'text-4xl',
            gap: 'gap-4'
        }
    };

    const { container, text: textSize, gap } = sizeConfig[size];

    return (
        <motion.div
            className={`flex items-center ${gap} ${className} select-none`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            {/* Mascot Container */}
            <motion.div
                className={`${container} relative flex items-center justify-center`}
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300, damping: 10 }}
            >
                {/* 
                   User Provided Logo 
                   Adding a subtle "breathing" animation to make it feel alive
                */}
                <motion.img
                    src={LogoImage}
                    alt="VocabGrab"
                    className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                />
            </motion.div>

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
