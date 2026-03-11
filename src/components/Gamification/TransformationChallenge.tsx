import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shuffle, CheckCircle2, XOctagon, ArrowRight, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import type { ConceptBreakdownPhase, CheatCodeTransformationResult } from '../../types/schema';
import { SwipeNavigator } from '../Common/SwipeNavigator';
import { AppCard } from '../Common/AppCard';

interface TransformationChallengeProps {
  data: ConceptBreakdownPhase;
  previousResults?: CheatCodeTransformationResult[];
  onResult?: (result: CheatCodeTransformationResult) => void;
  onComplete?: () => void;
}

interface ChallengeItem {
  mechanicName: string;
  basePhrase: string;
  baseTranslation: string;
  transformationType: string;
  correctAnswer: string;
  correctTranslation: string;
  explanation: string;
  distractors: string[];
}

/**
 * Phase 4 — Transformation Challenge
 * Active exercise: Given a base sentence + transformation type, pick the correct result.
 */
export const TransformationChallenge: React.FC<TransformationChallengeProps> = ({
  data,
  previousResults = [],
  onResult,
  onComplete,
}) => {
  // Build challenge items from concept_breakdown mechanics
  const challenges = useMemo<ChallengeItem[]>(() => {
    const items: ChallengeItem[] = [];
    const mechanics = data.mechanics || [];

    mechanics.forEach((mechanic) => {
      (mechanic.practice_examples || []).forEach((example) => {
        (example.dynamic_transformations || []).forEach((trans, _tIdx) => {
          // Collect distractors from other transformations
          const distractors = example.dynamic_transformations
            .filter((t) => t.transformation_type !== trans.transformation_type)
            .map((t) => t.transformed_phrase)
            .slice(0, 2);

          if (distractors.length > 0) {
            items.push({
              mechanicName: mechanic.pattern_name,
              basePhrase: example.base_phrase,
              baseTranslation: example.base_translation,
              transformationType: trans.transformation_type,
              correctAnswer: trans.transformed_phrase,
              correctTranslation: trans.transformed_translation,
              explanation: trans.grammatical_impact_explanation,
              distractors,
            });
          }
        });
      });
    });

    return items;
  }, [data]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);

  const current = challenges[currentIndex];

  // Shuffle options for current challenge
  const options = useMemo(() => {
    if (!current) return [];
    const allOptions = [current.correctAnswer, ...current.distractors];
    return allOptions.sort(() => Math.random() - 0.5);
  }, [currentIndex, current]);

  if (!current) {
    return (
      <div className="text-center py-12 text-text-muted">
        <p className="font-bold">No transformation challenges available.</p>
      </div>
    );
  }

  const isCorrect = selectedAnswer === current.correctAnswer;

  const handleSelect = (answer: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(answer);

    const result: CheatCodeTransformationResult = {
      mechanic_name: current.mechanicName,
      base_phrase: current.basePhrase,
      transformation_type: current.transformationType,
      user_answer: answer,
      correct_answer: current.correctAnswer,
      is_correct: answer === current.correctAnswer,
      timestamp: new Date().toISOString(),
    };
    onResult?.(result);
  };

  const handleNext = () => {
    if (currentIndex < challenges.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    } else {
      onComplete?.();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setSelectedAnswer(null);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
      <SwipeNavigator
        currentIndex={currentIndex}
        total={challenges.length}
        onPrev={handlePrev}
        onNext={handleNext}
        label="Challenge"
        position="top"
      >
        {/* Base Sentence */}
        <AppCard title="Base Sentence" badge={current.mechanicName} className="border-primary/20">
          <p className="text-xl md:text-2xl font-medium text-text-primary leading-snug">
            {current.basePhrase}
          </p>
          <p className="text-sm text-text-muted italic mt-2">"{current.baseTranslation}"</p>
        </AppCard>

        {/* Transformation Prompt */}
        <div className="flex items-center gap-3 px-2">
          <Shuffle className="w-5 h-5 text-primary shrink-0" />
          <p className="text-sm font-bold text-primary uppercase tracking-widest">
            Apply: {current.transformationType}
          </p>
        </div>

        {/* Options */}
        <div className="flex flex-col gap-3">
          {options.map((option, idx) => {
            const isSelected = selectedAnswer === option;
            const isThisCorrect = option === current.correctAnswer;
            const showFeedback = selectedAnswer !== null;

            return (
              <motion.button
                key={`${currentIndex}-${idx}`}
                whileHover={!selectedAnswer ? { scale: 1.01 } : {}}
                whileTap={!selectedAnswer ? { scale: 0.98 } : {}}
                onClick={() => handleSelect(option)}
                className={clsx(
                  'w-full text-left p-4 rounded-xl border-2 transition-all duration-300 text-base md:text-lg font-medium',
                  showFeedback && isThisCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                    : showFeedback && isSelected && !isThisCorrect
                      ? 'bg-rose-500/10 border-rose-500/50 text-rose-700 dark:text-rose-300'
                      : showFeedback
                        ? 'bg-bg-surface border-border-default text-text-muted opacity-50'
                        : 'bg-bg-surface border-border-default hover:border-primary/40 text-text-primary',
                )}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {showFeedback && isThisCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  )}
                  {showFeedback && isSelected && !isThisCorrect && (
                    <XOctagon className="w-5 h-5 text-rose-500 shrink-0" />
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Feedback & Next */}
        <AnimatePresence>
          {selectedAnswer && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-4"
            >
              <AppCard
                className={clsx(
                  isCorrect
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-rose-500/30 bg-rose-500/5',
                )}
              >
                <div className="flex items-start gap-3">
                  {isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <XOctagon className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold text-text-primary mb-1">
                      {isCorrect ? 'Correct Transformation!' : "Incorrect — Here's Why"}
                    </p>
                    <p className="text-sm text-text-secondary">{current.explanation}</p>
                    {!isCorrect && (
                      <p className="text-sm text-text-muted mt-2 italic">
                        Correct: "{current.correctAnswer}" — "{current.correctTranslation}"
                      </p>
                    )}
                  </div>
                </div>
              </AppCard>

              <div className="flex justify-end">
                <button
                  onClick={handleNext}
                  className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold"
                >
                  <span>
                    {currentIndex < challenges.length - 1 ? 'Next Challenge' : 'Complete'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </SwipeNavigator>

      {/* Review History Toggle */}
      {previousResults.length > 0 && (
        <div className="border-t border-border-default pt-4">
          <button
            onClick={() => setShowReview(!showReview)}
            className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-widest hover:text-text-primary transition-colors"
          >
            <Zap className="w-4 h-4" />
            {showReview ? 'Hide' : 'Show'} Past Results ({previousResults.length})
          </button>

          <AnimatePresence>
            {showReview && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mt-3 space-y-2"
              >
                {previousResults.map((r, i) => (
                  <div
                    key={i}
                    className={clsx(
                      'p-3 rounded-lg border text-sm flex items-center justify-between',
                      r.is_correct
                        ? 'border-emerald-500/20 bg-emerald-500/5'
                        : 'border-rose-500/20 bg-rose-500/5',
                    )}
                  >
                    <div>
                      <span className="font-bold text-text-primary">{r.transformation_type}</span>
                      <span className="text-text-muted ml-2">→ {r.user_answer}</span>
                    </div>
                    {r.is_correct ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <XOctagon className="w-4 h-4 text-rose-500" />
                    )}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default TransformationChallenge;
