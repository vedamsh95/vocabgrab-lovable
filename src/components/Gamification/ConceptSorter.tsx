import { useState } from 'react';
import { motion, AnimatePresence, useAnimation, type PanInfo } from 'framer-motion';
import { CheckCircle2, XCircle, ArrowRight, BrainCircuit, Info } from 'lucide-react';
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

  // Track which drop zone the user is currently hovering over
  const [activeZoneIndex, setActiveZoneIndex] = useState<number | null>(null);

  const controls = useAnimation();
  const currentItem: ConceptSorterItem | undefined = data.categorized_scenarios[currentIndex];

  const triggerHaptic = (type: 'success' | 'error' | 'light' | 'hover') => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      if (type === 'success') navigator.vibrate([20, 30, 20]);
      if (type === 'error') navigator.vibrate([50, 100, 50]);
      if (type === 'light') navigator.vibrate(10);
      if (type === 'hover') navigator.vibrate(5);
    }
  };

  const handleSort = async (categoryId: string) => {
    if (feedback || finished || !currentItem) return;

    setActiveZoneIndex(null);
    const isCorrect = categoryId === currentItem.category;
    triggerHaptic(isCorrect ? 'success' : 'error');

    const catIndex = data.categories.findIndex((c) => c.id === categoryId);
    const direction = catIndex === 0 ? -150 : catIndex === data.categories.length - 1 ? 150 : 0;

    if (isCorrect) {
      await controls.start({
        y: window.innerHeight / 2, // Fly down
        x: direction,
        opacity: 0,
        scale: 0.5,
        rotate: direction > 0 ? 15 : direction < 0 ? -15 : 0,
        transition: { duration: 0.4, type: 'spring' },
      });
    } else {
      await controls.start({
        x: [-15, 15, -10, 10, -5, 5, 0],
        transition: { duration: 0.5 },
      });
      controls.start({ x: 0, y: 0, rotate: 0 }); // snap back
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
      controls.set({ x: 0, y: -50, opacity: 0, scale: 0.9, rotate: 0 });
      controls.start({
        x: 0,
        y: 0,
        opacity: 1,
        scale: 1,
        rotate: 0,
        transition: { type: 'spring', bounce: 0.4 },
      });
    } else {
      setFinished(true);
    }
  };

  const handleDrag = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (feedback || finished) return;

    // Calculate which zone the card center is over
    const screenWidth = window.innerWidth;
    const numZones = Math.max(data.categories.length, 1);
    const zoneWidth = screenWidth / numZones;

    // Simple vertical threshold for "being near the categories"
    if (info.point.y > window.innerHeight * 0.55) {
      const x = Math.max(0, Math.min(info.point.x, screenWidth - 1));
      const newZoneIndex = Math.floor(x / zoneWidth);

      if (newZoneIndex !== activeZoneIndex && newZoneIndex < numZones) {
        setActiveZoneIndex(newZoneIndex);
        triggerHaptic('hover');
      }
    } else {
      if (activeZoneIndex !== null) {
        setActiveZoneIndex(null);
      }
    }
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (feedback || finished) return;

    // Determine drop zone based on release point
    if (activeZoneIndex !== null && data.categories[activeZoneIndex]) {
      handleSort(data.categories[activeZoneIndex].id);
    } else if (info.offset.y > 120 || info.velocity.y > 500) {
      // Fast swipe down, guess the zone based on X
      const screenWidth = window.innerWidth;
      const numZones = Math.max(data.categories.length, 1);
      const zoneWidth = screenWidth / numZones;
      const x = Math.max(0, Math.min(info.point.x, screenWidth - 1));
      const index = Math.min(Math.floor(x / zoneWidth), numZones - 1);

      if (data.categories[index]) {
        handleSort(data.categories[index].id);
      } else {
        controls.start({ x: 0, y: 0, rotate: 0, transition: { type: 'spring', bounce: 0.5 } });
      }
    } else {
      // Snap back if not dropped far enough down
      controls.start({ x: 0, y: 0, rotate: 0, transition: { type: 'spring', bounce: 0.5 } });
      setActiveZoneIndex(null);
      triggerHaptic('light');
    }
  };

  if (finished) {
    return (
      <AppCard className="text-center p-8 bg-primary/10 border-primary/30 max-w-md mx-auto mt-20">
        <BrainCircuit size={48} className="mx-auto text-primary mb-4" />
        <h3 className="text-2xl font-bold text-text-primary mb-2">Concept Mapping Complete</h3>
        <p className="text-text-secondary mb-6 pl-2">
          You correctly mapped {score.correct} out of {score.total} rules.
        </p>
        <button
          onClick={onComplete}
          className="btn-primary w-full max-w-xs py-3 rounded-xl font-bold flex items-center justify-center gap-2 m-auto"
        >
          <span>Continue Journey</span>
          <ArrowRight size={18} />
        </button>
      </AppCard>
    );
  }

  const COLORS = [
    {
      base: 'blue',
      classes:
        'border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 active-bg:bg-blue-500/30',
    },
    {
      base: 'emerald',
      classes:
        'border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 active-bg:bg-emerald-500/30',
    },
    {
      base: 'orange',
      classes:
        'border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 active-bg:bg-orange-500/30',
    },
    {
      base: 'purple',
      classes:
        'border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 active-bg:bg-purple-500/30',
    },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[500px] relative overflow-hidden">
      {/* Intro Overlay Header */}
      <div className="pt-6 px-6 text-center z-10">
        <p className="text-sm font-medium text-text-muted mb-2 max-w-md mx-auto">
          {data.introduction}
        </p>
        <div className="inline-flex items-center justify-center px-3 py-1 bg-bg-surface border border-border-default rounded-full text-xs text-text-muted font-mono tracking-wider">
          {currentIndex + 1} / {data.categorized_scenarios.length}
        </div>
      </div>

      {/* Draggable Card Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-20 w-full perspective-1000 -mt-20">
        <AnimatePresence mode="wait">
          {currentItem && !feedback?.isCorrect && (
            <motion.div
              key={currentIndex}
              animate={controls}
              initial={{ opacity: 0, y: -40, scale: 0.95 }}
              exit={{ opacity: 0, scale: 0.8 }}
              drag={!feedback ? true : false}
              dragConstraints={{ top: -50, left: -50, right: 50, bottom: 200 }}
              dragElastic={0.8}
              onDrag={handleDrag}
              onDragEnd={handleDragEnd}
              whileDrag={{
                scale: 1.05,
                cursor: 'grabbing',
                boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              }}
              className="absolute w-full max-w-[90%] sm:max-w-md touch-none will-change-transform z-30"
            >
              <AppCard className="p-8 sm:p-10 text-center shadow-2xl border-2 border-border-default/50 bg-bg-surface cursor-grab active:cursor-grabbing backdrop-blur-xl relative overflow-hidden group">
                {/* Decorative highlight */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 via-secondary/50 to-primary/50 opacity-50" />

                <h2 className="text-2xl sm:text-3xl font-medium text-text-primary mb-6 leading-relaxed font-serif pt-2 relative z-10">
                  "{currentItem.scenario}"
                </h2>

                <div className="flex items-center justify-center gap-2 text-text-muted text-sm italic border-t border-border-subtle pt-6 mx-4 relative z-10">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse" />
                  Drag down to correct rule
                  <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse" />
                </div>
              </AppCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Feedback Overlay Modal */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-sm"
          >
            <AppCard
              className={clsx(
                'p-6 shadow-2xl border-2 backdrop-blur-xl',
                feedback.isCorrect
                  ? 'bg-emerald-950/80 border-emerald-500/50'
                  : 'bg-rose-950/80 border-rose-500/50',
              )}
            >
              <div className="flex flex-col items-center text-center gap-4 mb-6">
                <div
                  className={clsx(
                    'p-3 rounded-full',
                    feedback.isCorrect
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400',
                  )}
                >
                  {feedback.isCorrect ? <CheckCircle2 size={32} /> : <XCircle size={32} />}
                </div>
                <div>
                  <h3
                    className={clsx(
                      'font-bold text-lg mb-2',
                      feedback.isCorrect ? 'text-emerald-400' : 'text-rose-400',
                    )}
                  >
                    {feedback.isCorrect ? 'Perfect Match!' : 'Not Quite'}
                  </h3>
                  <p className="text-sm font-medium text-text-primary leading-relaxed">
                    {feedback.explanation}
                  </p>
                </div>
              </div>
              <button
                onClick={handleNext}
                className={clsx(
                  'w-full py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2',
                  feedback.isCorrect
                    ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                    : 'bg-surface border-2 border-border-default text-text-primary hover:bg-bg-elevated',
                )}
              >
                {feedback.isCorrect ? 'Next Card' : 'Got it'}
                <ArrowRight size={18} />
              </button>
            </AppCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop for feedback modal */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-bg-base/60 backdrop-blur-sm pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Target Drop Zones */}
      <div className="absolute bottom-0 left-0 right-0 p-4 pb-8 z-30">
        <div className="flex gap-3 justify-center max-w-4xl mx-auto h-32 sm:h-40">
          {data.categories.map((cat, i) => {
            const colorObj = COLORS[i % COLORS.length];
            const isActive = activeZoneIndex === i;

            return (
              <motion.button
                key={cat.id}
                onClick={() => !feedback && handleSort(cat.id)}
                animate={{
                  scale: isActive && !feedback ? 1.05 : 1,
                  y: isActive && !feedback ? -10 : 0,
                }}
                className={clsx(
                  'flex-1 flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-colors relative overflow-hidden',
                  colorObj.classes,
                  isActive && !feedback
                    ? `bg-${colorObj.base}-500/30 border-${colorObj.base}-500 shadow-[0_0_20px_rgba(var(--${colorObj.base}-500),0.3)]`
                    : '',
                  feedback && 'opacity-30 grayscale pointer-events-none',
                )}
              >
                {/* Active Highlight Glow */}
                <AnimatePresence>
                  {isActive && !feedback && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={clsx(
                        'absolute inset-0 opacity-50 bg-gradient-to-t',
                        `from-${colorObj.base}-500/20 to-transparent`,
                      )}
                    />
                  )}
                </AnimatePresence>

                <span
                  className={clsx(
                    'text-xs sm:text-sm font-bold uppercase tracking-wider mb-2 text-center leading-tight relative z-10',
                    isActive && !feedback
                      ? `text-${colorObj.base}-300`
                      : colorObj.classes.split(' ')[2],
                  )}
                >
                  {cat.label}
                </span>

                <div className="hidden sm:flex items-center gap-1.5 text-text-muted justify-center w-full px-2 relative z-10">
                  <Info size={12} className="shrink-0" />
                  <span className="text-[11px] leading-tight line-clamp-2 text-center">
                    {cat.description}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
