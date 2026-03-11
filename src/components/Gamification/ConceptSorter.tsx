import { useState } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { useDrag } from '@use-gesture/react';
import { CheckCircle2, XCircle, ArrowRight, BrainCircuit } from 'lucide-react';
import clsx from 'clsx';
import type { ConceptSorterPhase, ConceptSorterItem } from '../../types/schema';
import AppCard from '../Common/AppCard';

interface ConceptSorterProps {
  data: ConceptSorterPhase;
  onComplete?: () => void;
}

export default function ConceptSorter({ data, onComplete }: ConceptSorterProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; explanation: string } | null>(
    null,
  );
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const controls = useAnimation();
  const currentItem: ConceptSorterItem | undefined = data.categorized_scenarios[currentIndex];

  const triggerHaptic = (type: 'success' | 'error' | 'light') => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      if (type === 'success') navigator.vibrate([20, 30, 20]);
      if (type === 'error') navigator.vibrate([50, 100, 50]);
      if (type === 'light') navigator.vibrate(10);
    }
  };

  const handleSort = async (categoryId: string) => {
    if (feedback || finished || !currentItem) return;

    const isCorrect = categoryId === currentItem.category;
    triggerHaptic(isCorrect ? 'success' : 'error');

    // Find the index of the zone (roughly) for animation context
    const catIndex = data.categories.findIndex((c) => c.id === categoryId);
    const direction = catIndex === 0 ? -100 : catIndex === data.categories.length - 1 ? 100 : 0;

    // Fly away if correct, shake if wrong
    if (isCorrect) {
      await controls.start({
        y: 200,
        x: direction,
        opacity: 0,
        scale: 0.8,
        transition: { duration: 0.3 },
      });
    } else {
      await controls.start({
        x: [-10, 10, -10, 10, 0],
        transition: { duration: 0.4 },
      });
    }

    setFeedback({ isCorrect, explanation: currentItem.mental_model_link });
    if (isCorrect) {
      setScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }));
    } else {
      setScore((s) => ({ ...s, total: s.total + 1 }));
    }
  };

  const handleNext = async () => {
    setFeedback(null);
    if (currentIndex < data.categorized_scenarios.length - 1) {
      setCurrentIndex((i) => i + 1);
      // Reset position for next card
      controls.set({ x: 0, y: 0, opacity: 1, scale: 1 });
    } else {
      setFinished(true);
    }
  };

  const bind = useDrag(
    ({ active, movement: [mx, my], cancel: _cancel }) => {
      if (feedback || finished) return;

      if (active) {
        controls.set({ x: mx, y: my, scale: 1.05, cursor: 'grabbing' });
      } else {
        // Did they drop it far enough down?
        if (my > 100) {
          // Determine which third of the screen they dropped in based on x
          const screenWidth = window.innerWidth;
          let zoneIndex = 1; // Middle by default
          if (mx < -screenWidth / 4)
            zoneIndex = 0; // Left
          else if (mx > screenWidth / 4) zoneIndex = 2; // Right

          // Map zone to category ID (handling 2 or 3 categories)
          const targetCat =
            data.categories.length === 2
              ? zoneIndex < 1
                ? data.categories[0].id
                : data.categories[1].id
              : data.categories[zoneIndex]?.id || data.categories[1].id;

          handleSort(targetCat);
        } else {
          // Snap back
          controls.start({ x: 0, y: 0, scale: 1, cursor: 'grab' });
          triggerHaptic('light');
        }
      }
    },
    { filterTaps: true },
  );

  if (finished) {
    return (
      <AppCard className="text-center p-8 bg-primary/10 border-primary/30">
        <BrainCircuit size={48} className="mx-auto text-primary mb-4" />
        <h3 className="text-2xl font-bold text-text-primary mb-2">Sorting Complete</h3>
        <p className="text-text-secondary mb-6 pl-2">
          You correctly mapped {score.correct} out of {score.total} rules.
        </p>
        <button
          onClick={onComplete}
          className="btn-primary w-full max-w-xs py-3 rounded-xl font-bold flex items-center justify-center gap-2 m-auto"
        >
          <span>Continue</span>
          <ArrowRight size={18} />
        </button>
      </AppCard>
    );
  }

  // Pre-calculate category colors
  const COLORS = ['blue', 'emerald', 'orange', 'purple'];

  return (
    <div className="flex flex-col h-[600px] max-h-[80vh] relative pt-10">
      {/* Intro Overlay (Top) */}
      <div className="absolute top-0 left-0 right-0 z-0 text-center pointer-events-none opacity-50">
        <p className="text-sm font-medium text-text-muted px-4">{data.introduction}</p>
      </div>

      {/* Progress */}
      <div className="absolute top-0 right-4 font-mono text-xs text-text-disabled z-0 pointer-events-none">
        {currentIndex + 1} / {data.categorized_scenarios.length}
      </div>

      {/* Card Area */}
      <div className="flex-1 flex items-center justify-center relative z-20 w-full perspective-1000 mb-32 -mt-10">
        <AnimatePresence>
          {currentItem && !feedback?.isCorrect && (
            <motion.div
              key={currentIndex}
              animate={controls}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              exit={{ opacity: 0, scale: 0.8 }}
              {...(bind() as any)}
              className="absolute w-full max-w-md touch-none will-change-transform"
            >
              <AppCard className="p-8 text-center shadow-xl border-border-default/50 bg-bg-surface cursor-grab active:cursor-grabbing backdrop-blur-sm sm:px-6 xs:px-2">
                <p className="text-2xl font-medium text-text-primary mb-4 leading-relaxed font-serif pt-4">
                  "{currentItem.scenario}"
                </p>
                <p className="text-text-muted text-sm italic border-t border-border-subtle pt-4 mx-4">
                  Sorting Task
                </p>
              </AppCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Feedback Overlay */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-32 left-0 right-0 z-40 px-4"
          >
            <AppCard
              className={clsx(
                'p-4 shadow-2xl border-2 backdrop-blur-md',
                feedback?.isCorrect
                  ? 'bg-emerald-500/10 border-emerald-500/50'
                  : 'bg-error/10 border-error/50',
              )}
            >
              <div className="flex items-start gap-3 justify-center mb-3">
                {feedback?.isCorrect ? (
                  <CheckCircle2 className="text-emerald-500 shrink-0" size={20} />
                ) : (
                  <XCircle className="text-error shrink-0" size={20} />
                )}
                <p
                  className={clsx(
                    'text-sm font-medium',
                    feedback?.isCorrect ? 'text-emerald-400' : 'text-error',
                  )}
                >
                  {feedback?.explanation}
                </p>
              </div>
              <button
                onClick={handleNext}
                className="w-full py-2.5 rounded-lg font-bold bg-bg-elevated text-text-primary hover:bg-bg-elevated-hover transition-colors flex items-center justify-center gap-2 border border-border-default"
              >
                {feedback?.isCorrect ? 'Next Card' : 'Acknowledge'}
                <ArrowRight size={16} />
              </button>
            </AppCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drop Zones / Buttons */}
      <div className="absolute bottom-0 left-0 right-0 bg-bg-base/80 backdrop-blur pb-4 pt-4 px-4 border-t border-border-subtle z-30 flex gap-3">
        {data.categories.map((cat, i) => {
          const color = COLORS[i % COLORS.length];
          return (
            <button
              key={cat.id}
              onClick={() => handleSort(cat.id)}
              disabled={!!feedback}
              className={clsx(
                'flex-1 flex flex-col items-center justify-center p-3 sm:px-1 rounded-xl border-2 transition-all active:scale-95 text-center',
                `border-${color}-500/30 bg-${color}-500/10 hover:bg-${color}-500/20`,
                feedback && 'opacity-50 grayscale pointer-events-none',
              )}
            >
              <span
                className={`text-xs font-bold uppercase tracking-wider text-${color}-400 mb-1 leading-tight`}
              >
                {cat.label}
              </span>
              <span className="text-[10px] text-text-muted leading-tight line-clamp-2 px-1 hidden sm:block">
                {cat.description}
              </span>
            </button>
          );
        })}
      </div>

      {/* Visual cue for drag */}
      {!feedback && (
        <div className="absolute bottom-24 left-0 right-0 text-center text-xs text-text-disabled font-mono animate-pulse hidden sm:block pointer-events-none">
          Drag down or tap a category
        </div>
      )}
    </div>
  );
}
