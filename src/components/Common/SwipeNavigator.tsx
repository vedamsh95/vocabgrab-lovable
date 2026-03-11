import React, { useCallback, useRef } from 'react';
import { motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

interface SwipeNavigatorProps {
  /** Current index in the list */
  currentIndex: number;
  /** Total items */
  total: number;
  /** Called when user navigates back */
  onPrev: () => void;
  /** Called when user navigates forward */
  onNext: () => void;
  /** The content to wrap (becomes swipeable on touch) */
  children: React.ReactNode;
  /** Label for the progress indicator, e.g. "Pattern" or "Scenario" */
  label?: string;
  /** Optional className for the wrapper */
  className?: string;
  /** Hide the bottom nav bar (if external nav is used) */
  hideNavBar?: boolean;
  /** Show at the top instead of the bottom */
  position?: 'top' | 'bottom';
}

const SWIPE_THRESHOLD = 50;

/**
 * Reusable swipe + prev/next navigator.
 * On desktop: shows ← PREV / NEXT → buttons.
 * On touch: wraps children with horizontal drag for swipe navigation.
 */
export const SwipeNavigator: React.FC<SwipeNavigatorProps> = ({
  currentIndex,
  total,
  onPrev,
  onNext,
  children,
  label = 'Item',
  className,
  hideNavBar = false,
  position = 'bottom',
}) => {
  const x = useMotionValue(0);
  const opacity = useTransform(x, [-100, 0, 100], [0.5, 1, 0.5]);
  const constraintRef = useRef<HTMLDivElement>(null);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < total - 1;

  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (info.offset.x > SWIPE_THRESHOLD && hasPrev) {
        onPrev();
      } else if (info.offset.x < -SWIPE_THRESHOLD && hasNext) {
        onNext();
      }
    },
    [hasPrev, hasNext, onPrev, onNext],
  );

  const navBar = !hideNavBar ? (
    <div className="flex items-center justify-between gap-4 px-1">
      <button
        onClick={onPrev}
        disabled={!hasPrev}
        className={clsx(
          'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all',
          hasPrev
            ? 'text-text-muted hover:text-text-primary hover:bg-bg-elevated active:scale-95'
            : 'text-text-muted/30 cursor-not-allowed',
        )}
      >
        <ChevronLeft className="w-4 h-4" />
        <span className="hidden sm:inline">Prev</span>
      </button>

      <span className="text-xs font-bold text-text-muted uppercase tracking-widest">
        {label} {currentIndex + 1} / {total}
      </span>

      <button
        onClick={onNext}
        disabled={!hasNext}
        className={clsx(
          'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all',
          hasNext
            ? 'text-text-muted hover:text-text-primary hover:bg-bg-elevated active:scale-95'
            : 'text-text-muted/30 cursor-not-allowed',
        )}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  ) : null;

  return (
    <div className={clsx('flex flex-col gap-3', className)} ref={constraintRef}>
      {position === 'top' && navBar}

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        style={{ x, opacity }}
        className="touch-pan-y"
      >
        {children}
      </motion.div>

      {position === 'bottom' && navBar}
    </div>
  );
};

export default SwipeNavigator;
