import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  Loader2,
  Sparkles,
  X,
  Brain,
  Shield,
  ShieldAlert,
  ShieldBan,
} from 'lucide-react';
import { clsx } from 'clsx';
import { aiService } from '../../lib/aiService';
import type { AskDirectorResult, BlueprintLesson } from '../../types/schema';
import { updateStudySet } from '../../lib/storage';
import TTSButton from '../Common/TTSButton';
import { AppButton } from '../Common/AppButton';
import { AppModal } from '../Common/AppModal';

interface AskDirectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  situationContext: string;
  archetypeId: string;
  targetLanguage: string;
  nativeLanguage: string;
  cefrLevel: string;
  difficulty: string;
  onGenerationComplete?: (result: AskDirectorResult) => void;
  lesson: BlueprintLesson;
  activeSet: any;
}

export const AskDirectorModal: React.FC<AskDirectorModalProps> = ({
  isOpen,
  onClose,
  situationContext,
  archetypeId,
  targetLanguage,
  nativeLanguage,
  cefrLevel,
  difficulty,
  onGenerationComplete,
  lesson,
  activeSet,
}) => {
  const phaseData = lesson.archetype_phases?.[archetypeId];
  const persistedResults = phaseData?.ask_director_results || [];
  const [localResults, setLocalResults] = useState<AskDirectorResult[]>(persistedResults);

  const [question, setQuestion] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<AskDirectorResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isLocked = localResults.length >= 5;

  useEffect(() => {
    setLocalResults(persistedResults);
  }, [archetypeId, isOpen, persistedResults.length]);

  const normalizeApproachName = (rawName: any, index = 0) => {
    const cleaned = typeof rawName === 'string' ? rawName.trim() : '';
    if (cleaned && !/director tactic/i.test(cleaned)) return cleaned;
    const defaults = ['The Polite Route', 'The Direct Route', 'The Friendly Route'];
    return defaults[index] || `Tactic ${index + 1}`;
  };

  const normalizeAskDirectorResponse = (raw: any): AskDirectorResult => {
    const buildFallbackGrammarTip = (phrase: string, approachName?: string) => {
      const text = (phrase || '').trim();
      const approach = (approachName || '').toLowerCase();

      if (text.endsWith('?')) {
        return 'Use question word order and polite particles so your request sounds natural, not blunt.';
      }
      if (approach.includes('polite') || approach.includes('formal')) {
        return 'Choose polite verb forms and softeners; this works because it protects social distance while staying clear.';
      }
      if (approach.includes('direct') || approach.includes('blunt')) {
        return 'Keep a short clause with explicit intent; this works when urgency is high and ambiguity hurts clarity.';
      }
      return 'Anchor the phrase with a clear verb pattern and natural word order; this works because natives optimize for clarity + tone together.';
    };

    const pickGrammarTip = (rawTip: any, phrase: string, approachName?: string) => {
      const cleaned = typeof rawTip === 'string' ? rawTip.trim() : '';
      if (!cleaned) return buildFallbackGrammarTip(phrase, approachName);
      if (/keep (it\s+)?short(\s+and\s+simple)?/i.test(cleaned)) {
        return buildFallbackGrammarTip(phrase, approachName);
      }
      return cleaned;
    };

    if (raw?.micro_situations && Array.isArray(raw.micro_situations)) {
      return {
        question: raw.question || question.trim(),
        micro_situations: raw.micro_situations
          .map((s: any) => ({
            trigger_statement: s?.trigger_statement || '',
            trigger_translation: s?.trigger_translation || '',
            scenario_setup: s?.scenario_setup || 'Director scenario',
            way_to_respond: s?.way_to_respond || '',
            tactics: Array.isArray(s?.tactics)
              ? s.tactics
                  .map((t: any, tacticIdx: number) => ({
                    approach_name: normalizeApproachName(t?.approach_name, tacticIdx),
                    target_phrase: t?.target_phrase || '',
                    literal_translation: t?.literal_translation || t?.pragmatic_translation || '',
                    native_perception: t?.native_perception || '',
                    grammar_hack: pickGrammarTip(
                      t?.grammar_hack,
                      t?.target_phrase || '',
                      t?.approach_name || '',
                    ),
                    intensity: Number(t?.intensity) || 5,
                  }))
                  .filter((t: any) => !!t.target_phrase)
                  .slice(0, 3)
              : [],
          }))
          .filter((s: any) => s.tactics.length > 0),
      };
    }

    const fallbackPhrase = raw?.target_phrase || raw?.corrected_phrase || '';
    return {
      question: raw?.question || question.trim(),
      micro_situations: fallbackPhrase
        ? [
            {
              trigger_statement: raw?.trigger_statement || '',
              trigger_translation: raw?.trigger_translation || '',
              scenario_setup: raw?.scenario_setup || 'Director recommendation',
              way_to_respond: raw?.way_to_respond || '',
              tactics: [
                {
                  approach_name: normalizeApproachName(raw?.approach_name, 0),
                  target_phrase: fallbackPhrase,
                  literal_translation: raw?.literal_translation || raw?.pragmatic_translation || '',
                  native_perception: raw?.native_perception || '',
                  grammar_hack: pickGrammarTip(
                    raw?.grammar_hack,
                    fallbackPhrase,
                    raw?.approach_name || '',
                  ),
                  intensity: Number(raw?.intensity) || 5,
                },
              ],
            },
          ]
        : [],
    };
  };

  const handleAsk = async () => {
    if (!question.trim()) return;

    setIsGenerating(true);
    setError(null);
    setResult(null);

    try {
      const contextAnchor = `Context Lock:\n${situationContext}\nDo NOT switch scenario, topic, or archetype. Keep all outputs grounded in this exact context.`;

      const response = await aiService.blueprintQuestion({
        targetLanguage,
        nativeLanguage,
        cefrLevel: cefrLevel as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
        difficulty,
        subType: 'ask_director',
        scenarioContext: situationContext,
        archetypeContext: archetypeId, // Hacky, but aiService expects 'any', we can just pass ID
        userAttempt: `${question}\n\n${contextAnchor}`,
      });

      const data = normalizeAskDirectorResponse(response);
      if (!data.micro_situations.length) {
        throw new Error('Director response was empty. Please try again.');
      }

      // Persist globally
      if (phaseData) {
        if (!phaseData.ask_director_results) phaseData.ask_director_results = [];
        phaseData.ask_director_results.push(data);
        if (activeSet?.userId) {
          updateStudySet(activeSet, activeSet.userId);
        }
      }

      setLocalResults((prev) => [...prev, data]);
      setResult(data);
      if (onGenerationComplete) {
        onGenerationComplete(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to consult the director. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getIntensityVisuals = (intensity: number) => {
    if (intensity <= 3)
      return { color: 'text-info', bg: 'bg-info/10', border: 'border-info/30', icon: Shield };
    if (intensity <= 7)
      return {
        color: 'text-warning',
        bg: 'bg-warning/10',
        border: 'border-warning/30',
        icon: ShieldAlert,
      };
    return {
      color: 'text-danger',
      bg: 'bg-danger/10',
      border: 'border-danger/30',
      icon: ShieldBan,
    };
  };

  if (!isOpen) return null;

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      className="sm:p-6"
      backdropClassName="bg-bg-base/80 backdrop-blur-sm"
      contentClassName="max-w-2xl"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full bg-bg-surface border border-border-default rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-border-default flex justify-between items-center bg-bg-elevated">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl text-primary">
              <Sparkles size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-text-primary">Ask the Director</h2>
                <span
                  className={clsx(
                    'px-2 py-0.5 rounded text-xs font-bold',
                    isLocked
                      ? 'bg-danger/10 text-danger'
                      : 'bg-bg-elevated border border-border-default text-text-muted',
                  )}
                >
                  {localResults.length}/5 Consults
                </span>
              </div>
              <p className="text-sm text-text-muted">Get a custom tactical response</p>
            </div>
          </div>
          <AppButton
            onClick={onClose}
            className="p-2 hover:bg-bg-elevated-hover rounded-xl text-text-muted transition-colors"
            variant="unstyled"
          >
            <X size={20} />
          </AppButton>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {!result && !isGenerating && (
            <div className="space-y-4">
              <label className="block text-sm font-bold text-text-primary">
                What do you want to say or achieve in this situation?
              </label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={isLocked}
                placeholder={
                  isLocked
                    ? 'You have reached the maximum 5 consultations for this character.'
                    : "e.g., 'How do I politely decline their offer without offending them?' or 'I want to negotiate a better price aggressively.'"
                }
                className={clsx(
                  'w-full bg-bg-base border border-border-default rounded-xl p-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[120px] resize-none',
                  isLocked && 'opacity-50 cursor-not-allowed bg-bg-elevated',
                )}
              />
              {error && <p className="text-sm text-danger font-medium">{error}</p>}

              {/* Rendering Previous Results Summary if locked */}
              {localResults.length > 0 && isLocked && (
                <div className="mt-6 pt-6 border-t border-border-default">
                  <h4 className="text-sm font-bold text-text-primary mb-4 uppercase tracking-widest flex items-center gap-2">
                    <Brain size={16} className="text-primary" /> Previous Consultations
                  </h4>
                  <div className="space-y-4">
                    {localResults.map((r, idx) => (
                      <div
                        key={idx}
                        className="bg-bg-elevated border border-border-subtle p-4 rounded-xl relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 p-2 opacity-10 font-black text-2xl text-text-muted">
                          #{idx + 1}
                        </div>
                        <p className="text-xs text-text-muted uppercase font-bold tracking-widest mb-1 block relative z-10">
                          You asked
                        </p>
                        <p className="text-text-secondary text-sm italic mb-3 relative z-10">
                          "{r.question}"
                        </p>
                        <div className="flex flex-col gap-2 relative z-10">
                          <span className="text-xs text-primary uppercase font-bold tracking-widest">
                            Generated {r.micro_situations?.length || 2} Situations
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {isGenerating && (
            <div className="py-12 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="animate-spin text-primary" size={32} />
              <p className="text-text-muted font-medium animate-pulse">
                Consulting the Director...
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="p-4 bg-bg-elevated rounded-xl border border-border-default">
                <span className="text-xs uppercase tracking-widest font-bold text-text-muted block mb-2">
                  Your Request
                </span>
                <p className="text-text-primary italic">"{result.question}"</p>
              </div>

              {result.micro_situations?.map((sit, sIdx) => (
                <div
                  key={sIdx}
                  className="bg-gradient-to-br from-bg-surface to-bg-elevated border border-primary/30 rounded-2xl p-6 shadow-sm relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-5 text-primary scale-150 transform transition-transform group-hover:scale-110 duration-700">
                    <Sparkles size={80} />
                  </div>

                  <div className="relative z-10 mb-6 border-b border-border-subtle pb-4">
                    <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-primary/20 text-primary flex items-center justify-center text-sm font-black">
                        {sIdx + 1}
                      </span>
                      {sit.scenario_setup}
                    </h3>
                    <p className="text-sm text-text-secondary italic">"{sit.way_to_respond}"</p>
                  </div>

                  <div className="space-y-4 relative z-10">
                    {sit.tactics?.map((tactic, tIdx) => {
                      const viz = getIntensityVisuals(tactic.intensity);
                      const Icon = viz.icon;

                      return (
                        <div
                          key={tIdx}
                          className="bg-bg-base/50 p-4 rounded-xl border border-border-subtle"
                        >
                          <div className="flex justify-between items-start mb-3 border-b border-border-subtle pb-3">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-widest text-primary block mb-1">
                                {tactic.approach_name}
                              </span>
                              <div className="flex items-center gap-2">
                                <h4 className="text-lg font-black text-text-primary">
                                  {tactic.target_phrase}
                                </h4>
                                <TTSButton
                                  text={tactic.target_phrase}
                                  language={targetLanguage}
                                  size="sm"
                                />
                              </div>
                              {tactic.literal_translation && (
                                <p className="text-xs text-text-muted italic mt-1 border-l-[3px] border-border-default pl-2 break-words whitespace-pre-wrap max-w-full">
                                  "{tactic.literal_translation}"
                                </p>
                              )}
                            </div>
                            <div
                              className={clsx(
                                'flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-bold uppercase tracking-widest',
                                viz.bg,
                                viz.border,
                                viz.color,
                              )}
                            >
                              <Icon size={12} /> Intensity: {tactic.intensity}/10
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <div className="flex items-center gap-1.5 text-text-muted mb-1">
                                <Brain size={12} />
                                <span className="text-[9px] font-bold uppercase tracking-widest">
                                  Native Perception
                                </span>
                              </div>
                              <p className="text-text-secondary text-xs italic">
                                "{tactic.native_perception}"
                              </p>
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 text-primary mb-1">
                                <Sparkles size={12} />
                                <span className="text-[9px] font-bold uppercase tracking-widest">
                                  Grammar Tip (How + Why)
                                </span>
                              </div>
                              <p className="text-text-primary text-xs font-medium">
                                "{tactic.grammar_hack}"
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-border-default bg-bg-surface flex justify-end gap-3">
          {result ? (
            <>
              {!isLocked && (
                <AppButton
                  onClick={() => {
                    setResult(null);
                    setQuestion('');
                  }}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm bg-bg-elevated hover:bg-bg-elevated-hover text-text-secondary transition-colors"
                  variant="unstyled"
                >
                  Ask Another
                </AppButton>
              )}
              <AppButton
                onClick={onClose}
                className="btn-primary flex justify-center items-center gap-2"
                variant="unstyled"
              >
                <CheckCircle size={18} /> Done
              </AppButton>
            </>
          ) : (
            <>
              <AppButton
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-bg-elevated text-text-secondary transition-colors"
                disabled={isGenerating}
                variant="unstyled"
              >
                Cancel
              </AppButton>
              <AppButton
                onClick={handleAsk}
                disabled={!question.trim() || isGenerating || isLocked}
                className="btn-primary flex justify-center items-center py-2.5 min-w-[120px]"
                variant="unstyled"
              >
                {isGenerating ? <Loader2 className="animate-spin" size={20} /> : 'Consult Director'}
              </AppButton>
            </>
          )}
        </div>
      </motion.div>
    </AppModal>
  );
};
