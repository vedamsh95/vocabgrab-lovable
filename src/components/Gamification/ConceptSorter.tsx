import { useState, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  useAnimation,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Info,
  RotateCcw,
} from 'lucide-react';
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
  const [activeZoneIndex, setActiveZoneIndex] = useState<number | null>(null);

  const controls = useAnimation();
  const scenarios = data.categorized_scenarios || (data as any).items || [];
  const categories = data.categories || [];

  // Motion values for dynamic effects
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  // Opacity decreases as card moves further from center
  const opacity = useTransform([dragX, dragY], ([latestX, latestY]: any) => {
    const distance = Math.sqrt(latestX ** 2 + latestY ** 2);
    return Math.max(0.4, 1 - distance / 400);
  });

  useEffect(() => {
    if (!feedback) {
      dragX.set(0);
      dragY.set(0);
      controls.set({ opacity: 0, y: -20, x: 0, scale: 0.95, rotate: 0 });
      controls.start({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: 'spring', bounce: 0.3, duration: 0.5 },
      });
    }
  }, [currentIndex, feedback, controls, dragX, dragY]);

  const currentItemRaw = scenarios[currentIndex];
  const currentItem: ConceptSorterItem | undefined = currentItemRaw
    ? {
        id: currentItemRaw.id || (currentItemRaw as any).id || `scen-${currentIndex}`,
        scenario: currentItemRaw.scenario || (currentItemRaw as any).sentence || '',
        category: currentItemRaw.category || (currentItemRaw as any).target_category_id || '',
        distractor_category: currentItemRaw.distractor_category || '',
        mental_model_link:
          currentItemRaw.mental_model_link || (currentItemRaw as any).explanation || '',
      }
    : undefined;

  const triggerHaptic = (type: 'success' | 'error' | 'light' | 'hover') => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      const patterns = { success: [10, 30, 10], error: [50, 100, 50], light: 10, hover: 5 };
      navigator.vibrate(patterns[type] as any);
    }
  };

  const handleSort = async (categoryId: string) => {
    if (feedback || finished || !currentItem) return;

    setActiveZoneIndex(null);
    const isCorrect = categoryId === currentItem.category;
    triggerHaptic(isCorrect ? 'success' : 'error');

    const catIndex = categories.findIndex((c) => c.id === categoryId);
    const direction = catIndex === 0 ? -150 : catIndex === categories.length - 1 ? 150 : 0;

    if (isCorrect) {
      setScore((s) => ({
        ...s,
        correct: s.correct + 1,
        total: Math.max(s.total, currentIndex + 1),
      }));
      await controls.start({
        y: 200,
        x: direction,
        opacity: 0,
        scale: 0.5,
        rotate: direction > 0 ? 15 : -15,
        transition: { duration: 0.4 },
      });
    } else {
      await controls.start({
        x: [-12, 12, -8, 8, -4, 4, 0],
        transition: { duration: 0.4 },
      });
    }

    setFeedback({ isCorrect, explanation: currentItem.mental_model_link });
  };

  const handleNext = () => {
    setFeedback(null);
    if (currentIndex < scenarios.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setFinished(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setFeedback(null);
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleDrag = (_event: any, info: PanInfo) => {
    if (feedback || finished) return;
    dragX.set(info.offset.x);
    dragY.set(info.offset.y);

    const screenWidth = window.innerWidth;
    const numZones = categories.length;

    // Check if over bottom area
    if (info.point.y > window.innerHeight * 0.55) {
      // In mobile grid (2x2), we need to check both X and Y for the zone
      const isMobile = screenWidth < 640;
      if (isMobile) {
        const col = info.point.x < screenWidth / 2 ? 0 : 1;
        const row = info.point.y < window.innerHeight * 0.78 ? 0 : 1;
        const idx = row * 2 + col;
        if (idx < numZones && idx !== activeZoneIndex) {
          setActiveZoneIndex(idx);
          triggerHaptic('hover');
        }
      } else {
        const zoneWidth = screenWidth / numZones;
        const idx = Math.floor(Math.max(0, Math.min(info.point.x, screenWidth - 1)) / zoneWidth);
        if (idx !== activeZoneIndex) {
          setActiveZoneIndex(idx);
          triggerHaptic('hover');
        }
      }
    } else {
      setActiveZoneIndex(null);
    }
  };

  const handleDragEnd = (_event: any, info: PanInfo) => {
    if (feedback || finished) return;
    if (activeZoneIndex !== null) {
      handleSort(categories[activeZoneIndex].id);
    } else if (info.offset.y > 80 || info.velocity.y > 300) {
      // Fallback: guess zone based on final position
      const screenWidth = window.innerWidth;
      const isMobile = screenWidth < 640;
      let idx = 0;
      if (isMobile) {
        const col = info.point.x < screenWidth / 2 ? 0 : 1;
        const row = info.point.y < window.innerHeight * 0.78 ? 0 : 1;
        idx = row * 2 + col;
      } else {
        idx = Math.floor(
          Math.max(0, Math.min(info.point.x, screenWidth - 1)) / (screenWidth / categories.length),
        );
      }
      if (categories[idx]) handleSort(categories[idx].id);
      else controls.start({ x: 0, y: 0, rotate: 0, transition: { type: 'spring', bounce: 0.5 } });
    } else {
      controls.start({ x: 0, y: 0, rotate: 0, transition: { type: 'spring', bounce: 0.5 } });
      setActiveZoneIndex(null);
      triggerHaptic('light');
    }
    dragX.set(0);
    dragY.set(0);
  };

  if (finished) {
    return (
      <AppCard className="text-center p-8 bg-primary/10 border-primary/30 max-w-sm mx-auto mt-20">
        <BrainCircuit size={48} className="mx-auto text-primary mb-4" />
        <h3 className="text-2xl font-bold text-text-primary mb-2">Well Done!</h3>
        <p className="text-text-secondary mb-6 pl-2">
          You mapped {score.correct} / {scenarios.length} logic patterns.
        </p>
        <button
          onClick={onComplete}
          className="btn-primary w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2"
        >
          <span>Continue Journey</span>
          <ArrowRight size={18} />
        </button>
      </AppCard>
    );
  }

  const COLORS = [
    { base: 'blue', classes: 'border-blue-500/30 bg-blue-500/10 text-blue-400' },
    { base: 'emerald', classes: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' },
    { base: 'orange', classes: 'border-orange-500/30 bg-orange-500/10 text-orange-400' },
    { base: 'purple', classes: 'border-purple-500/30 bg-purple-500/10 text-purple-400' },
  ];

  return (
    <div className="flex flex-col h-full max-h-[500px] relative overflow-hidden max-w-2xl mx-auto border-x border-border-default/10 rounded-2xl bg-bg-base/20">
      {/* Header Info - Tightly Packaged */}
      <div className="py-2 px-6 text-center z-10 border-b border-border-default/5">
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="p-1.5 text-text-muted hover:text-primary disabled:opacity-5 transition-opacity"
          >
            <ArrowLeft size={16} />
          </button>

          <div className="flex flex-col items-center">
            <p className="text-[9px] font-bold text-text-muted/60 uppercase tracking-widest mb-0.5">
              {currentIndex + 1} of {scenarios.length}
            </p>
            <div className="h-1 w-20 bg-bg-surface border border-border-default/20 rounded-full overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${((currentIndex + 1) / scenarios.length) * 100}%` }}
                className="h-full bg-primary"
              />
            </div>
          </div>

          <button
            onClick={handleNext}
            disabled={currentIndex === scenarios.length - 1 && !feedback}
            className="p-1.5 text-text-muted hover:text-primary disabled:opacity-5 transition-opacity"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Main Card Area - The "4px padding" request */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-20 w-full px-6 py-4">
        <motion.div
          key={currentIndex}
          animate={controls}
          style={{ opacity }}
          drag={!feedback}
          onDrag={handleDrag}
          onDragEnd={handleDragEnd}
          className="w-full max-w-[300px] touch-none"
        >
          <AppCard
            className={clsx(
              'p-6 sm:p-8 text-center shadow-xl border-2 transition-colors duration-500 relative overflow-hidden min-h-[140px] flex flex-col justify-center',
              feedback?.isCorrect === true
                ? 'border-emerald-500/50 bg-emerald-500/5'
                : 'border-border-default bg-bg-surface',
            )}
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/30 via-secondary/30 to-primary/30" />
            <h2 className="text-lg sm:text-xl font-medium text-text-primary leading-snug font-serif">
              "{currentItem?.scenario}"
            </h2>
            {!feedback && (
              <div className="mt-4 flex items-center justify-center gap-1.5 text-[9px] text-text-muted uppercase tracking-widest opacity-40 italic">
                <Info size={10} />
                Drag to categorization tool
              </div>
            )}
          </AppCard>
        </motion.div>
      </div>

      {/* Drop Zones - Compact 2x2 Grid */}
      <div className="p-3 pb-5 mt-auto border-t border-border-default/5 bg-bg-surface/30">
        <div className="grid grid-cols-2 gap-2 justify-center max-w-xl mx-auto">
          {categories.map((cat, i) => {
            const colorObj = COLORS[i % COLORS.length];
            const isActive = activeZoneIndex === i;
            return (
              <motion.button
                key={cat.id}
                onClick={() => !feedback && handleSort(cat.id)}
                animate={{
                  scale: isActive && !feedback ? 1.05 : 1,
                  y: isActive && !feedback ? -3 : 0,
                }}
                className={clsx(
                  'flex flex-col items-center justify-center p-2.5 rounded-xl border-2 transition-all relative overflow-hidden min-h-[60px]',
                  colorObj.classes,
                  isActive && !feedback
                    ? `border-${colorObj.base}-500 shadow-lg bg-${colorObj.base}-500/20`
                    : 'border-border-default/10',
                  feedback && 'opacity-10 grayscale pointer-events-none',
                )}
              >
                <span className="text-[10px] font-black uppercase tracking-tight mb-1 text-center">
                  {cat.label}
                </span>
                <div className="text-[8px] text-text-muted leading-tight opacity-60 line-clamp-1 text-center px-1 font-medium">
                  {cat.description}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Feedback Overlay Modal */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute inset-0 z-40 px-6 flex items-center justify-center bg-bg-base/60 backdrop-blur-sm"
          >
            <AppCard
              className={clsx(
                'p-5 shadow-2xl border-2 max-w-xs w-full',
                feedback.isCorrect
                  ? 'bg-emerald-950/90 border-emerald-500/40'
                  : 'bg-rose-950/90 border-rose-500/40',
              )}
            >
              <div className="flex items-start gap-3 mb-4">
                <div
                  className={clsx(
                    'p-2 rounded-lg shrink-0',
                    feedback.isCorrect
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400',
                  )}
                >
                  {feedback.isCorrect ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                </div>
                <div>
                  <h4
                    className={clsx(
                      'font-bold text-sm mb-1',
                      feedback.isCorrect ? 'text-emerald-400' : 'text-rose-400',
                    )}
                  >
                    {feedback.isCorrect ? 'Logic Master!' : 'Incorrect Trace'}
                  </h4>
                  <p className="text-[11px] text-text-primary leading-snug opacity-90">
                    {feedback.explanation}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                {!feedback.isCorrect && (
                  <button
                    onClick={() => {
                      setFeedback(null);
                      controls.start({ x: 0, y: 0, opacity: 1, scale: 1 });
                    }}
                    className="flex-1 py-2.5 rounded-lg font-bold text-[10px] bg-bg-surface border border-border-default flex items-center justify-center gap-1.5 hover:bg-bg-elevated transition-colors"
                  >
                    <RotateCcw size={14} /> Try Again
                  </button>
                )}
                <button
                  onClick={handleNext}
                  className={clsx(
                    'flex-1 py-2.5 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1.5 transition-colors',
                    feedback.isCorrect
                      ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                      : 'bg-bg-elevated text-text-primary border border-border-default hover:bg-bg-surface',
                  )}
                >
                  {feedback.isCorrect ? 'Next Item' : 'Skip Trace'} <ArrowRight size={14} />
                </button>
              </div>
            </AppCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
