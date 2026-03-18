import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  ShieldBan,
  ShieldAlert,
  Brain,
  EyeOff,
  BookOpen,
  Quote,
  Target,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { clsx } from 'clsx';
import type { AskDirectorResult, BlueprintLesson, SurvivalSituation } from '../../types/schema';
import TTSButton from '../Common/TTSButton';
import { AskDirectorModal } from './AskDirectorModal';
import { MicroSituationsModal } from './MicroSituationsModal';
import { getAllSets, updateStudySet } from '../../lib/storage';

interface TacticalArsenalProps {
  lesson: BlueprintLesson;
  activeSet?: any;
  activePathIndex: number;
  targetLanguage?: string;
}

export const TacticalArsenal: React.FC<TacticalArsenalProps> = ({
  lesson,
  activeSet,
  activePathIndex,
  targetLanguage,
}) => {
  const isV2 = !!lesson.init_data;
  let targetName = 'Target';
  let archetypeId = '';
  let initialSituations: any[] = [];

  if (isV2) {
    const preview = lesson.init_data!.archetype_previews[activePathIndex];
    targetName = preview?.name || 'Target';
    archetypeId = preview?.id || '';
    const phaseData = lesson.archetype_phases?.[archetypeId];
    // Handle potential nesting under 'schema' from some LLM outputs
    const rawKit = phaseData?.survival_kit;
    initialSituations = Array.isArray(rawKit) ? rawKit : (rawKit as any)?.schema || [];
  } else {
    const activePath = lesson.specialist_paths?.[activePathIndex];
    targetName = activePath?.archetype?.name || 'Target';
    archetypeId = activePath?.archetype?.id || '';
    initialSituations = activePath?.tactical_arsenal || [];
  }

  const [situations, setSituations] = useState<any[]>(initialSituations);
  const [activeSituationIdx, setActiveSituationIdx] = useState(0);
  const [revealedTacticIds, setRevealedTacticIds] = useState<Record<string, boolean>>({});

  // Ask Director State
  const [isDirectorOpen, setIsDirectorOpen] = useState(false);

  // Calculate local remaining questions from the study set
  const phaseData = isV2 ? lesson.archetype_phases?.[archetypeId] : null;
  const askedQuestionsCount = phaseData?.ask_director_results?.length || 0;
  const remainingQuestions = Math.max(0, 5 - askedQuestionsCount);

  useEffect(() => {
    setSituations(initialSituations);
    setActiveSituationIdx(0);
    setRevealedTacticIds({});
  }, [archetypeId, activePathIndex, lesson]);

  const toSurvivalSituations = (directorResult: AskDirectorResult): SurvivalSituation[] => {
    const questionLabel = (directorResult.question || '').trim();
    const compactQuestionLabel = questionLabel
      ? questionLabel.length > 42
        ? `${questionLabel.slice(0, 39)}...`
        : questionLabel
      : 'Director';

    const ensureQuestion = (value: string) => {
      const trimmed = (value || '').trim();
      if (!trimmed) return '';
      return /[?؟]$/.test(trimmed) ? trimmed : `${trimmed}?`;
    };

    return (directorResult.micro_situations || [])
      .map((sit) => {
        const tactics = (sit.tactics || []).filter((t) => t.target_phrase).slice(0, 3);
        if (!tactics.length) return null;

        const triggerStatement =
          ensureQuestion(sit.trigger_statement || '') ||
          ensureQuestion(tactics[0]?.target_phrase || '') ||
          ensureQuestion(sit.scenario_setup || '') ||
          ensureQuestion(directorResult.question || '') ||
          'Can you help me with this?';

        const triggerTranslation =
          (sit.trigger_translation || '').trim() ||
          (tactics[0]?.literal_translation || '').trim() ||
          (sit.way_to_respond || '').trim() ||
          (sit.scenario_setup || '').trim();

        return {
          step_name: compactQuestionLabel,
          trigger_statement: triggerStatement,
          trigger_translation: triggerTranslation,
          tactics,
        };
      })
      .filter(Boolean) as SurvivalSituation[];
  };

  const handleDirectorGenerationComplete = (directorResult: AskDirectorResult) => {
    const generatedSituations = toSurvivalSituations(directorResult);
    if (!generatedSituations.length) return;

    setSituations((prev) => [...prev, ...generatedSituations]);

    if (isV2 && phaseData) {
      if (!Array.isArray(phaseData.ask_director_results)) {
        phaseData.ask_director_results = [];
      }
      phaseData.ask_director_results.push(directorResult);

      if (!Array.isArray(phaseData.survival_kit)) {
        phaseData.survival_kit = [];
      }
      phaseData.survival_kit.push(...generatedSituations);

      if (activeSet?.userId && activeSet?.id) {
        const latestSets = getAllSets(activeSet.userId);
        const setIndex = latestSets.findIndex((s) => s.id === activeSet.id);

        if (setIndex >= 0) {
          const latestSet = { ...latestSets[setIndex] } as any;
          const blueprints = Array.isArray(latestSet.blueprints) ? [...latestSet.blueprints] : [];
          const blueprintIndex = blueprints.findIndex((b: any) => b?.title === lesson.title);

          if (blueprintIndex >= 0) {
            blueprints[blueprintIndex] = lesson;
            latestSet.blueprints = blueprints;
            updateStudySet(latestSet, activeSet.userId);
          } else {
            updateStudySet(activeSet, activeSet.userId);
          }
        } else {
          updateStudySet(activeSet, activeSet.userId);
        }
      }
    }
  };

  const handleReveal = (tacticIdx: number) => {
    setRevealedTacticIds((prev) => ({ ...prev, [`${activeSituationIdx}-${tacticIdx}`]: true }));
  };

  const handleOpenDirector = () => {
    setIsDirectorOpen(true);
  };

  if (situations.length === 0) {
    return (
      <div className="p-8 text-center bg-bg-surface border border-border-default rounded-2xl text-text-muted">
        No tactical arsenal data found for this path.
      </div>
    );
  }

  const activeSituation = situations[activeSituationIdx];
  const tactics = activeSituation?.tactics || [];

  // Count unrevealed across ALL situations or just current? Let's do current.
  let unrevealedCount = 0;
  tactics.forEach((_: any, idx: number) => {
    if (!revealedTacticIds[`${activeSituationIdx}-${idx}`]) unrevealedCount++;
  });

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      {/* Header section */}
      <div className="bg-gradient-to-r from-bg-surface-hover to-bg-surface p-6 md:p-8 rounded-3xl border border-border-default shadow-sm">
        <p className="text-text-secondary text-lg leading-relaxed max-w-3xl">
          Your target is <strong className="text-primary">{targetName}</strong>. Analyze the
          situation and choose your response carefully to navigate the interaction.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 items-center">
        {situations.map((sit, idx) => (
          <button
            key={idx}
            onClick={() => setActiveSituationIdx(idx)}
            className={clsx(
              'px-4 py-2 rounded-xl text-sm font-bold transition-all border flex items-center gap-2',
              activeSituationIdx === idx
                ? 'bg-purple-500 text-white border-purple-500 shadow-md'
                : 'bg-bg-elevated text-text-secondary border-border-default hover:border-purple-500/50 hover:text-purple-400',
            )}
          >
            <span>{idx + 1}.</span> {sit.step_name}
          </button>
        ))}

        <button
          onClick={handleOpenDirector}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary border border-border-default transition-colors text-sm font-bold shadow-sm ml-auto"
        >
          <Sparkles className="text-primary" size={16} />
          Ask the Director
          <span className="bg-bg-base text-text-muted text-[10px] px-1.5 py-0.5 rounded ml-1 border border-border-subtle">
            {remainingQuestions} left
          </span>
        </button>
      </div>

      {/* Active Situation Content */}
      <div className="bg-bg-surface border border-border-default rounded-3xl p-6 md:p-8 space-y-8">
        {/* Trigger Chat Bubble */}
        <div className="flex gap-4 items-start max-w-2xl relative">
          <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0 shadow-sm z-10">
            <MessageSquare size={20} />
          </div>
          <div className="bg-bg-elevated border border-border-default shadow-sm rounded-2xl rounded-tl-sm p-5 relative mt-2">
            <div className="absolute top-0 -left-[9px] w-0 h-0 border-t-[10px] border-t-transparent border-r-[10px] border-r-border-default border-b-[10px] border-b-transparent"></div>
            <div className="absolute top-[1px] -left-[7px] w-0 h-0 border-t-[9px] border-t-transparent border-r-[9px] border-r-bg-elevated border-b-[9px] border-b-transparent"></div>
            <p className="text-text-primary text-xl font-medium mb-1">
              "{activeSituation.trigger_statement}"
            </p>
            <p className="text-text-muted text-sm italic">{activeSituation.trigger_translation}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-border-subtle flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Target className="text-purple-400" size={20} /> How do you respond?
            </h3>
            {unrevealedCount > 0 && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-warning/10 border border-warning/20 rounded-lg text-warning text-xs font-bold">
                {unrevealedCount} tactics locked
              </div>
            )}
          </div>
        </div>

        {/* Tactic Cards */}
        <div className="space-y-4">
          {tactics.map((tactic: any, idx: number) => {
            const isRevealed = !!revealedTacticIds[`${activeSituationIdx}-${idx}`];

            // Helper for intensity icon/color
            const getIntensityVisuals = (intensity: number) => {
              if (intensity <= 3)
                return {
                  color: 'text-info',
                  bg: 'bg-info/10',
                  border: 'border-info/30',
                  icon: Shield,
                };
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
            const intensityVisuals = getIntensityVisuals(tactic.intensity);
            const IntensityIcon = intensityVisuals.icon;

            return (
              <div
                key={idx}
                className={clsx(
                  'rounded-2xl border transition-all duration-300 relative overflow-hidden',
                  isRevealed
                    ? 'bg-bg-surface border-border-default ring-1 ring-purple-500/20'
                    : 'bg-bg-elevated border-border-subtle hover:border-purple-500/50 hover:shadow-md cursor-pointer',
                )}
                onClick={() => !isRevealed && handleReveal(idx)}
              >
                {/* Card Header (Always Visible) */}
                <div className="p-4 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <h4 className="text-lg font-bold text-text-primary flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                      {tactic.approach_name}
                    </h4>
                  </div>

                  {!isRevealed ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReveal(idx);
                      }}
                      className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 font-bold text-sm transition-colors border border-purple-500/20"
                    >
                      <EyeOff size={16} /> Decrypt Response
                    </button>
                  ) : (
                    <div
                      className={clsx(
                        'shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg border',
                        intensityVisuals.bg,
                        intensityVisuals.border,
                        intensityVisuals.color,
                      )}
                    >
                      <IntensityIcon size={14} />
                      <span className="text-xs font-bold uppercase tracking-widest">
                        Intensity: {tactic.intensity}/10
                      </span>
                    </div>
                  )}
                </div>

                {/* Revealed Content */}
                <AnimatePresence>
                  {isRevealed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="border-t border-border-subtle bg-bg-surface/50"
                    >
                      <div className="p-4 md:p-6 grid md:grid-cols-2 gap-6">
                        {/* Target Language Card */}
                        <div className="bg-bg-elevated p-5 rounded-xl border border-border-default relative overflow-hidden group">
                          <div className="absolute top-0 right-0 p-3 opacity-5 text-purple-400 scale-150 rotate-12 transition-transform group-hover:scale-110 duration-700">
                            <Quote size={80} />
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-3 block">
                            Target Phrase
                          </span>
                          <div className="relative z-10 flex items-start gap-3">
                            <div className="flex-1">
                              <h3 className="text-xl font-black text-text-primary mb-1">
                                {tactic.target_phrase}
                              </h3>
                              <p className="text-text-muted text-sm italic mb-1">
                                "{tactic.literal_translation || tactic.pragmatic_translation}"
                              </p>
                              {tactic.phonetic && (
                                <p className="text-purple-400 font-mono text-xs tracking-widest opacity-80 select-all">
                                  /{tactic.phonetic}/
                                </p>
                              )}
                            </div>
                            <TTSButton
                              text={tactic.target_phrase}
                              language={targetLanguage || 'en'}
                              size="sm"
                            />
                          </div>
                        </div>

                        {/* Translation Breakdown */}
                        <div className="space-y-3 flex flex-col justify-center">
                          <div className="relative pl-5 border-l-2 border-border-subtle pb-3">
                            <div className="absolute top-0 -left-[1.10rem] p-1 bg-bg-surface rounded-full text-text-muted">
                              <BookOpen size={14} />
                            </div>
                            <span className="text-[9px] font-bold uppercase tracking-widest text-text-muted block mb-0.5">
                              Native Perception
                            </span>
                            <p className="text-text-secondary italic text-sm">
                              "{tactic.native_perception}"
                            </p>
                          </div>

                          {(tactic.grammar_hack || tactic.pragmatic_translation) && (
                            <div className="relative pl-5 border-l-2 border-purple-500/50">
                              <div className="absolute top-0 -left-[1.10rem] p-1 bg-bg-surface rounded-full text-purple-400">
                                <Brain size={14} />
                              </div>
                              <span className="text-[9px] font-bold uppercase tracking-widest text-purple-400 block mb-0.5">
                                Grammar Tip (How + Why)
                              </span>
                              <p className="text-text-primary text-sm font-medium">
                                "{tactic.grammar_hack || tactic.pragmatic_translation}"
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Micro-Situations Section (If available in V2) */}
      {lesson.archetype_phases?.[archetypeId]?.micro_situations && (
        <MicroSituationsModal
          isOpen={true}
          onClose={() => {}}
          situations={lesson.archetype_phases?.[archetypeId]?.micro_situations || []}
          archetypeId={archetypeId}
          targetLanguage={targetLanguage || 'en'}
          nativeLanguage={(activeSet as any)?.nativeLanguage || 'en'}
          cefrLevel={(activeSet as any)?.cefrLevel || 'B1'}
          difficulty={(activeSet as any)?.difficulty || 'Intermediate'}
          lesson={lesson}
          activeSet={activeSet}
        />
      )}

      {/* Modals */}
      <AskDirectorModal
        isOpen={isDirectorOpen}
        onClose={() => setIsDirectorOpen(false)}
        situationContext={`Archetype: ${targetName}\nSituation Step: ${activeSituation?.step_name || 'Unknown'}\nArchetype says: ${activeSituation?.trigger_statement || ''}\nTranslation: ${activeSituation?.trigger_translation || ''}\nYou must answer only for this situation and this archetype.`}
        archetypeId={archetypeId}
        targetLanguage={targetLanguage || 'en'}
        nativeLanguage={(activeSet as any)?.nativeLanguage || 'en'}
        cefrLevel={(activeSet as any)?.cefrLevel || 'B1'}
        difficulty={(activeSet as any)?.difficulty || 'Intermediate'}
        onGenerationComplete={handleDirectorGenerationComplete}
        lesson={lesson}
        activeSet={activeSet}
      />
    </div>
  );
};
