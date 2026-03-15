import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Send,
  CheckCircle2,
  XOctagon,
  AlertTriangle,
  ArrowRight,
  Zap,
  Loader2,
} from 'lucide-react';
import { clsx } from 'clsx';
import type {
  RealWorldPracticePhase,
  ConceptBreakdownPhase,
  CheatCodeMicroSimResult,
} from '../../types/schema';
import { SwipeNavigator } from '../Common/SwipeNavigator';
import { AppCard } from '../Common/AppCard';

interface GrammarMicroSimProps {
  realWorldData?: RealWorldPracticePhase;
  conceptData?: ConceptBreakdownPhase;
  previousResults?: CheatCodeMicroSimResult[];
  onResult?: (result: CheatCodeMicroSimResult) => void;
  onGrade?: (input: {
    context: string;
    grammarTool: string;
    expected: string;
    userInput: string;
    attemptNumber: number;
  }) => Promise<{
    score: 'perfect' | 'close' | 'needs_work';
    feedback: string;
    corrected_phrase: string | null;
    grammar_note?: string;
  }>;
  onComplete?: () => void;
}

interface SimPrompt {
  context: string;
  translation: string;
  grammarTool: string;
  formula: string;
  expectedAnswer: string;
}

const SCORE_CONFIG = {
  perfect: { icon: CheckCircle2, color: 'success', label: 'Perfect' },
  close: { icon: AlertTriangle, color: 'warning', label: 'Close' },
  needs_work: { icon: XOctagon, color: 'error', label: 'Needs Work' },
} as const;

/**
 * Phase 5 — Micro-Simulations
 * Free-form text input: user types a sentence, gets AI grading.
 */
export const GrammarMicroSim: React.FC<GrammarMicroSimProps> = ({
  realWorldData,
  conceptData,
  previousResults = [],
  onResult,
  onGrade,
  onComplete,
}) => {
  // Build prompts from real_world_practice situations + concept_breakdown mechanics
  const prompts = useMemo<SimPrompt[]>(() => {
    const items: SimPrompt[] = [];

    // Find matching formula for a grammar tool name
    const findFormula = (toolName: string): string => {
      if (!toolName || !conceptData?.mechanics) return '';
      const mechanic = conceptData.mechanics.find(
        (m) => m?.pattern_name?.toLowerCase() === toolName.toLowerCase(),
      );
      return mechanic?.structure_formula || '';
    };

    (realWorldData?.situations || []).forEach((sit) => {
      if (!sit) return;
      items.push({
        context: sit.context || 'Untitled Scenario',
        translation: sit.translation || '',
        grammarTool: sit.grammar_tool_used || '',
        formula: sit.grammar_tool_used ? findFormula(sit.grammar_tool_used) : '',
        expectedAnswer: sit.target_sentence || '',
      });
    });

    return items;
  }, [realWorldData, conceptData]);

  const [stage, setStage] = useState<'intro' | 'exercises'>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [grading, setGrading] = useState(false);
  const [gradingResult, setGradingResult] = useState<{
    score: 'perfect' | 'close' | 'needs_work';
    feedback: string;
    corrected_phrase: string | null;
    grammar_note?: string;
    attemptNumber: number;
  } | null>(null);
  const [showReview, setShowReview] = useState(false);

  const current = prompts[currentIndex];

  // Count previous attempts for this prompt
  const attemptsForCurrent = previousResults.filter((r) => r.prompt === current?.context).length;
  const isLocked = attemptsForCurrent >= 2;

  const handleSubmit = async () => {
    if (!current || !userInput.trim() || grading || isLocked) return;

    const currentAttemptNumber = attemptsForCurrent + 1; // 1 or 2
    setGrading(true);

    try {
      let result: {
        score: 'perfect' | 'close' | 'needs_work';
        feedback: string;
        corrected_phrase: string | null;
        grammar_note?: string;
      };

      if (onGrade) {
        result = await onGrade({
          context: current.context,
          grammarTool: current.grammarTool,
          expected: current.expectedAnswer,
          userInput: userInput.trim(),
          attemptNumber: currentAttemptNumber,
        });
      } else {
        // Offline fallback: basic string comparison
        const normalized = userInput
          .trim()
          .toLowerCase()
          .replace(/[?.!,]/g, '');
        const expected = current.expectedAnswer.toLowerCase().replace(/[?.!,]/g, '');
        const isExact = normalized === expected;
        const isClose =
          !isExact &&
          (normalized.includes(expected) ||
            expected.includes(normalized) ||
            normalized.split(' ').filter((w) => expected.includes(w)).length >=
              expected.split(' ').length * 0.6);

        const score = isExact
          ? ('perfect' as const)
          : isClose
            ? ('close' as const)
            : ('needs_work' as const);

        if (currentAttemptNumber === 1 && score !== 'perfect') {
          // Try 1: hint without answer
          result = {
            score,
            feedback: isClose
              ? 'Very close! Check the word order or endings and try again.'
              : 'Not quite right. Review the grammar formula above and try again.',
            corrected_phrase: null, // Don't reveal on try 1
            grammar_note: `Use the pattern: ${current.formula || current.grammarTool}`,
          };
        } else {
          // Try 2 or perfect: show answer
          result = {
            score,
            feedback: isExact
              ? 'Excellent! Your sentence matches perfectly.'
              : isClose
                ? 'Very close! Minor differences from the expected answer.'
                : 'Not quite right. Compare your answer with the correct version.',
            corrected_phrase: current.expectedAnswer,
            grammar_note: `Remember the pattern: ${current.formula || current.grammarTool}`,
          };
        }
      }

      setGradingResult({ ...result, attemptNumber: currentAttemptNumber });

      const simResult: CheatCodeMicroSimResult = {
        prompt: current.context,
        grammar_tool: current.grammarTool,
        user_attempt: userInput.trim(),
        is_correct: result.score === 'perfect',
        score: result.score,
        feedback: result.feedback,
        corrected_phrase: result.corrected_phrase,
        grammar_note: result.grammar_note,
        attempt_number: currentAttemptNumber,
        timestamp: new Date().toISOString(),
      };
      onResult?.(simResult);
    } catch {
      setGradingResult({
        score: 'needs_work',
        feedback: 'Grading failed. Your answer has been saved.',
        corrected_phrase: current.expectedAnswer,
        attemptNumber: attemptsForCurrent + 1,
      });
    } finally {
      setGrading(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < prompts.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setUserInput('');
      setGradingResult(null);
    } else {
      onComplete?.();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setUserInput('');
      setGradingResult(null);
    }
  };

  if (prompts.length === 0) {
    return (
      <div className="text-center py-12 text-text-muted">
        <p className="font-bold">No micro-simulation prompts available.</p>
      </div>
    );
  }

  if (stage === 'intro') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl mx-auto flex flex-col space-y-6"
      >
        <div className="bg-bg-surface rounded-2xl p-8 border border-border-default shadow-lg relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-primary/20 rounded-2xl text-primary">
              <Mic className="w-10 h-10" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-4">Phase 5: Micro-Simulations</h2>
          <p className="text-lg text-text-secondary mb-8 leading-relaxed">
            Put your grammar knowledge to the test. You'll be given a scenario — type the correct
            sentence using the grammar pattern you've learned. Max 2 attempts per scenario.
          </p>
          <button
            onClick={() => setStage('exercises')}
            className="btn-primary inline-flex items-center gap-2 px-8 py-3 rounded-xl font-bold"
          >
            <span>Start Simulations ({prompts.length} scenarios)</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    );
  }

  if (!current) return null;

  const scoreConfig = gradingResult ? SCORE_CONFIG[gradingResult.score] : null;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
      <SwipeNavigator
        currentIndex={currentIndex}
        total={prompts.length}
        onPrev={handlePrev}
        onNext={handleNext}
        label="Scenario"
        position="top"
      >
        {/* Scenario Card */}
        <AppCard title="Scenario" badge={current.grammarTool} className="border-primary/20">
          <p className="text-text-secondary mb-4">{current.context}</p>
          <div className="p-3 bg-bg-base rounded-lg border border-border-subtle">
            <p className="text-lg font-medium text-text-primary">"{current.translation}"</p>
          </div>
          {current.formula && (
            <div className="mt-3 font-mono text-xs bg-primary/10 border border-primary/20 p-2 rounded text-primary">
              📐 {current.formula}
            </div>
          )}
        </AppCard>

        {/* Input Area */}
        {!isLocked ? (
          <div className="space-y-3">
            <label className="text-xs font-bold text-text-muted uppercase tracking-widest block">
              ✍️ Your Response
            </label>
            <div className="relative">
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={!!gradingResult || grading}
                placeholder="Type your sentence here..."
                rows={2}
                className={clsx(
                  'w-full px-4 py-3 rounded-xl border-2 bg-bg-surface text-text-primary placeholder-text-muted/50 resize-none transition-all focus:outline-none focus:ring-2 focus:ring-primary/30',
                  gradingResult
                    ? 'border-border-default opacity-70'
                    : 'border-border-default focus:border-primary',
                )}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
              />
            </div>

            {!gradingResult && (
              <button
                onClick={handleSubmit}
                disabled={!userInput.trim() || grading}
                className={clsx(
                  'btn-primary w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all',
                  (!userInput.trim() || grading) && 'opacity-50 cursor-not-allowed',
                )}
              >
                {grading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Grading...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Response
                  </>
                )}
              </button>
            )}
          </div>
        ) : (
          <AppCard className="border-warning/20 bg-warning/5">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              <p className="text-sm text-text-secondary">
                Max attempts reached for this scenario. Review your answers below.
              </p>
            </div>

            {/* Show past attempts for this prompt in locked state */}
            {previousResults
              .filter((r) => r.prompt === current?.context)
              .map((r, i) => {
                const cfg = SCORE_CONFIG[r.score];
                return (
                  <div
                    key={i}
                    className={clsx(
                      'p-3 rounded-lg border text-sm mb-2',
                      cfg.color === 'success'
                        ? 'border-success/20 bg-success/5'
                        : cfg.color === 'warning'
                          ? 'border-warning/20 bg-warning/5'
                          : 'border-error/20 bg-error/5',
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-text-primary text-xs uppercase tracking-wider">
                        Attempt {r.attempt_number || i + 1}
                      </span>
                      <span className={`text-xs font-bold text-warning`}>{cfg.label}</span>
                    </div>
                    <p className="text-text-secondary italic">"{r.user_attempt}"</p>
                    <p className="text-text-muted text-xs mt-1">{r.feedback}</p>
                    {r.corrected_phrase && (
                      <p className="text-text-primary text-xs mt-1 font-medium">
                        → {r.corrected_phrase}
                      </p>
                    )}
                    {r.grammar_note && (
                      <p className="text-primary text-xs mt-1">📐 {r.grammar_note}</p>
                    )}
                  </div>
                );
              })}
          </AppCard>
        )}

        {/* Grading Feedback */}
        <AnimatePresence>
          {gradingResult && scoreConfig && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-4"
            >
              <AppCard
                className={clsx(
                  scoreConfig.color === 'success'
                    ? 'border-success/30 bg-success/5'
                    : scoreConfig.color === 'warning'
                      ? 'border-warning/30 bg-warning/5'
                      : 'border-error/30 bg-error/5',
                )}
              >
                <div className="flex items-start gap-3">
                  <scoreConfig.icon
                    className={clsx(
                      'w-6 h-6 shrink-0 mt-0.5',
                      scoreConfig.color === 'success'
                        ? 'text-success'
                        : scoreConfig.color === 'warning'
                          ? 'text-warning'
                          : 'text-error',
                    )}
                  />
                  <div className="space-y-2 flex-1">
                    <p className="font-bold text-text-primary">{scoreConfig.label}</p>
                    <p className="text-sm text-text-secondary">{gradingResult.feedback}</p>

                    {/* Grammar Note — always show if present */}
                    {gradingResult.grammar_note && (
                      <div className="mt-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                        <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-1">
                          📐 Grammar Rule
                        </span>
                        <p className="text-sm text-text-primary font-medium">
                          {gradingResult.grammar_note}
                        </p>
                      </div>
                    )}

                    {/* Corrected answer — only on Try 2 or perfect */}
                    {gradingResult.corrected_phrase && gradingResult.score !== 'perfect' && (
                      <div className="mt-2 p-3 bg-bg-base rounded-lg border border-border-subtle">
                        <span className="text-xs font-bold text-text-muted uppercase tracking-widest block mb-1">
                          Correct Answer
                        </span>
                        <p className="text-base font-medium text-text-primary">
                          {gradingResult.corrected_phrase}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </AppCard>

              <div className="flex justify-end gap-3">
                {/* Try Again button — only on Try 1 wrong */}
                {gradingResult.attemptNumber === 1 && gradingResult.score !== 'perfect' && (
                  <button
                    onClick={() => {
                      setUserInput('');
                      setGradingResult(null);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold border-2 border-primary text-primary hover:bg-primary/5 transition-all active:scale-95"
                  >
                    <span>Try Again</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {/* Next button — on perfect or Try 2 */}
                {(gradingResult.score === 'perfect' || gradingResult.attemptNumber >= 2) && (
                  <button
                    onClick={handleNext}
                    className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold"
                  >
                    <span>{currentIndex < prompts.length - 1 ? 'Next Scenario' : 'Complete'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </SwipeNavigator>

      {/* Review History */}
      {previousResults.length > 0 && (
        <div className="border-t border-border-default pt-4">
          <button
            onClick={() => setShowReview(!showReview)}
            className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-widest hover:text-text-primary transition-colors"
          >
            <Zap className="w-4 h-4" />
            {showReview ? 'Hide' : 'Show'} Simulation History ({previousResults.length})
          </button>

          <AnimatePresence>
            {showReview && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mt-3 space-y-2"
              >
                {previousResults.map((r, i) => {
                  const cfg = SCORE_CONFIG[r.score];
                  return (
                    <div
                      key={i}
                      className={clsx(
                        'p-3 rounded-lg border text-sm',
                        cfg.color === 'success'
                          ? 'border-success/20 bg-success/5'
                          : cfg.color === 'warning'
                            ? 'border-warning/20 bg-warning/5'
                            : 'border-error/20 bg-error/5',
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-text-primary text-xs uppercase tracking-wider">
                          {r.grammar_tool}
                        </span>
                        <span
                          className={clsx(
                            'text-xs font-bold',
                            cfg.color === 'success'
                              ? 'text-success'
                              : cfg.color === 'warning'
                                ? 'text-warning'
                                : 'text-error',
                          )}
                        >
                          {cfg.label}
                        </span>
                      </div>
                      <p className="text-text-secondary">{r.user_attempt}</p>
                      {r.score !== 'perfect' && (
                        <p className="text-text-muted text-xs mt-1 italic">
                          → {r.corrected_phrase}
                        </p>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default GrammarMicroSim;
