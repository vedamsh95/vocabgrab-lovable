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

const StepSuccess: React.FC<StepSuccessProps> = ({
  data,
  onStartJourney,
  onOpenGuide,
  isSaving,
}) => {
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
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  const firstName = data.name.split(' ')[0];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full relative p-6">
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/15 blur-[100px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center w-full max-w-sm"
      >
        {/* Badge */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-7 tracking-wide"
        >
          <Sparkles size={12} />
          Identity Verified
        </motion.div>

        {/* Heading */}
        <div className="text-center mb-8 px-2">
          <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight mb-3 leading-snug">
            You are ready,
            <br />
            <span className="text-4xl sm:text-5xl bg-gradient-to-r from-primary to-emerald-300 bg-clip-text text-transparent">
              {firstName}
            </span>
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">
            Your personal learning profile has been generated. Your journey to mastery begins now.
          </p>
        </div>

        {/* ID Card */}
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ delay: 0.35, type: 'spring', stiffness: 200, damping: 24 }}
          className="mb-10 w-full relative"
        >
          <div className="absolute -inset-4 bg-primary/10 blur-2xl rounded-3xl" />
          <LangIDCard data={data} className="w-full shadow-2xl relative" />
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-3 w-full"
        >
          <button
            onClick={onStartJourney}
            disabled={isSaving}
            className="flex-1 whitespace-nowrap flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-emerald-400 hover:brightness-110 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              'Initializing…'
            ) : (
              <>
                Start Your Journey <ArrowRight size={16} />
              </>
            )}
          </button>

          <button
            onClick={onOpenGuide}
            disabled={isSaving}
            className="flex-1 whitespace-nowrap flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-medium text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white hover:border-white/20 transition-all disabled:opacity-50"
          >
            <BookOpen size={15} className="text-primary shrink-0" />
            Guide to use our app
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default StepSuccess;
