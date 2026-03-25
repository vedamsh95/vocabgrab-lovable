import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings2,
  ArrowRight,
  Wrench,
  Lightbulb,
  BookOpen,
  CheckCircle2,
  XOctagon,
  Eye,
  EyeOff,
  HelpCircle,
  Undo2,
} from 'lucide-react';
import { clsx } from 'clsx';
import type {
  ConceptBreakdownPhase,
  ConceptMechanic,
  BlueprintConstructorBlueprint,
} from '../../types/schema';
import { SwipeNavigator } from '../Common/SwipeNavigator';
import { AppCard } from '../Common/AppCard';

interface LogicSwitchboardProps {
  conceptData?: ConceptBreakdownPhase;
  blueprints?: BlueprintConstructorBlueprint[];
  legacyData?: any;
  onComplete?: () => void;
}

// Per-switch prediction state
interface PredictionState {
  /** null = untouched, 'predicting' = input shown, 'revealed' = answer shown */
  stage: 'untouched' | 'predicting' | 'revealed';
  userPrediction: string;
  isCorrect: boolean | null;
  /** Whether hint mode (jumbled chips) is active */
  hintMode: boolean;
  /** Indices of chips selected in order (hint mode) */
  selectedChipIndices: number[];
}

// Normalize comparison: lowercase, strip punctuation/extra spaces
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[?.!,;:'"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const LogicSwitchboard: React.FC<LogicSwitchboardProps> = ({
  conceptData,
  legacyData,
  onComplete,
  blueprints,
}) => {
  const intro = conceptData?.topic_introduction || legacyData?.introduction;
  const tools: ConceptMechanic[] = useMemo(() => {
    // Max tools = number of blueprints provided (typically 5)
    const maxTools = blueprints?.length || 5;

    if (conceptData?.mechanics && Array.isArray(conceptData.mechanics)) {
      return (
        conceptData.mechanics
          .map((m) => {
            // Resolve from blueprints if ID is present
            const resolvedBlueprint = blueprints?.find((b) => b.id === m.target_blueprint_id);
            return {
              ...m,
              pattern_name: m.pattern_name || resolvedBlueprint?.name || 'Unknown Pattern',
              structure_formula:
                m.structure_formula || resolvedBlueprint?.structure_formula || 'Unknown Formula',
            };
          })
          // Filter out empty/invalid tools (ones without any meaningful content)
          .filter((t) => {
            const hasName = t.pattern_name && t.pattern_name !== 'Unknown Pattern';
            const hasFormula = t.structure_formula && t.structure_formula !== 'Unknown Formula';
            const hasModel = t.mental_model && t.mental_model.length > 0;
            return hasName || hasFormula || hasModel;
          })
          // Cap at exactly the number of input blueprints
          .slice(0, maxTools)
      );
    }

    return [
      legacyData?.tool_1,
      legacyData?.tool_2,
      legacyData?.tool_3,
      legacyData?.tool_4,
      legacyData?.tool_5,
    ]
      .filter(Boolean)
      .map((t: any) => ({
        pattern_name: t.pattern_name || t.name || '',
        structure_formula: t.structure_formula || t.rule_formula || '',
        mental_model: t.mental_model || t.spatial_metaphor || '',
        usage_scenario: t.usage_scenario || '',
        practice_examples: (t.practice_examples || t.practice_sentences || []).map((ps: any) => ({
          base_phrase: ps.base_phrase || ps.base_sentence,
          base_translation: ps.base_translation,
          dynamic_transformations: (ps.logic_switches || []).map((ls: any) => ({
            id: ls.id,
            transformation_type: ls.name || ls.id,
            description: ls.description,
            transformed_phrase: ls.transformed_sentence,
            transformed_translation: ls.transformed_translation,
            grammatical_impact_explanation: ls.structural_change_explanation,
          })),
        })),
      }))
      .slice(0, maxTools);
  }, [conceptData, legacyData, blueprints]);

  const [activeToolIndex, setActiveToolIndex] = useState(0);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [activeSwitchId, setActiveSwitchId] = useState<string | null>(null);

  // Prediction state keyed by "toolIdx-sentenceIdx-switchId"
  const [predictions, setPredictions] = useState<Record<string, PredictionState>>({});

  const getPredictionKey = (switchId: string) =>
    `${activeToolIndex}-${currentSentenceIndex}-${switchId}`;

  const getPrediction = (switchId: string): PredictionState =>
    predictions[getPredictionKey(switchId)] || {
      stage: 'untouched',
      userPrediction: '',
      isCorrect: null,
      hintMode: false,
      selectedChipIndices: [],
    };

  const updatePrediction = useCallback(
    (switchId: string, update: Partial<PredictionState>) => {
      const key = getPredictionKey(switchId);
      setPredictions((prev) => ({
        ...prev,
        [key]: {
          ...(prev[key] || {
            stage: 'untouched',
            userPrediction: '',
            isCorrect: null,
            hintMode: false,
            selectedChipIndices: [],
          }),
          ...update,
        },
      }));
    },
    // Adding getPredictionKey to deps wouldn't change anything since it relies on state already captured here
    [activeToolIndex, currentSentenceIndex],
  );

  const activeTool = tools[activeToolIndex];
  if (!activeTool) return null;

  const activeSentence = activeTool.practice_examples?.[currentSentenceIndex];
  if (!activeSentence) return null;

  // What to show in the output display
  const activeSwitchData = activeSentence.dynamic_transformations.find(
    (s) => (s as any).id === activeSwitchId || s.transformation_type === activeSwitchId,
  );
  const activePrediction = activeSwitchId ? getPrediction(activeSwitchId) : null;

  // Show transformed sentence only after reveal
  const showTransformed = activePrediction?.stage === 'revealed';
  const currentDisplaySentence =
    showTransformed && activeSwitchData
      ? activeSwitchData.transformed_phrase
      : activeSentence.base_phrase;
  const currentDisplayTranslation =
    showTransformed && activeSwitchData
      ? activeSwitchData.transformed_translation
      : activeSentence.base_translation;

  const handleSwitchToggle = (switchId: string) => {
    if (activeSwitchId === switchId) {
      setActiveSwitchId(null);
      return;
    }
    setActiveSwitchId(switchId);
    const pred = getPrediction(switchId);
    if (pred.stage === 'untouched') {
      updatePrediction(switchId, { stage: 'predicting' });
    }
  };

  const handleSubmitPrediction = (switchId: string) => {
    const pred = getPrediction(switchId);
    const switchData = activeSentence.dynamic_transformations.find(
      (s) => (s as any).id === switchId || s.transformation_type === switchId,
    );
    if (!switchData) return;

    const userNorm = normalize(pred.userPrediction);
    const correctNorm = normalize(switchData.transformed_phrase);
    const isCorrect = userNorm === correctNorm;

    // Also check partial match (>60% word overlap)
    const userWords = userNorm.split(' ');
    const correctWords = correctNorm.split(' ');
    const overlap = userWords.filter((w) => correctWords.includes(w)).length;
    const isClose = !isCorrect && overlap >= correctWords.length * 0.6;

    updatePrediction(switchId, {
      stage: 'revealed',
      isCorrect: isCorrect || isClose,
    });

    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(isCorrect || isClose ? [30] : [50, 30, 50]);
    }
  };

  const handleSkipToReveal = (switchId: string) => {
    updatePrediction(switchId, {
      stage: 'revealed',
      isCorrect: null, // skipped — no score
    });
  };

  const handleToolChange = (index: number) => {
    setActiveToolIndex(index);
    setCurrentSentenceIndex(0);
    setActiveSwitchId(null);
  };

  const handlePrevSentence = () => {
    if (currentSentenceIndex > 0) {
      setCurrentSentenceIndex((prev) => prev - 1);
      setActiveSwitchId(null);
    }
  };

  const handleNextSentence = () => {
    if (currentSentenceIndex < (activeTool.practice_examples?.length || 0) - 1) {
      setCurrentSentenceIndex((prev) => prev + 1);
      setActiveSwitchId(null);
    }
  };

  // Count how many switches in current scenario are revealed
  const revealedCount = activeSentence.dynamic_transformations.filter((t) => {
    const key = (t as any).id || t.transformation_type;
    return getPrediction(key).stage === 'revealed';
  }).length;
  const totalSwitches = activeSentence.dynamic_transformations.length;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
      {/* Phase Intro Header */}
      <AppCard
        title="Grammar Toolbox"
        subtitle={intro}
        className="border-primary/20"
        headerClassName="border-primary/10"
      >
        <div className="flex items-center gap-3 -mt-2">
          <Wrench className="w-4 h-4 text-primary" />
          <span className="text-xs font-bold text-text-muted uppercase tracking-widest">
            Predict → Verify → Learn
          </span>
        </div>
      </AppCard>

      {/* Tool Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
        {tools.map((tool, index) => (
          <button
            key={`tool-nav-${index}`}
            onClick={() => handleToolChange(index)}
            className={clsx(
              'snap-center shrink-0 px-4 py-2.5 rounded-xl font-bold text-sm tracking-wide transition-all border',
              activeToolIndex === index
                ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                : 'bg-bg-surface text-text-muted border-border-default hover:bg-bg-elevated hover:text-text-primary',
            )}
          >
            {tool.pattern_name}
          </button>
        ))}
      </div>

      {/* Active Tool View */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`tool-view-${activeToolIndex}-${currentSentenceIndex}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="flex flex-col space-y-4"
        >
          {/* Mental Blueprint + Scenario Counter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 bg-primary/5 rounded-xl p-4 border border-primary/20 flex gap-3">
              <Lightbulb className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <span className="text-sm font-bold text-text-primary block mb-1">
                  Mental Blueprint
                </span>
                <span className="text-sm text-text-secondary">
                  {activeTool.mental_model}
                  {activeTool.structure_formula && (
                    <div className="mt-2 font-mono text-xs bg-primary/10 border border-primary/20 p-2 rounded text-primary">
                      📐 {activeTool.structure_formula}
                    </div>
                  )}
                </span>
              </div>
            </div>

            {/* Mastery Progress */}
            <div className="shrink-0 flex items-center justify-center bg-bg-elevated rounded-xl p-4 border border-border-default">
              <div className="text-center">
                <span className="text-xs font-bold text-text-muted uppercase block mb-1">
                  Mastered
                </span>
                <span className="text-lg font-bold text-text-primary">
                  {revealedCount} / {totalSwitches}
                </span>
              </div>
            </div>
          </div>

          {/* The Output Display */}
          <div className="bg-bg-surface rounded-2xl p-6 border border-border-default shadow-inner relative overflow-hidden transition-all duration-500">
            {/* Status Label */}
            <div
              className={clsx(
                'absolute top-4 right-4 text-[10px] font-bold tracking-widest uppercase px-2 py-1 rounded border',
                showTransformed
                  ? 'bg-primary/10 text-primary border-primary/20'
                  : activePrediction?.stage === 'predicting'
                    ? 'bg-primary/10 text-primary border-primary/20 animate-pulse'
                    : 'bg-bg-elevated text-text-muted border-border-subtle',
              )}
            >
              {showTransformed
                ? 'Transformed'
                : activePrediction?.stage === 'predicting'
                  ? 'Predict Mode'
                  : 'Base State'}
            </div>

            <div className="flex flex-col items-center justify-center min-h-[120px] text-center space-y-2 mt-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentDisplaySentence || 'empty'}
                  initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                  transition={{ duration: 0.3 }}
                  className="text-2xl md:text-3xl font-medium text-text-primary"
                >
                  {currentDisplaySentence}
                </motion.div>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentDisplayTranslation || 'empty_trans'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm text-text-muted italic"
                >
                  "{currentDisplayTranslation}"
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Prediction Input Area (active when a switch is in 'predicting' stage) */}
          <AnimatePresence>
            {activeSwitchId && activePrediction?.stage === 'predicting' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-primary/5 rounded-xl p-4 border border-primary/20 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-widest">
                    <EyeOff className="w-4 h-4" />
                    <span>
                      Predict: Apply "{activeSwitchData?.transformation_type}" to the sentence
                    </span>
                  </div>

                  {/* Hint Mode: Jumbled Word Chips */}
                  {activePrediction.hintMode ? (
                    <HintChips
                      correctPhrase={activeSwitchData?.transformed_phrase || ''}
                      switchId={activeSwitchId}
                      prediction={activePrediction}
                      onUpdate={updatePrediction}
                      onSubmit={() => handleSubmitPrediction(activeSwitchId)}
                    />
                  ) : (
                    /* Free Text Input */
                    <textarea
                      value={activePrediction.userPrediction}
                      onChange={(e) =>
                        updatePrediction(activeSwitchId, { userPrediction: e.target.value })
                      }
                      placeholder="Type what you think the transformed sentence would be..."
                      rows={2}
                      className="w-full px-4 py-3 rounded-xl border-2 border-primary/30 bg-bg-surface text-text-primary placeholder-text-muted/50 resize-none transition-all focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-base"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSubmitPrediction(activeSwitchId);
                        }
                      }}
                    />
                  )}

                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSkipToReveal(activeSwitchId)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Just Show Me</span>
                      </button>

                      {!activePrediction.hintMode && (
                        <button
                          onClick={() =>
                            updatePrediction(activeSwitchId, {
                              hintMode: true,
                              userPrediction: '',
                              selectedChipIndices: [],
                            })
                          }
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-all border border-primary/20"
                        >
                          <HelpCircle className="w-4 h-4" />
                          <span>Need a Hint?</span>
                        </button>
                      )}
                    </div>

                    {!activePrediction.hintMode && (
                      <button
                        onClick={() => handleSubmitPrediction(activeSwitchId)}
                        disabled={!activePrediction.userPrediction.trim()}
                        className={clsx(
                          'flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95',
                          activePrediction.userPrediction.trim()
                            ? 'bg-primary text-white hover:opacity-90 shadow-lg shadow-primary/20'
                            : 'bg-bg-elevated text-text-muted cursor-not-allowed',
                        )}
                      >
                        Check My Prediction
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Prediction Result (after reveal, if user predicted) */}
          <AnimatePresence>
            {activeSwitchId &&
              activePrediction?.stage === 'revealed' &&
              activePrediction.userPrediction.trim() && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div
                    className={clsx(
                      'rounded-xl p-4 border flex items-start gap-3',
                      activePrediction.isCorrect
                        ? 'bg-success/5 border-success/20'
                        : 'bg-error/5 border-error/20',
                    )}
                  >
                    {activePrediction.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
                    ) : (
                      <XOctagon className="w-5 h-5 text-error shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-text-primary">
                        {activePrediction.isCorrect ? 'Great prediction!' : 'Not quite — compare:'}
                      </p>
                      {!activePrediction.isCorrect && (
                        <div className="space-y-1.5">
                          <p className="text-xs text-text-muted">
                            <span className="font-bold">You wrote:</span>{' '}
                            <span className="line-through opacity-60">
                              {activePrediction.userPrediction}
                            </span>
                          </p>
                          <p className="text-xs text-text-secondary">
                            <span className="font-bold">Correct:</span>{' '}
                            {activeSwitchData?.transformed_phrase}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
          </AnimatePresence>

          {/* Sentence Navigation */}
          <SwipeNavigator
            currentIndex={currentSentenceIndex}
            total={activeTool.practice_examples?.length || 1}
            onPrev={handlePrevSentence}
            onNext={handleNextSentence}
            label="Scenario"
          >
            {/* Structural Change X-Ray (Only visible after reveal) */}
            <AnimatePresence>
              {activeSwitchData && showTransformed && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/20 flex gap-3">
                    <BookOpen className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="text-sm font-bold text-text-primary block mb-1">
                        Structural Change
                      </span>
                      <span className="text-sm text-text-secondary">
                        {activeSwitchData.grammatical_impact_explanation}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* The Switches */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeSentence.dynamic_transformations.map((logicSwitch) => {
                const switchIdKey = (logicSwitch as any).id || logicSwitch.transformation_type;
                const isActive = activeSwitchId === switchIdKey;
                const pred = getPrediction(switchIdKey);
                const isRevealed = pred.stage === 'revealed';
                const isPredicting = pred.stage === 'predicting';

                return (
                  <button
                    key={switchIdKey}
                    onClick={() => handleSwitchToggle(switchIdKey)}
                    className={clsx(
                      'relative flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all duration-300 group overflow-hidden active:scale-[0.97]',
                      isActive && isPredicting
                        ? 'bg-primary border-primary shadow-md text-white'
                        : isRevealed && pred.isCorrect
                          ? 'bg-success/10 border-success/40 text-success'
                          : isRevealed && pred.isCorrect === false
                            ? 'bg-error/10 border-error/40 text-error'
                            : isRevealed
                              ? 'bg-bg-elevated border-primary/30 text-text-primary'
                              : isActive
                                ? 'bg-primary border-primary shadow-md text-white'
                                : 'bg-bg-surface border-border-default hover:border-primary/30 text-text-secondary hover:translate-y-[-2px] hover:shadow-sm',
                    )}
                  >
                    {/* Status indicator */}
                    <div
                      className={clsx(
                        'absolute top-3 right-3 w-2 h-2 rounded-full transition-colors',
                        isRevealed && pred.isCorrect
                          ? 'bg-success shadow-[0_0_8px_rgba(var(--color-success),0.6)]'
                          : isRevealed
                            ? 'bg-primary shadow-[0_0_8px_rgba(var(--color-primary),0.4)]'
                            : isPredicting
                              ? 'bg-primary animate-pulse'
                              : 'bg-border-default',
                      )}
                    />

                    <Settings2
                      className={clsx(
                        'w-6 h-6 mb-2 transition-transform duration-500',
                        (isActive || isRevealed) && 'rotate-90',
                      )}
                    />
                    <span className="text-sm font-bold tracking-tight mb-1">
                      {logicSwitch.transformation_type}
                    </span>
                    <span
                      className={clsx(
                        'text-xs leading-tight',
                        isActive && (isPredicting || !isRevealed)
                          ? 'text-white/80'
                          : 'text-text-muted',
                      )}
                    >
                      {isRevealed
                        ? pred.isCorrect
                          ? '✓ Predicted correctly'
                          : pred.isCorrect === false
                            ? '✗ Review explanation'
                            : '👁 Viewed'
                        : isPredicting
                          ? 'Type your prediction...'
                          : (logicSwitch as any).description || 'Tap to predict'}
                    </span>
                  </button>
                );
              })}
            </div>
          </SwipeNavigator>
        </motion.div>
      </AnimatePresence>

      {onComplete && (
        <div className="flex justify-center mt-8">
          <button
            onClick={onComplete}
            className="btn-primary px-8 py-3 rounded-full font-bold tracking-wide hover:scale-105 transition-transform flex items-center gap-2"
          >
            Mastery Complete <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

/**
 * HintChips — Jumbled word assembly subcomponent for hint mode.
 * Shows the correct answer's words shuffled as tappable chips.
 */
const HintChips: React.FC<{
  correctPhrase: string;
  switchId: string;
  prediction: PredictionState;
  onUpdate: (switchId: string, update: Partial<PredictionState>) => void;
  onSubmit: () => void;
}> = ({ correctPhrase, switchId, prediction, onUpdate, onSubmit }) => {
  // Memoize shuffled word list (stable per correctPhrase)
  const shuffledWords = useMemo(() => {
    const words = correctPhrase.split(/\s+/).filter(Boolean);
    // Fisher-Yates shuffle
    const shuffled = [...words];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, [correctPhrase]);

  const selectedIndices = prediction.selectedChipIndices;
  const allSelected = selectedIndices.length === shuffledWords.length;

  const handleChipTap = (chipIndex: number) => {
    if (selectedIndices.includes(chipIndex)) return;

    const newSelected = [...selectedIndices, chipIndex];
    const newSentence = newSelected.map((i) => shuffledWords[i]).join(' ');

    onUpdate(switchId, {
      selectedChipIndices: newSelected,
      userPrediction: newSentence,
    });

    // Haptic on tap
    if (navigator.vibrate) {
      navigator.vibrate(15);
    }

    // Auto-submit when all chips selected
    if (newSelected.length === shuffledWords.length) {
      // Brief delay to show the completed sentence before reveal
      setTimeout(() => onSubmit(), 400);
    }
  };

  const handleUndo = () => {
    if (selectedIndices.length === 0) return;
    const newSelected = selectedIndices.slice(0, -1);
    const newSentence = newSelected.map((i) => shuffledWords[i]).join(' ');
    onUpdate(switchId, {
      selectedChipIndices: newSelected,
      userPrediction: newSentence,
    });
  };

  return (
    <div className="space-y-3">
      {/* Built Sentence Preview */}
      <div className="min-h-[48px] px-4 py-3 rounded-xl border-2 border-dashed border-primary/30 bg-bg-surface flex flex-wrap items-center gap-1.5">
        {selectedIndices.length === 0 ? (
          <span className="text-text-muted/50 text-sm italic">Tap words in order...</span>
        ) : (
          selectedIndices.map((chipIdx, pos) => (
            <motion.span
              key={`built-${pos}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-block px-2.5 py-1 bg-primary/20 text-primary rounded-lg text-sm font-medium border border-primary/30"
            >
              {shuffledWords[chipIdx]}
            </motion.span>
          ))
        )}
        {selectedIndices.length > 0 && (
          <button
            onClick={handleUndo}
            className="ml-auto p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all active:scale-90"
            title="Undo last word"
          >
            <Undo2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Shuffled Chip Pool */}
      <div className="flex flex-wrap gap-2">
        {shuffledWords.map((word, idx) => {
          const isUsed = selectedIndices.includes(idx);
          return (
            <motion.button
              key={`chip-${idx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: isUsed ? 0.3 : 1, y: 0, scale: isUsed ? 0.9 : 1 }}
              transition={{ delay: idx * 0.04 }}
              disabled={isUsed}
              onClick={() => handleChipTap(idx)}
              className={clsx(
                'px-3.5 py-2 rounded-xl text-sm font-bold border transition-all active:scale-95',
                isUsed
                  ? 'bg-bg-elevated border-border-subtle text-text-muted/30 cursor-not-allowed line-through'
                  : 'bg-bg-surface border-border-default text-text-primary hover:border-amber-500/40 hover:bg-amber-500/5 hover:shadow-sm',
              )}
            >
              {word}
            </motion.button>
          );
        })}
      </div>

      {/* Manual Submit (if user wants to check before all chips) */}
      {!allSelected && selectedIndices.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={onSubmit}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-primary text-white dark:text-black hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all active:scale-95"
          >
            Check Now
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default LogicSwitchboard;
