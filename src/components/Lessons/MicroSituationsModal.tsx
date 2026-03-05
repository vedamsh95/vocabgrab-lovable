import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Sparkles, HelpCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { aiService } from '../../lib/aiService';
import type {
  MicroSituationPrompt,
  MicroSituationResult,
  BlueprintLesson,
} from '../../types/schema';
import { updateStudySet } from '../../lib/storage';
import TTSButton from '../Common/TTSButton';
import { AppButton } from '../Common/AppButton';
import { AppModal } from '../Common/AppModal';

interface MicroSituationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  situations: MicroSituationPrompt[];
  archetypeId: string;
  targetLanguage: string;
  nativeLanguage: string;
  cefrLevel: string;
  difficulty: string;
  lesson: BlueprintLesson;
  activeSet: any;
}

export const MicroSituationsModal: React.FC<MicroSituationsModalProps> = ({
  isOpen,
  onClose,
  situations,
  archetypeId,
  targetLanguage,
  nativeLanguage,
  cefrLevel,
  difficulty,
  lesson,
  activeSet,
}) => {
  const phaseData = lesson.archetype_phases?.[archetypeId];
  // To trigger React re-renders while keeping `lesson` as Source of Truth
  const [localResults, setLocalResults] = useState<MicroSituationResult[]>(
    phaseData?.micro_situation_results || [],
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAttempt, setUserAttempt] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!situations || situations.length === 0) return null;

  const currentSituation = situations[currentIdx] || { scenario_description: '', instruction: '' };
  const currentAttempts = localResults.filter((r) => r.prompt_index === currentIdx);
  const hasPerfect = currentAttempts.some((r) => r.score === 'perfect');
  const isLocked = currentAttempts.length >= 2 || hasPerfect;

  // We consider the drill complete if they are on the last question AND it is locked.
  const isComplete = currentIdx >= situations.length - 1 && isLocked;

  const handleEvaluate = async () => {
    if (!userAttempt.trim() || isLocked) return;

    setIsEvaluating(true);
    setError(null);

    try {
      const response = await aiService.blueprintQuestion({
        targetLanguage,
        nativeLanguage,
        cefrLevel: cefrLevel as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
        difficulty,
        subType: 'micro_situation',
        situationDescription: currentSituation.scenario_description,
        expectedPhrase: currentSituation.instruction,
        archetypeContext: archetypeId,
        userAttempt: userAttempt,
      });

      const newResult = { ...response, prompt_index: currentIdx } as MicroSituationResult;

      // Persist globally
      if (phaseData) {
        if (!phaseData.micro_situation_results) phaseData.micro_situation_results = [];
        phaseData.micro_situation_results.push(newResult);
        if (activeSet?.userId) {
          updateStudySet(activeSet, activeSet.userId);
        }
      }

      // Update local to trigger UI change
      setLocalResults((prev) => [...prev, newResult]);
      // Clear their input box if they get to try again
      setUserAttempt('');
    } catch (err: any) {
      setError(err.message || 'Failed to evaluate response. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNext = () => {
    if (currentIdx < situations.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setUserAttempt('');
      setError(null);
    }
  };

  const getEfficacyColor = (score: string) => {
    if (score === 'perfect') return 'text-success bg-success/10 border-success/30';
    if (score === 'close') return 'text-warning bg-warning/10 border-warning/30';
    return 'text-danger bg-danger/10 border-danger/30';
  };

  return (
    <div className="w-full bg-bg-surface border border-border-default rounded-3xl shadow-sm overflow-hidden flex flex-col mt-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col"
      >
        <div className="p-6 border-b border-border-default flex justify-between items-center bg-bg-elevated relative overflow-hidden">
          <div className="absolute top-0 right-10 p-2 opacity-5 scale-150 rotate-12 text-primary">
            <Brain size={100} />
          </div>
          <div className="flex items-center gap-3 relative z-10">
            <div>
              <h2 className="text-xl font-bold text-text-primary">Micro-Situations</h2>
              <p className="text-sm text-text-muted">Rapid-fire tactical decisions</p>
            </div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Tabs */}
          <div className="flex gap-2 bg-bg-elevated p-1.5 rounded-xl">
            {situations.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIdx(idx)}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${
                  currentIdx === idx
                    ? 'bg-bg-surface text-primary shadow-sm border border-border-default'
                    : 'text-text-muted hover:text-text-primary hover:bg-bg-surface/50'
                }`}
              >
                Situation {idx + 1}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="bg-bg-elevated border border-border-default rounded-2xl p-6">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <HelpCircle size={16} />
                  <span className="text-xs font-bold uppercase tracking-widest">The Situation</span>
                </div>
                <p className="text-lg text-text-primary leading-relaxed">
                  {currentSituation.scenario_description}
                </p>
                {currentSituation.instruction && (
                  <p className="text-sm text-text-muted mt-2 font-medium">
                    {currentSituation.instruction}
                  </p>
                )}
              </div>

              {/* Render History of Attempts */}
              {currentAttempts.length > 0 && (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="space-y-4">
                    <div className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2 border-b border-border-subtle pb-2">
                      Attempt History
                    </div>
                    {currentAttempts.map((attempt, idx) => (
                      <div
                        key={idx}
                        className="bg-bg-elevated border border-border-default p-4 rounded-2xl relative"
                      >
                        <div className="absolute top-0 right-0 p-3 opacity-20 font-black text-4xl text-text-muted">
                          #{idx + 1}
                        </div>
                        <div className="mb-4 relative z-10">
                          <span className="text-[10px] uppercase font-bold text-text-muted block mb-1">
                            You said:
                          </span>
                          <p className="text-text-primary text-sm italic font-medium">
                            "{attempt.user_attempt}"
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mb-4 relative z-10">
                          <div
                            className={clsx(
                              'p-3 rounded-xl border flex flex-col justify-center items-center text-center gap-1',
                              getEfficacyColor(attempt.score),
                            )}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                              Score
                            </span>
                            <span className="text-lg font-black capitalize">
                              {attempt.score.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="bg-bg-base border border-border-subtle p-3 rounded-xl flex items-center">
                            <p className="text-xs text-text-secondary italic">
                              "{attempt.feedback}"
                            </p>
                          </div>
                        </div>

                        <div className="bg-bg-base border border-border-subtle rounded-xl p-4 space-y-3 relative z-10">
                          {attempt.corrected_phrase && (
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-widest text-primary block mb-1">
                                Corrected Phrase
                              </span>
                              <div className="flex items-center gap-3">
                                <p className="text-text-primary text-sm font-medium">
                                  {attempt.corrected_phrase}
                                </p>
                                <TTSButton
                                  text={attempt.corrected_phrase}
                                  language={targetLanguage}
                                />
                              </div>
                            </div>
                          )}

                          {attempt.native_hack && (
                            <div className="pt-3 border-t border-border-subtle">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-success block mb-1">
                                Native Hack
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="text-base font-bold text-text-primary">
                                  {attempt.native_hack}
                                </span>
                                <TTSButton text={attempt.native_hack} language={targetLanguage} />
                              </div>
                              {attempt.native_hack_explanation && (
                                <p className="text-[11px] text-text-secondary mt-1">
                                  {attempt.native_hack_explanation}
                                </p>
                              )}
                            </div>
                          )}

                          {attempt.grammar_hack && (
                            <div className="pt-3 border-t border-border-subtle">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-info block mb-1">
                                Grammar Hack
                              </span>
                              <p className="text-[12px] text-text-primary font-medium">
                                {attempt.grammar_hack}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!isLocked && !isEvaluating && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-bold text-text-primary">
                      How do you respond? (in {targetLanguage})
                    </label>
                    <span className="text-xs text-text-muted font-bold">
                      Try {currentAttempts.length + 1} / 2
                    </span>
                  </div>
                  <textarea
                    value={userAttempt}
                    onChange={(e) => setUserAttempt(e.target.value)}
                    placeholder="Type your response or approach here..."
                    className="w-full bg-bg-base border border-border-default rounded-xl p-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[100px] resize-none"
                  />
                  {error && <p className="text-sm text-danger font-medium">{error}</p>}

                  <AppButton
                    onClick={handleEvaluate}
                    disabled={!userAttempt.trim()}
                    className="w-full btn-primary py-3 flex justify-center items-center gap-2"
                    variant="unstyled"
                  >
                    <Sparkles size={18} /> Evaluate Response
                  </AppButton>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
