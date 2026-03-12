import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, CheckCircle, ArrowRight, MessageSquare, Wrench, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import type { RealWorldPracticePhase } from '../../types/schema';

interface RealWorldPracticeProps {
  data: RealWorldPracticePhase;
  onComplete?: () => void;
}

export const RealWorldPractice: React.FC<RealWorldPracticeProps> = ({ data, onComplete }) => {
  const [stage, setStage] = useState<'intro' | 'exercises'>('intro');
  const [currentSituationIndex, setCurrentSituationIndex] = useState(0);

  const currentSituation = data.situations?.[currentSituationIndex];

  const correctOrder = useMemo(() => {
    if (!currentSituation) return [];
    return currentSituation.target_sentence.split(' ').map((word, i) => ({
      id: `word-${i}`,
      text: word,
      correctIndex: i,
    }));
  }, [currentSituation]);

  const [pool, setPool] = useState<typeof correctOrder>([]);
  const [slots, setSlots] = useState<((typeof correctOrder)[0] | null)[]>([]);
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'ERROR'>('IDLE');

  useEffect(() => {
    if (currentSituation) resetGame();
  }, [currentSituationIndex, currentSituation]);

  const resetGame = () => {
    if (!currentSituation) return;
    setSlots(Array.from({ length: correctOrder.length }, () => null));
    setPool([...correctOrder].sort(() => Math.random() - 0.5));
    setStatus('IDLE');
  };

  const handleSlotClick = (index: number) => {
    if (status === 'SUCCESS') return;
    const chunk = slots[index];
    if (!chunk) return;

    const newSlots = [...slots];
    newSlots[index] = null;
    setSlots(newSlots);
    setPool((prev) => [...prev, chunk]);
    setStatus('IDLE');
  };

  const handlePoolClick = (chunk: (typeof correctOrder)[0]) => {
    if (status === 'SUCCESS') return;
    const firstEmptyIndex = slots.findIndex((s) => s === null);
    if (firstEmptyIndex === -1) return;

    const newSlots = [...slots];
    newSlots[firstEmptyIndex] = chunk;
    setSlots(newSlots);
    setPool((prev) => prev.filter((c) => c.id !== chunk.id));

    if (newSlots.every((s) => s !== null)) {
      const isCorrect = newSlots.every((s, i) => s?.correctIndex === i);
      if (isCorrect) {
        setStatus('SUCCESS');
      } else {
        setStatus('ERROR');
        setTimeout(() => {
          const incorrectSlots = [...newSlots] as ((typeof correctOrder)[0] | null)[];
          const toPool: typeof correctOrder = [];
          for (let i = 0; i < incorrectSlots.length; i++) {
            if (incorrectSlots[i] && incorrectSlots[i]?.correctIndex !== i) {
              toPool.push(incorrectSlots[i]!);
              incorrectSlots[i] = null;
            }
          }
          setSlots(incorrectSlots);
          setPool((prev) => [...prev, ...toPool]);
          setStatus('IDLE');
        }, 1500);
      }
    }
  };

  const handleReveal = () => {
    setSlots([...correctOrder]);
    setPool([]);
    setStatus('SUCCESS');
  };

  if (stage === 'intro') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl mx-auto flex flex-col space-y-6"
      >
        <div className="bg-bg-surface rounded-2xl p-8 border border-border-default shadow-lg relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-primary/20 rounded-2xl text-primary">
              <Compass className="w-10 h-10" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-2">
            Phase 5: Real World Practice
          </h2>
          <div className="inline-block px-3 py-1 bg-primary/20 text-primary text-sm font-bold uppercase tracking-widest rounded-full mb-6 relative z-10">
            {data.scenario_context}
          </div>
          <p className="text-lg text-text-secondary mb-8 leading-relaxed">{data.introduction}</p>
          <button
            onClick={() => setStage('exercises')}
            className="inline-flex items-center gap-2 px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
          >
            <span>Start Scenario ({data.situations?.length || 0} situations)</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    );
  }

  if (!currentSituation) return null;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
      {/* Progress Indicator */}
      <div className="flex justify-between items-center text-sm font-bold text-slate-400 uppercase tracking-wider px-2">
        <span>
          Situation {currentSituationIndex + 1} of {data.situations?.length}
        </span>
        <span className="text-emerald-400">Scenario Active</span>
      </div>

      {/* Context Header */}
      <div className="bg-bg-surface rounded-2xl p-6 border border-border-default shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-widest text-emerald-400 uppercase">
              {data.scenario_context}
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-0.5">{currentSituation.context}</p>
          </div>
        </div>

        <div className="relative z-10 mt-4 p-4 bg-bg-surface/80 rounded-xl border border-border-default">
          <p className="text-xl md:text-2xl font-medium text-text-primary leading-snug font-serif">
            "{currentSituation.translation}"
          </p>
        </div>

        {/* Info pill about tool used */}
        <div className="mt-4 flex items-center gap-2">
          <Wrench className="w-4 h-4 text-text-muted" />
          <span className="text-xs font-bold text-text-muted uppercase tracking-widest">
            Applying Tool:
          </span>
          <span className="text-xs font-bold text-text-secondary bg-bg-elevated px-2 py-1 rounded border border-border-default">
            {currentSituation.grammar_tool_used}
          </span>
        </div>
      </div>

      {/* Sentence Assembly Area */}
      <div className="relative w-full p-4 bg-bg-elevated rounded-2xl border border-border-default">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex justify-between items-center">
          <span>Compose Response</span>
          {status === 'SUCCESS' && (
            <span className="text-emerald-500 flex items-center gap-1">
              <CheckCircle className="w-4 h-4" /> Fluent
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2 min-h-[60px]">
          <AnimatePresence>
            {slots.map((slot, index) => {
              const isErrorState = status === 'ERROR';
              const isWrongPosition = isErrorState && slot && slot.correctIndex !== index;

              return (
                <motion.div
                  key={`slot-${index}`}
                  layout
                  onClick={() => handleSlotClick(index)}
                  className={clsx(
                    'h-12 flex items-center justify-center rounded-lg px-4 text-sm md:text-base font-medium transition-all',
                    !slot
                      ? 'border-2 border-dashed border-border-default bg-transparent flex-1 min-w-[60px]'
                      : 'cursor-pointer shadow-sm border',
                    slot && !isWrongPosition && status !== 'SUCCESS'
                      ? 'bg-bg-surface border-border-default text-text-primary'
                      : '',
                    slot && isWrongPosition
                      ? 'bg-rose-50 dark:bg-rose-900/30 border-rose-400 text-rose-700 dark:text-rose-300 animate-pulse'
                      : '',
                    status === 'SUCCESS' && slot
                      ? 'bg-success border-success text-white shadow-success/20 shadow-lg'
                      : '',
                  )}
                >
                  {slot ? slot.text : ''}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* The Pool */}
      <div className="w-full">
        <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3 flex justify-between items-center">
          <span>Vocabulary Pool</span>
          {status !== 'SUCCESS' && (
            <button
              onClick={handleReveal}
              className="text-success hover:text-success/80 flex items-center gap-1 transition-colors"
            >
              <Zap className="w-4 h-4" /> Reveal Solution
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <AnimatePresence>
            {pool.map((chunk) => (
              <motion.button
                layout
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                key={chunk.id}
                onClick={() => handlePoolClick(chunk)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-5 py-3 rounded-xl bg-bg-surface border border-border-default shadow-sm hover:border-primary/50 hover:shadow-primary/10 text-text-primary font-medium text-sm md:text-base flex flex-col items-center"
              >
                <span>{chunk.text}</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Error Feedback */}
      <AnimatePresence>
        {status === 'ERROR' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-sm text-error font-medium text-center"
          >
            Context mismatch. Recalibrating logic flow...
          </motion.div>
        )}
      </AnimatePresence>

      {/* Next / Explanation */}
      <AnimatePresence>
        {status === 'SUCCESS' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-4 pt-4"
          >
            {currentSituation.explanation && (
              <div className="bg-success/10 border border-success/20 rounded-xl p-4 text-success text-sm md:text-base">
                <span className="font-bold block mb-1 uppercase tracking-wider text-xs">
                  Architect's Note
                </span>
                {currentSituation.explanation}
              </div>
            )}
            <div className="flex justify-end">
              <button
                onClick={() => {
                  if (currentSituationIndex < (data.situations?.length || 0) - 1) {
                    setCurrentSituationIndex((prev) => prev + 1);
                  } else if (onComplete) {
                    onComplete();
                  }
                }}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-success text-white dark:text-black rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-success/20"
              >
                <span>
                  {currentSituationIndex < (data.situations?.length || 0) - 1
                    ? 'Next Scenario'
                    : 'Complete Phase'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RealWorldPractice;
