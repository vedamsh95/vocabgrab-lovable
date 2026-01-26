import React from 'react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import type { OnboardingData } from './types';
import VocabGrabLogoFull from '../../assets/VocabGrabLogo.svg'; // Full Logo Asset

interface LangIDCardProps {
    data: OnboardingData;
    className?: string;
}

const LangIDCard: React.FC<LangIDCardProps> = ({ data, className }) => {

    // Helper for Flags
    const getFlag = (lang: string) => {
        if (lang === 'German') return '🇩🇪';
        if (lang === 'Japanese') return '🇯🇵';
        if (lang === 'Korean') return '🇰🇷';
        if (lang === 'Spanish') return '🇪🇸';
        if (lang === 'English') return '🇬🇧';
        if (lang === 'French') return '🇫🇷';
        return '🌍';
    };

    return (
        <div className={clsx("relative group perspective-1000", className)}>
            {/* The Card Container with Tilt (CSS or Motion) */}
            <motion.div
                className="relative w-full aspect-[1.58/1] rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 transform hover:scale-[1.02]"
                initial={{ rotateY: 0, rotateX: 0 }}
                whileHover={{ rotateY: 5, rotateX: -5 }}
                style={{ transformStyle: 'preserve-3d' }}
            >
                {/* 1. Emerald Glass Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/90 via-emerald-600/80 to-teal-900/90 backdrop-blur-3xl border border-white/20"></div>

                {/* 2. Holographic Foil Overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none mix-blend-overlay bg-[length:200%_200%] animate-holo-shift"></div>

                {/* 3. Noise Texture */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-noise"></div>

                {/* Content Layer */}
                <div className="relative z-10 h-full p-6 flex flex-col justify-between text-white font-sans">

                    {/* Header: Logo Top-Left Absolute */}
                    <div className="absolute top-6 left-6 z-20">
                        {/* Full Logo in exact colors */}
                        <img src={VocabGrabLogoFull} alt="VocabGrab" className="h-8 w-auto object-contain drop-shadow-sm" />
                    </div>

                    {/* Header Right (Target Flag) - Kept in flow or absolute as well */}
                    <div className="absolute top-6 right-6 z-20 text-right">
                        <div className="text-[10px] uppercase opacity-60 tracking-widest mb-1">Target</div>
                        <div className="text-2xl drop-shadow-md filter grayscale-0">{getFlag(data.targetLanguage)}</div>
                    </div>

                    {/* Spacer to push main content down since header is absolute */}
                    <div className="h-12"></div>

                    {/* Main Identity Block */}
                    <div className="flex items-end gap-6">
                        {/* Photo Box */}
                        <div className="w-24 h-32 bg-gradient-to-b from-white/10 to-white/5 border border-white/10 rounded-xl backdrop-blur-sm flex items-center justify-center relative overflow-hidden">
                            {/* Placeholder generic silhouette */}
                            <div className="absolute inset-0 flex items-end justify-center opacity-30">
                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-20 h-20 text-emerald-100"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                            </div>
                            {/* Scan line effect */}
                            <div className="absolute top-0 w-full h-1 bg-emerald-400/50 blur-[2px] animate-scan-vertical opacity-50"></div>
                        </div>

                        {/* Text Data */}
                        <div className="flex-1 pb-1">
                            <div className="space-y-4">
                                <div>
                                    <div className="text-[10px] uppercase opacity-50 tracking-widest">Name / Nom / Name</div>
                                    <div className="font-quantico text-2xl tracking-wide truncate max-w-[200px]">
                                        {data.name || "UNREGISTERED"}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="text-[10px] uppercase opacity-50 tracking-widest">Origin</div>
                                        <div className="font-mono text-sm">{getFlag(data.nativeLanguage)} {data.nativeLanguage.substring(0, 3).toUpperCase()}</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] uppercase opacity-50 tracking-widest">DOB</div>
                                        <div className="font-mono text-sm">{data.birthDate || "YYYY-MM-DD"}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer / Chip */}
                    <div className="flex justify-between items-end mt-2 pt-4 border-t border-white/10">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-6 rounded bg-gradient-to-r from-yellow-200 to-yellow-500 shadow-sm border border-yellow-600/30 flex items-center justify-center">
                                <span className="block w-4 h-4 rounded-full border border-yellow-700/20 opacity-50" />
                            </div>
                            <div className="font-mono text-[10px] opacity-60">ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</div>
                        </div>
                        <div className="text-right">
                            <div className="text-[10px] uppercase opacity-60 tracking-widest">Motivation</div>
                            <div className="font-serif italic text-emerald-100">{data.motivation}</div>
                        </div>
                    </div>

                </div>
            </motion.div>
        </div>
    );
};

export default LangIDCard;
