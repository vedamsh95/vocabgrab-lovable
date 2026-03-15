import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2Off, Scale, CheckCircle, ArrowRight, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import type { SyntaxBalanceScalePhase, BlueprintConstructorBlueprint } from '../../types/schema';
import { SwipeNavigator } from '../Common/SwipeNavigator';

interface SyntaxBalanceScaleProps {
  data: SyntaxBalanceScalePhase;
  blueprints?: BlueprintConstructorBlueprint[];
  onComplete?: () => void;
}

export const SyntaxBalanceScale: React.FC<SyntaxBalanceScaleProps> = ({
  data,
  blueprints,
  onComplete,
}) => {
  const [stage, setStage] = useState<'intro' | 'exercises'>('intro');
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);

  const currentExercise = data.exercises?.[currentExerciseIndex];
  const currentSentence = currentExercise?.sentences?.[currentSentenceIndex];

  const correctOrder = useMemo(() => {
    if (!currentSentence) return [];
    return currentSentence.chunks.map((c, i) => ({ ...c, correctIndex: i }));
  }, [currentSentence]);

  const [pool, setPool] = useState<typeof correctOrder>([]);
  const [slots, setSlots] = useState<((typeof correctOrder)[0] | null)[]>([]);
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS'>('IDLE');

  useEffect(() => {
    if (currentSentence) resetGame();
  }, [currentExerciseIndex, currentSentenceIndex, currentSentence]);

  const resetGame = () => {
    if (!currentSentence) return;
    setSlots(Array.from({ length: currentSentence.chunks.length }, () => null));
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
      checkSolution(newSlots as typeof correctOrder);
    }
  };

  const checkSolution = (completedSlots: typeof correctOrder) => {
    const isCorrect = completedSlots.every((chunk, i) => chunk.correctIndex === i);
    if (isCorrect) {
      setStatus('SUCCESS');
    }
  };

  const handleReveal = () => {
    setSlots([...correctOrder]);
    setPool([]);
    setStatus('SUCCESS');
  };

  const isBoardFull = slots.length > 0 && slots.every((s) => s !== null);

  if (stage === 'intro') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl mx-auto flex flex-col space-y-6"
      >
        <div className="bg-bg-surface rounded-2xl p-8 border border-border-default shadow-lg relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-primary/20 rounded-2xl text-primary">
              <Scale className="w-10 h-10" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-4">Phase 4: Syntax Assembly</h2>
          <p className="text-lg text-text-secondary mb-8 leading-relaxed">{data.introduction}</p>
          <button
            onClick={() => setStage('exercises')}
            className="btn-primary inline-flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
          >
            <span>Start Assembly ({data.exercises?.length || 0} stages)</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    );
  }

  const currentExerciseResolved = {
    ...currentExercise,
    pattern_name:
      currentExercise?.pattern_name ||
      blueprints?.find((b) => b.id === currentExercise?.target_blueprint_id)?.name ||
      'Unknown Pattern',
    structure_formula:
      currentExercise?.structure_formula ||
      blueprints?.find((b) => b.id === currentExercise?.target_blueprint_id)?.structure_formula ||
      'Unknown Formula',
  };

  if (!currentExerciseResolved) return null;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
      {/* Navigation */}
      <SwipeNavigator
        currentIndex={
          currentSentenceIndex +
          currentExerciseIndex * (currentExerciseResolved?.sentences?.length || 1)
        }
        total={data.exercises?.reduce((sum, ex) => sum + (ex.sentences?.length || 0), 0) || 0}
        onPrev={() => {
          if (currentSentenceIndex > 0) {
            setCurrentSentenceIndex((prev) => prev - 1);
          } else if (currentExerciseIndex > 0) {
            const prevExercise = data.exercises?.[currentExerciseIndex - 1];
            setCurrentExerciseIndex((prev) => prev - 1);
            setCurrentSentenceIndex((prevExercise?.sentences?.length || 1) - 1);
          }
        }}
        onNext={() => {
          if (currentSentenceIndex < (currentExerciseResolved?.sentences?.length || 0) - 1) {
            setCurrentSentenceIndex((prev) => prev + 1);
          } else if (currentExerciseIndex < (data.exercises?.length || 0) - 1) {
            setCurrentExerciseIndex((prev) => prev + 1);
            setCurrentSentenceIndex(0);
          }
        }}
        label="Variant"
        position="top"
      >
        {/* Header / Intro */}
        <div className="bg-bg-surface rounded-2xl p-6 border border-border-default shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg text-primary">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold tracking-widest text-primary uppercase">
                Target Meaning
              </h3>
            </div>
            <div className="text-xs font-mono px-2 py-1 bg-bg-elevated rounded text-text-secondary border border-border-default">
              {currentExerciseResolved.pattern_name}
            </div>
          </div>
          <p className="text-xl md:text-2xl font-medium text-text-primary leading-snug font-serif">
            {currentSentence?.translation}
          </p>
          {status === 'SUCCESS' && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-success mt-3 font-medium flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" /> Syntactic balance achieved: "
              {currentSentence?.target_sentence}"
            </motion.p>
          )}
        </div>

        {/* The Timeline / Slots */}
        <div className="relative w-full p-4 bg-bg-surface rounded-2xl border border-border-default">
          <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4 flex justify-between items-center">
            <span>Assembly Line</span>
            {status === 'SUCCESS' && (
              <span className="text-success flex items-center gap-1">
                <CheckCircle className="w-4 h-4" /> Balanced
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2 min-h-[60px]">
            <AnimatePresence>
              {slots.map((slot, index) => {
                const isErrorState = isBoardFull && status !== 'SUCCESS';
                const isWrongPosition = isErrorState && slot && slot.correctIndex !== index;

                let hasBrokenLink = false;
                if (isErrorState && slot && slot.dependency_link_id) {
                  hasBrokenLink = true;
                }

                return (
                  <motion.div
                    key={`slot-${index}`}
                    layout
                    onClick={() => handleSlotClick(index)}
                    className={clsx(
                      'h-12 flex items-center justify-center rounded-lg px-4 text-sm md:text-base font-medium transition-all',
                      !slot
                        ? 'border-2 border-dashed border-border-subtle bg-transparent flex-1 min-w-[80px]'
                        : 'cursor-pointer shadow-sm border',
                      slot && !isWrongPosition && status !== 'SUCCESS'
                        ? 'bg-bg-elevated border-border-default text-text-primary'
                        : '',
                      slot && isWrongPosition
                        ? 'bg-error/10 border-error/40 text-error animate-pulse'
                        : '',
                      status === 'SUCCESS' && slot
                        ? 'bg-success border-success text-white shadow-success/20 shadow-lg'
                        : '',
                    )}
                  >
                    {slot ? (
                      <div className="flex items-center gap-2">
                        {hasBrokenLink && <Link2Off className="w-4 h-4 text-rose-500" />}
                        {slot.text}
                      </div>
                    ) : (
                      <span className="text-slate-400/80 dark:text-slate-500/80 text-[10px] md:text-xs font-bold uppercase tracking-widest text-center">
                        {correctOrder[index]?.grammatical_role || `Space ${index + 1}`}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Error Feedback */}
        <AnimatePresence>
          {isBoardFull && status !== 'SUCCESS' && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-rose-500 font-medium text-center"
            >
              Magnetic links severed. Syntactic weight is unbalanced. Try again.
            </motion.div>
          )}
        </AnimatePresence>

        {/* The Pool */}
        <div className="w-full">
          <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3 flex justify-between items-center">
            <span>Available Fragments</span>
            {status !== 'SUCCESS' && (
              <button
                onClick={handleReveal}
                className="text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
              >
                <Zap className="w-4 h-4" /> Reveal Balance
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
                  <span className="text-[10px] uppercase tracking-widest text-text-muted mt-1">
                    {chunk.grammatical_role}
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Next / Explanation */}
        <AnimatePresence>
          {status === 'SUCCESS' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-4 pt-4"
            >
              {currentSentence?.explanation && (
                <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-primary text-sm md:text-base">
                  <span className="font-bold block mb-1 uppercase tracking-wider text-xs">
                    Architect's Note
                  </span>
                  {currentSentence.explanation}
                </div>
              )}
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    if (
                      currentSentenceIndex <
                      (currentExerciseResolved.sentences?.length || 0) - 1
                    ) {
                      setCurrentSentenceIndex((prev) => prev + 1);
                    } else if (currentExerciseIndex < (data.exercises?.length || 0) - 1) {
                      setCurrentExerciseIndex((prev) => prev + 1);
                      setCurrentSentenceIndex(0);
                    } else if (onComplete) {
                      onComplete();
                    }
                  }}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-white dark:text-black rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/20"
                >
                  <span>
                    {currentSentenceIndex < (currentExerciseResolved.sentences?.length || 0) - 1
                      ? 'Next Variant'
                      : currentExerciseIndex < (data.exercises?.length || 0) - 1
                        ? 'Next Mission'
                        : 'Complete Phase'}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </SwipeNavigator>
    </div>
  );
};

export default SyntaxBalanceScale;
