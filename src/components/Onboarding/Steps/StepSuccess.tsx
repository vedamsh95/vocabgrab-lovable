import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, BookOpen } from 'lucide-react';
import LangIDCard from '../LangIDCard';
import type { OnboardingData } from '../types';
import confetti from 'canvas-confetti';

interface StepSuccessProps {
    data: OnboardingData;
    onStartJourney: () => void;
    onOpenGuide: () => void;
    isSaving: boolean;
}

const StepSuccess: React.FC<StepSuccessProps> = ({ data, onStartJourney, onOpenGuide, isSaving }) => {

    // Trigger confetti on mount
    React.useEffect(() => {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval = window.setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen w-full relative p-4 lg:p-8">
            {/* Ambient Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative z-10 flex flex-col items-center max-w-4xl w-full"
            >
                <div className="text-center mb-8">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6"
                    >
                        <Sparkles size={14} />
                        <span>Identity Verified</span>
                    </motion.div>

                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight mb-4">
                        You are ready, <span className="text-primary">{data.name.split(' ')[0]}</span>.
                    </h1>
                    <p className="text-lg text-text-muted max-w-xl mx-auto">
                        Your personal learning profile has been generated. Your journey to mastery begins now.
                    </p>
                </div>

                {/* ID Card Showcase */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, rotateX: 10 }}
                    animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                    transition={{ delay: 0.4, type: "spring", bounce: 0.4 }}
                    className="mb-12 relative group"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-purple-500/30 blur-2xl rounded-3xl opacity-50 group-hover:opacity-75 transition-opacity" />
                    <LangIDCard data={data} className="w-full max-w-md shadow-2xl scale-110" />
                </motion.div>

                {/* Actions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="flex flex-col sm:flex-row gap-4 w-full max-w-md"
                >
                    <button
                        onClick={onStartJourney}
                        disabled={isSaving}
                        className="flex-1 py-4 px-6 rounded-2xl bg-white text-black font-bold text-lg hover:bg-gray-200 transition-colors shadow-xl shadow-white/10 flex items-center justify-center gap-2"
                    >
                        {isSaving ? 'Initializing...' : 'Start Your Journey'}
                        {!isSaving && <ArrowRight size={20} />}
                    </button>

                    <button
                        onClick={onOpenGuide}
                        disabled={isSaving}
                        className="flex-1 py-4 px-6 rounded-2xl bg-white/5 border border-white/10 text-white font-semibold text-lg hover:bg-white/10 transition-colors backdrop-blur-sm flex items-center justify-center gap-2"
                    >
                        <BookOpen size={20} className="text-primary" />
                        Guide to use our app
                    </button>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default StepSuccess;
