import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, BrainCircuit, Activity, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import type { BlueprintConstructorPhase, BlueprintConstructorBlueprint } from '../../types/schema';
import { SwipeNavigator } from '../Common/SwipeNavigator';

interface BlueprintConstructorProps {
  data: BlueprintConstructorPhase;
  onComplete?: () => void;
}

export const BlueprintConstructor: React.FC<BlueprintConstructorProps> = ({ data, onComplete }) => {
  const [stage, setStage] = useState<'intro' | 'exercises'>('intro');
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const currentExercise = data.exercises?.[currentExerciseIndex];

  const shuffledBlueprints = useMemo(() => {
    if (!currentExercise?.blueprints) return [];
    return [...currentExercise.blueprints].sort(() => Math.random() - 0.5);
  }, [currentExerciseIndex, currentExercise]);

  const handleSelect = (_blueprint: BlueprintConstructorBlueprint, blueprintKey: string) => {
    if (revealedIds.includes(blueprintKey)) return;
    setRevealedIds((prev) => [...prev, blueprintKey]);
  };

  const handlePrev = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex((prev) => prev - 1);
      setRevealedIds([]);
    }
  };

  const handleNext = () => {
    if (currentExerciseIndex < (data.exercises?.length || 0) - 1) {
      setCurrentExerciseIndex((prev) => prev + 1);
      setRevealedIds([]);
    } else if (onComplete) {
      onComplete();
    }
  };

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
              <BrainCircuit className="w-10 h-10" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-4">
            Phase 1: Blueprint Constructor
          </h2>
          <p className="text-lg text-text-secondary mb-8 leading-relaxed">{data.introduction}</p>
          <button
            onClick={() => setStage('exercises')}
            className="btn-primary inline-flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
          >
            <span>Start Construction ({data.exercises?.length || 0} stages)</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    );
  }

  if (!currentExercise) return null;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
      {/* Navigation */}
      <SwipeNavigator
        currentIndex={currentExerciseIndex}
        total={data.exercises?.length || 0}
        onPrev={handlePrev}
        onNext={handleNext}
        label="Mission"
        position="top"
      >
        {/* Header / Scenario Goal */}
        <div className="bg-bg-surface rounded-2xl p-6 border border-border-default shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary/20 rounded-lg text-primary">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold tracking-widest text-primary uppercase">
              Communication Goal
            </h3>
          </div>
          <p className="text-xl md:text-2xl font-medium text-text-primary leading-snug">
            {currentExercise.scenario_goal}
          </p>
        </div>

        {/* Blueprints Selection */}
        <div className="flex flex-col space-y-3">
          {shuffledBlueprints.map((blueprint, index) => {
            const blueprintKey = blueprint.id || `blueprint-${index}`;
            const isRevealed = revealedIds.includes(blueprintKey);
            const showFeedback = isRevealed;

            return (
              <motion.button
                key={blueprintKey}
                whileHover={!isRevealed ? { scale: 1.01 } : {}}
                whileTap={!isRevealed ? { scale: 0.98 } : {}}
                onClick={() => handleSelect(blueprint, blueprintKey)}
                className={clsx(
                  'relative w-full text-left p-5 rounded-xl border transition-all duration-300 flex flex-col gap-3',
                  isRevealed
                    ? blueprint.is_correct
                      ? 'bg-success/10 border-success/50 shadow-[0_0_15px_rgba(var(--color-success),0.15)] ring-1 ring-success/20'
                      : 'bg-error/10 border-error/50'
                    : 'bg-bg-surface border-border-default hover:border-primary/50 hover:shadow-primary/10 shadow-sm',
                )}
              >
                <div className="flex flex-col w-full gap-2">
                  <div className="flex items-center justify-between w-full">
                    <h4
                      className={clsx(
                        'font-bold text-lg md:text-xl',
                        isRevealed && blueprint.is_correct
                          ? 'text-success'
                          : isRevealed && !blueprint.is_correct
                            ? 'text-error'
                            : 'text-text-primary',
                      )}
                    >
                      {blueprint.name || `Strategy ${blueprint.id}`}
                    </h4>

                    {showFeedback && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="shrink-0 ml-4"
                      >
                        {blueprint.is_correct ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        ) : (
                          <XCircle className="w-6 h-6 text-rose-500" />
                        )}
                      </motion.div>
                    )}
                  </div>

                  <div className="flex items-center justify-between w-full">
                    <code
                      className={clsx(
                        'px-3 py-1.5 rounded-md text-sm md:text-base font-mono font-medium tracking-tight',
                        isRevealed && blueprint.is_correct
                          ? 'bg-success/20 text-success'
                          : isRevealed && !blueprint.is_correct
                            ? 'bg-error/20 text-error'
                            : 'bg-bg-elevated text-text-secondary',
                      )}
                    >
                      {blueprint.structure_formula}
                    </code>
                  </div>
                </div>

                {/* Example Sentence Preview */}
                <div>
                  <div className="text-sm md:text-base text-text-secondary italic">
                    "{blueprint.example_sentence}"
                  </div>
                  {blueprint.translation && (
                    <div className="text-sm md:text-base text-text-muted mt-1">
                      {blueprint.translation}
                    </div>
                  )}
                </div>

                {/* X-Ray Feedback Expansion */}
                <AnimatePresence>
                  {showFeedback && (
                    <motion.div
                      key="feedback-expansion"
                      initial={{ height: 0, opacity: 0, marginTop: 0 }}
                      animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
                      exit={{ height: 0, opacity: 0, marginTop: 0 }}
                      className="overflow-hidden"
                    >
                      <div
                        className={clsx(
                          'p-4 rounded-lg text-sm md:text-base border-t',
                          blueprint.is_correct
                            ? 'bg-success/10 text-success border-success/20'
                            : 'bg-error/10 text-error border-error/20',
                        )}
                      >
                        <div className="flex items-start gap-2">
                          <Activity
                            className={clsx(
                              'w-5 h-5 mt-0.5 shrink-0',
                              blueprint.is_correct ? 'text-success' : 'text-error',
                            )}
                          />
                          <div>
                            <span className="font-bold block mb-1">
                              {blueprint.is_correct
                                ? 'Structural Integrity Confirmed'
                                : 'X-Ray Analysis: Structure Failed'}
                            </span>
                            {blueprint.explanation_xray}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>

        {/* Next Button */}
        <AnimatePresence>
          {revealedIds.some(
            (id) => shuffledBlueprints.find((b) => (b.id || '') === id)?.is_correct,
          ) && (
            <motion.div
              key="next-action"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex justify-end pt-4"
            >
              <button
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/20"
              >
                <span>
                  {currentExerciseIndex < (data.exercises?.length || 0) - 1
                    ? 'Next Mission'
                    : 'Complete Phase'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </SwipeNavigator>
    </div>
  );
};

export default BlueprintConstructor;
