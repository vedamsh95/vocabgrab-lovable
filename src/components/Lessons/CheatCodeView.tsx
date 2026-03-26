import React, { useState, useEffect, useMemo, useRef } from 'react';
import type {
  CheatCodeLesson,
  CheatCodeMicroSimResult,
  CheatCodePedagogy,
} from '../../types/schema';
import {
  updateCheatCodeProgress,
  saveCheatCodePhaseResults,
  addCheatCodePhaseData,
  getActiveSet,
} from '../../lib/storage';
import { studySetService } from '../../lib/studySetService';
import { aiService } from '../../lib/aiService';
import {
  AlertTriangle,
  PlayCircle,
  FileX,
  CheckCircle,
  Activity,
  Compass,
  Mic,
  Target,
  Terminal,
  Cpu,
  Zap,
} from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { InfographicModal, type ShareableContent } from '../Infographics/InfographicModal';
import EmptyState from '../Common/EmptyState';
import TTSButton from '../Common/TTSButton';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import ImmersiveShell from '../Layout/ImmersiveShell';
import SyntaxLab from '../Gamification/SyntaxLab';
import DecryptionSprint from '../Gamification/DecryptionSprint';
import BlueprintConstructor from '../Gamification/BlueprintConstructor';
import LogicSwitchboard from '../Gamification/LogicSwitchboard';
import RealWorldPractice from '../Gamification/RealWorldPractice';
import ConfidenceCheck from '../Gamification/ConfidenceCheck';
import GrammarMicroSim from '../Gamification/GrammarMicroSim';

// Enhanced View Component for "Cheat Code" Grammar Modules
const MobileNavTab = ({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) => (
  <button
    onClick={onClick}
    className={clsx(
      'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border',
      active
        ? 'bg-primary/10 text-primary border-primary/20'
        : 'text-text-muted hover:text-text-primary border-transparent bg-bg-elevated',
    )}
  >
    {icon}
    {label}
  </button>
);

const SmartList = ({
  text,
  color = 'emerald',
  className = '',
}: {
  text: string;
  color?: string;
  className?: string;
}) => {
  if (!text) return null;

  // 1. Try splitting by explicit newlines or HTML breaks
  let items = text.split(/\\n|\n|<br\s*\/?>/g).filter((line) => line.trim().length > 0);

  // 2. HEURISTIC FALLBACK: If we only have 1 item (a giant paragraph) and it's long,
  // try to split by sentences (. ! ?) to create an intelligent list.
  if (items.length === 1 && items[0].length > 150) {
    items = items[0]
      // Split by punctuation followed by space, keeping the punctuation
      .replace(/([.!?])\s+(?=[A-Z])/g, '$1|')
      .split('|')
      .filter((line) => line.trim().length > 0);
  }

  if (items.length <= 1) return <p className={className}>{text}</p>;

  // Map simple color names to tailwind classes
  const bulletColor =
    color === 'red'
      ? 'bg-error'
      : color === 'blue'
        ? 'bg-info'
        : color === 'pink'
          ? 'bg-pink-400'
          : color === 'purple'
            ? 'bg-accent'
            : color === 'emerald'
              ? 'bg-primary'
              : 'bg-text-muted';

  return (
    <ul className={`space-y-2 ${className}`}>
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5">
          <span className={`mt-2 w-1.5 h-1.5 rounded-full ${bulletColor} shrink-0 opacity-80`} />
          <span className="leading-relaxed mt-0.5">{item}</span>
        </li>
      ))}
    </ul>
  );
};

const CheatCodeView: React.FC<{
  lesson: CheatCodeLesson;
  onClose: () => void;
  userId?: string;
}> = ({ lesson, onClose, userId }) => {
  const isMasterFlow = !!lesson.pedagogy?.grammar_constructor;
  const [activeSection, setActiveSection] = useState<'hook' | 'toolbox' | 'practice' | 'microsim'>(
    'hook',
  );

  // Animation variants
  const fadeIn = {
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
  };

  // SRS: Mark as reviewed when opened (Simple "Immersive" trigger)
  // In a stricter system, we'd wait for 50% scroll or interaction
  useEffect(() => {
    if (lesson.topic_id && userId) {
      updateCheatCodeProgress(lesson.topic_id, userId);
    }
  }, [lesson.topic_id, userId]);

  const [localPedagogy, setLocalPedagogy] = useState<CheatCodePedagogy | undefined>(
    lesson.pedagogy,
  );

  // Sync with lesson if lesson changes
  useEffect(() => {
    setLocalPedagogy(lesson.pedagogy);
  }, [lesson.topic_id, lesson.pedagogy]);

  // Phase Generation — use REFS to prevent re-trigger loops
  // State is still used for UI loading indicators only
  const [isGeneratingPhase2, setIsGeneratingPhase2] = useState(false);
  const [isGeneratingPhase4, setIsGeneratingPhase4] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const phase23AttemptedRef = useRef(false);
  const phase45AttemptedRef = useRef(false);
  const phase23InFlightRef = useRef(false);
  const phase45InFlightRef = useRef(false);

  // Compute flattened blueprints for relational lookup in sub-components
  const allBlueprints = useMemo(() => {
    if (!localPedagogy?.grammar_constructor?.exercises) return [];
    return localPedagogy.grammar_constructor.exercises.flatMap((ex: any) => ex.blueprints || []);
  }, [localPedagogy?.grammar_constructor]);

  // Extract ONLY the 5 correct blueprints (1 per exercise) for Phase 2/3 generation
  // Phase 1 has 5 exercises × 3 blueprints each (1 correct + 2 distractors)
  // We must send ONLY the correct ones to avoid confusing the LLM
  const correctBlueprints = useMemo(() => {
    if (!localPedagogy?.grammar_constructor?.exercises) return [];
    return localPedagogy.grammar_constructor.exercises
      .map((ex: any) => (ex.blueprints || []).find((bp: any) => bp.is_correct))
      .filter(Boolean);
  }, [localPedagogy?.grammar_constructor]);

  // Trigger Phase 2 + Phase 3 Generation — fires EXACTLY ONCE
  useEffect(() => {
    if (
      activeSection !== 'toolbox' ||
      !isMasterFlow ||
      !userId ||
      (localPedagogy?.concept_breakdown?.mechanics &&
        localPedagogy.concept_breakdown.mechanics.length > 0 &&
        localPedagogy.concept_breakdown.mechanics[0].practice_examples) ||
      phase23AttemptedRef.current ||
      phase23InFlightRef.current
    ) {
      if (
        activeSection === 'toolbox' &&
        isMasterFlow &&
        !phase23AttemptedRef.current &&
        localPedagogy?.concept_breakdown?.mechanics?.[0]?.practice_examples
      ) {
        console.log('⏭️ Phase 2/3 generation skipped: Data already exists or already attempted.');
        phase23AttemptedRef.current = true;
      }
      return;
    }

    phase23InFlightRef.current = true;
    phase23AttemptedRef.current = true;
    setIsGeneratingPhase2(true);
    setGenerationError(null);

    const activeSet = userId ? getActiveSet(userId) : null;
    const reusedVocabulary =
      activeSet?.isSuperset && activeSet?.supersetMeta?.anchorVocabulary
        ? activeSet.supersetMeta.anchorVocabulary.map((a: any) => a.word)
        : activeSet?.vocabulary?.slice(0, 10).map((v: any) => v.word);

    const params = {
      targetLanguage: lesson.target_language,
      difficulty: lesson.difficulty,
      cefrLevel: lesson.cefr_level as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
      topic: lesson.title,
      blueprints: correctBlueprints, // Only the 5 correct formulas, not all 15
      ...(reusedVocabulary && reusedVocabulary.length > 0 ? { reusedVocabulary } : {}),
    };

    // Phase 2 calls: Concepts + Drills (both part of Lab 02)
    Promise.allSettled([
      aiService.generateCheatCodesPhase2(params),
      aiService.generateCheatCodesPhase2Drills(params),
    ])
      .then(([phase2Result, phase2DrillsResult]) => {
        const mergedPedagogy: any = {};

        if (phase2Result.status === 'fulfilled') {
          const rawP2 = phase2Result.value;
          const p2 = rawP2?.generation_schema || rawP2; // Handle optional nesting

          // P2 has mechanics (models) and categories
          if (p2?.topic_introduction) {
            mergedPedagogy.concept_breakdown = {
              topic_introduction: p2.topic_introduction,
              mechanics: p2.mechanics || [],
            };
          }
          if (p2?.categories) {
            mergedPedagogy.concept_sorter = {
              introduction: '',
              categories: p2.categories,
              categorized_scenarios: [],
            };
          }
        }

        if (phase2DrillsResult.status === 'fulfilled') {
          const rawP2D = phase2DrillsResult.value;
          const p2d = rawP2D?.generation_schema || rawP2D; // Handle optional nesting

          // P2 Drills has drills. We need to zip them into the mechanics array in mergedPedagogy.concept_breakdown
          // Note: AI might return drills wrapped in mechanics_drills or directly as an array
          const drills = p2d?.mechanics_drills?.schema_array_of_5 || p2d?.mechanics_drills || p2d;

          if (Array.isArray(drills)) {
            if (!mergedPedagogy.concept_breakdown) {
              mergedPedagogy.concept_breakdown = { topic_introduction: '', mechanics: [] };
            }

            drills.forEach((drill: any, index: number) => {
              let existingMechanic = mergedPedagogy.concept_breakdown.mechanics.find(
                (m: any) => m.target_blueprint_id === drill.target_blueprint_id,
              );

              // Fallback match by index if AI hallucinates or tweaks the blueprint ID string
              if (!existingMechanic && mergedPedagogy.concept_breakdown.mechanics[index]) {
                existingMechanic = mergedPedagogy.concept_breakdown.mechanics[index];
              }

              if (existingMechanic) {
                existingMechanic.practice_examples = drill.practice_examples;
              } else {
                // Fallback: if P2 didn't return this at all, just add it
                mergedPedagogy.concept_breakdown.mechanics.push(drill);
              }
            });
          }
        }

        if (Object.keys(mergedPedagogy).length > 0) {
          addCheatCodePhaseData(lesson.topic_id, userId, mergedPedagogy);

          // Sync to Cloud
          const activeSet = getActiveSet(userId);
          if (activeSet && activeSet.isSynced) {
            studySetService.createSet(activeSet, userId).catch((err) => {
              console.error('Failed to sync cheat code phase data to cloud:', err);
            });
          }

          // Update local state for immediate UI feedback
          setLocalPedagogy((prev) => {
            const updated = { ...(prev || {}) } as any;
            if (mergedPedagogy.concept_breakdown) {
              updated.concept_breakdown = {
                ...(updated.concept_breakdown || {}),
                ...mergedPedagogy.concept_breakdown,
              };
            }
            if (mergedPedagogy.concept_sorter) {
              updated.concept_sorter = {
                ...(updated.concept_sorter || {}),
                ...mergedPedagogy.concept_sorter,
              };
            }
            return updated;
          });
        }

        if (phase2Result.status === 'rejected' && phase2DrillsResult.status === 'rejected') {
          setGenerationError('Both Phase 2 Concepts and Phase 2 Drills failed.');
        }
      })
      .catch((err) => {
        setGenerationError(err.message || 'Failed to generate Phase 2.');
        console.error('Phase 2 Generation Error:', err);
      })
      .finally(() => {
        phase23InFlightRef.current = false;
        setIsGeneratingPhase2(false);
      });
  }, [
    activeSection,
    isMasterFlow,
    userId,
    localPedagogy?.concept_breakdown,
    lesson.target_language,
    lesson.difficulty,
    lesson.title,
    correctBlueprints,
    lesson.topic_id,
  ]);

  // Trigger Phase 4 + Phase 5 Generation — fires EXACTLY ONCE
  useEffect(() => {
    const hasData = !!(
      localPedagogy?.syntax_balance_scale?.exercises?.length ||
      localPedagogy?.real_world_practice?.situations?.length
    );

    if (
      activeSection !== 'practice' ||
      !isMasterFlow ||
      !userId ||
      hasData ||
      phase45AttemptedRef.current ||
      phase45InFlightRef.current
    ) {
      if (activeSection === 'practice' && isMasterFlow && !phase45AttemptedRef.current && hasData) {
        console.log('⏭️ Phase 4/5 generation skipped: Data already exists or already attempted.');
        phase45AttemptedRef.current = true;
      }
      return;
    }

    console.log('🚀 Triggering Phase 4/5 Generation...');
    phase45InFlightRef.current = true;
    phase45AttemptedRef.current = true;
    setIsGeneratingPhase4(true);
    setGenerationError(null);

    const activeSet = userId ? getActiveSet(userId) : null;
    const reusedVocabulary =
      activeSet?.isSuperset && activeSet?.supersetMeta?.anchorVocabulary
        ? activeSet.supersetMeta.anchorVocabulary.map((a: any) => a.word)
        : activeSet?.vocabulary?.slice(0, 10).map((v: any) => v.word);

    const params = {
      targetLanguage: lesson.target_language,
      difficulty: lesson.difficulty,
      cefrLevel: lesson.cefr_level as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
      topic: lesson.title,
      blueprints: correctBlueprints, // Only the 5 correct formulas, not all 15
      ...(reusedVocabulary && reusedVocabulary.length > 0 ? { reusedVocabulary } : {}),
    };

    // Phase 3+4 calls: Syntax Assembly (Lab 03) + Real World (Lab 04)
    Promise.allSettled([
      aiService.generateCheatCodesPhase3(params),
      aiService.generateCheatCodesPhase4(params),
    ])
      .then(([phase3Result, phase4Result]) => {
        const mergedPedagogy: any = {};

        if (phase3Result.status === 'fulfilled') {
          const rawP3 = phase3Result.status === 'fulfilled' ? phase3Result.value : null;
          const p3 = rawP3?.generation_schema || rawP3;

          if (p3?.syntax_balance_scale) {
            // Handle nested exercises wrapper if present
            const scale = p3.syntax_balance_scale;
            const exercises = scale.exercises?.schema_array_of_5 || scale.exercises || [];
            mergedPedagogy.syntax_balance_scale = {
              ...scale,
              exercises: Array.isArray(exercises) ? exercises : [],
            };
          }
        }

        if (phase4Result.status === 'fulfilled') {
          const rawP4 = phase4Result.status === 'fulfilled' ? phase4Result.value : null;
          const p4 = rawP4?.generation_schema || rawP4;

          if (p4?.real_world_practice) {
            // Handle nested situations wrapper if present
            const practice = p4.real_world_practice;
            const situations = practice.situations?.schema_array_of_5 || practice.situations || [];
            mergedPedagogy.real_world_practice = {
              ...practice,
              situations: Array.isArray(situations) ? situations : [],
            };
          }
        }

        if (Object.keys(mergedPedagogy).length > 0) {
          addCheatCodePhaseData(lesson.topic_id, userId, mergedPedagogy);

          // Sync to Cloud
          const activeSet = getActiveSet(userId);
          if (activeSet && activeSet.isSynced) {
            studySetService.createSet(activeSet, userId).catch((err) => {
              console.error('Failed to sync cheat code phase data to cloud:', err);
            });
          }

          // Update local state for immediate UI feedback
          setLocalPedagogy((prev) => {
            const updated = { ...(prev || {}) } as any;
            if (mergedPedagogy.syntax_balance_scale) {
              updated.syntax_balance_scale = mergedPedagogy.syntax_balance_scale;
            }
            if (mergedPedagogy.real_world_practice) {
              updated.real_world_practice = mergedPedagogy.real_world_practice;
            }
            return updated;
          });
        }

        if (phase3Result.status === 'rejected' && phase4Result.status === 'rejected') {
          setGenerationError('Both Phase 3 and Phase 4 failed.');
        }
      })
      .catch((err) => {
        setGenerationError(err.message || 'Failed to generate Phase 3/4.');
        console.error('Phase 3/4 Generation Error:', err);
      })
      .finally(() => {
        phase45InFlightRef.current = false;
        setIsGeneratingPhase4(false);
      });
  }, [
    activeSection,
    isMasterFlow,
    userId,
    localPedagogy?.syntax_balance_scale,
    lesson.target_language,
    lesson.difficulty,
    lesson.title,
    allBlueprints,
    lesson.topic_id,
  ]);

  const [localMicroSimResults, setLocalMicroSimResults] = useState<CheatCodeMicroSimResult[]>(
    lesson.progress?.micro_sim_results || [],
  );

  // Reset verification when lesson changes
  useEffect(() => {
    setActiveToolIndex(0); // Reset tab to first tool
    setLocalMicroSimResults(lesson.progress?.micro_sim_results || []);
  }, [lesson.topic_id]);

  // Toolbox State
  const [activeToolIndex, setActiveToolIndex] = useState(0);

  const [showShareModal, setShowShareModal] = useState(false);

  const getShareableContent = (): ShareableContent => {
    const breakdown = localPedagogy?.concept_breakdown;
    if (breakdown) {
      return {
        type: 'cheatcode',
        title: lesson.title,
        items: breakdown.mechanics.map((m) => ({
          toolName: m.pattern_name,
          formula: m.structure_formula,
          example: m.practice_examples?.[0]?.base_phrase || '',
          usageScenario: m.usage_scenario,
        })),
      };
    }

    const toolbox = localPedagogy?.the_toolbox;
    if (!toolbox) return { type: 'cheatcode', title: lesson.title, items: [] };

    const tools = [toolbox.tool_1, toolbox.tool_2, toolbox.tool_3, toolbox.tool_4, toolbox.tool_5]
      .filter(Boolean)
      .map((t: any) => ({
        toolName: t.name,
        formula: t.structure_formula,
        example: t.example,
        usageScenario: t.usage_scenario,
      }));

    return {
      type: 'cheatcode',
      title: lesson.title,
      items: tools,
    };
  };

  return (
    <ImmersiveShell
      topBar={
        <div className="border-b border-border-default bg-bg-elevated backdrop-blur-md sticky top-0 z-10 w-full">
          <div className="max-w-7xl mx-auto w-full">
            {/* Title Row */}
            <div className="px-4 py-4 flex items-center justify-between text-center">
              <div className="flex items-center gap-4">
                {/* Button Removed from Header */}
                <div>
                  <div className="flex items-center gap-2">
                    <Terminal size={16} className="text-primary" />
                    <h1 className="font-mono text-primary text-sm tracking-wider uppercase">
                      {lesson.title || 'UNKNOWN_PROTOCOL'}
                    </h1>
                  </div>
                </div>
              </div>

              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg bg-bg-surface hover:bg-bg-elevated-hover border border-border-default text-xs font-bold transition-colors"
              >
                EXIT
              </button>
            </div>

            {/* Desktop Navigation (Sticky Tabs - Integrated) */}
            <div className="hidden md:flex items-center gap-6 px-8 overflow-x-auto no-scrollbar border-t border-border-default/10">
              <TabButton
                active={activeSection === 'hook'}
                onClick={() => setActiveSection('hook')}
                icon={<PlayCircle size={18} />}
                label="01. Structural"
                subtitle="Blueprint Hook"
                color="blue"
              />
              <TabButton
                active={activeSection === 'toolbox'}
                onClick={() => setActiveSection('toolbox')}
                icon={<Cpu size={18} />}
                label="02. Logic Hub"
                subtitle="Mental Models"
                color="emerald"
              />
              <TabButton
                active={activeSection === 'practice'}
                onClick={() => setActiveSection('practice')}
                icon={<Target size={18} />}
                label="03. Active Lab"
                subtitle="Practice Drills"
                color="purple"
              />
              <TabButton
                active={activeSection === 'microsim'}
                onClick={() => setActiveSection('microsim')}
                icon={<Mic size={18} />}
                label="04. Production"
                subtitle="Micro-Simulations"
                color="blue"
              />
            </div>
          </div>
        </div>
      }
      className="bg-bg-surface text-text-secondary font-sans"
    >
      <div className="flex flex-col">
        <div className="md:hidden w-full bg-transparent">
          <div className="max-w-7xl mx-auto border-b border-border-default overflow-x-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center py-2 gap-2 no-scrollbar shrink-0">
              <MobileNavTab
                active={activeSection === 'hook'}
                onClick={() => setActiveSection('hook')}
                icon={<PlayCircle size={14} />}
                label="Structural"
              />
              <MobileNavTab
                active={activeSection === 'toolbox'}
                onClick={() => setActiveSection('toolbox')}
                icon={<Cpu size={14} />}
                label="Logic Hub"
              />
              <MobileNavTab
                active={activeSection === 'practice'}
                onClick={() => setActiveSection('practice')}
                icon={<Target size={14} />}
                label="Active Lab"
              />
              <MobileNavTab
                active={activeSection === 'microsim'}
                onClick={() => setActiveSection('microsim')}
                icon={<Mic size={14} />}
                label="Production"
              />
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto pb-20">
            <AnimatePresence mode="wait">
              {activeSection === 'hook' && (
                <motion.div key="hook" {...fadeIn} className="space-y-8">
                  {isMasterFlow && localPedagogy?.grammar_constructor ? (
                    <BlueprintConstructor
                      data={localPedagogy.grammar_constructor}
                      onComplete={() => setActiveSection('toolbox')}
                    />
                  ) : localPedagogy?.hook ? (
                    <div className="bg-bg-elevated border border-border-subtle rounded-xl p-6 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-error/50" />
                      <p className="text-lg text-text-muted mb-8 font-light italic leading-relaxed">
                        "{localPedagogy.hook.description}"
                      </p>
                      {localPedagogy.hook.emotional_stakes && (
                        <div className="mb-6 flex items-center justify-between bg-error/10 border border-error/20 p-4 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Activity className="text-error" size={20} />
                            <span className="font-bold text-text-primary text-sm uppercase tracking-wider">
                              Social Tension
                            </span>
                          </div>
                          <span className="text-error font-mono font-bold">
                            {localPedagogy.hook.emotional_stakes}
                          </span>
                        </div>
                      )}

                      <div className="space-y-6">
                        {(localPedagogy.hook.scenarios || []).map((scene: any, idx: number) => (
                          <div key={idx} className="relative pl-6 border-l-2 border-border-subtle">
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className={clsx(
                                  'font-mono text-xs px-2 py-0.5 rounded',
                                  (scene.actor || '').toLowerCase().includes('pro')
                                    ? 'bg-primary/20 text-primary'
                                    : 'bg-error/20 text-error',
                                )}
                              >
                                {(scene.actor || 'Actor').toUpperCase()}
                              </span>
                            </div>
                            <div className="text-xl font-medium text-text-primary mb-2 font-serif flex items-center gap-2">
                              "{scene.line}"
                              <TTSButton
                                text={scene.line}
                                language={lesson.target_language}
                                size="sm"
                              />
                            </div>
                            <div className="text-sm text-text-muted italic mb-2">
                              Reaction: {scene.reaction}
                            </div>
                            <div className="text-xs font-mono text-info bg-info/10 p-2 rounded border border-info/20">
                              {'>'} ANALYTICS: {scene.analysis}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      title="No Data Found"
                      message="This phase is structurally empty."
                      icon={FileX}
                    />
                  )}
                </motion.div>
              )}

              {activeSection === 'toolbox' && (
                <motion.div key="tools" {...fadeIn} className="space-y-8">
                  {isGeneratingPhase2 ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                      <Cpu className="text-primary animate-pulse" size={48} />
                      <div className="text-primary font-mono text-xl animate-pulse tracking-widest uppercase">
                        Compiling Logic Switchboard...
                      </div>
                      <div className="text-text-muted text-sm font-mono mt-2 text-center max-w-md">
                        Extracting core mechanics and cognitive models.
                      </div>
                    </div>
                  ) : generationError && !localPedagogy?.concept_breakdown && isMasterFlow ? (
                    <EmptyState
                      title="Compilation Failed"
                      message={generationError}
                      icon={AlertTriangle}
                    />
                  ) : localPedagogy?.concept_breakdown ? (
                    <LogicSwitchboard
                      conceptData={localPedagogy.concept_breakdown}
                      blueprints={allBlueprints}
                      onComplete={() => setActiveSection('practice')}
                    />
                  ) : localPedagogy?.the_toolbox ? (
                    <div className="flex flex-col space-y-6">
                      <p className="text-text-muted">
                        {(localPedagogy.the_toolbox as any).description}
                      </p>

                      {/* --- TAB NAVIGATION --- */}
                      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar border-b border-border-default">
                        {[
                          localPedagogy.the_toolbox.tool_1,
                          localPedagogy.the_toolbox.tool_2,
                          localPedagogy.the_toolbox.tool_3,
                          localPedagogy.the_toolbox.tool_4,
                          localPedagogy.the_toolbox.tool_5,
                        ].map(
                          (tool, index) =>
                            tool && (
                              <button
                                key={index}
                                onClick={() => setActiveToolIndex(index)}
                                className={clsx(
                                  'px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all border',
                                  activeToolIndex === index
                                    ? 'bg-primary text-white border-primary shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                                    : 'bg-bg-elevated text-text-muted border-border-default hover:bg-bg-surface hover:text-text-primary',
                                )}
                              >
                                Tool {index + 1}
                                {/* SOTA: Signal Bar */}
                                {(tool as any).frequency_level !== undefined && (
                                  <span
                                    className="ml-2 flex gap-0.5"
                                    title={`Frequency Level: ${(tool as any).frequency_level}/5`}
                                  >
                                    {[1, 2, 3, 4, 5].map((level) => (
                                      <div
                                        key={level}
                                        className={clsx(
                                          'w-1 h-2 rounded-sm',
                                          level <= ((tool as any).frequency_level ?? 0)
                                            ? activeToolIndex === index
                                              ? 'bg-white'
                                              : 'bg-primary'
                                            : 'bg-white/10',
                                        )}
                                      />
                                    ))}
                                  </span>
                                )}
                              </button>
                            ),
                        )}
                      </div>

                      {/* --- ACTIVE TOOL CONTENT --- */}
                      <div className="min-h-[500px]">
                        {[
                          localPedagogy.the_toolbox.tool_1,
                          localPedagogy.the_toolbox.tool_2,
                          localPedagogy.the_toolbox.tool_3,
                          localPedagogy.the_toolbox.tool_4,
                          localPedagogy.the_toolbox.tool_5,
                        ].map(
                          (tool: any, i: number) =>
                            tool &&
                            activeToolIndex === i && (
                              <motion.div
                                key={i}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                                className="bg-bg-elevated border border-border-default rounded-2xl p-6 md:p-8 flex flex-col relative overflow-hidden shadow-2xl"
                              >
                                {/* Header & Nav */}
                                <div className="mb-6 relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-4">
                                  <div>
                                    <span className="text-xs font-mono text-primary mb-2 block tracking-widest">
                                      TOOL_0{i + 1} // FOCUS MODE
                                    </span>
                                    <h3 className="text-3xl font-bold text-text-primary mb-4 flex items-center gap-3">
                                      {tool.name}
                                      {tool.frequency_label && (
                                        <span className="text-xs px-2 py-1 rounded bg-primary/20 text-primary font-mono tracking-wide border border-primary/30">
                                          {tool.frequency_label}
                                        </span>
                                      )}
                                    </h3>
                                    <div className="bg-bg-surface rounded-xl p-4 font-mono text-primary text-base md:text-lg border border-primary/20 shadow-inner">
                                      {tool.structure_formula}
                                    </div>
                                  </div>

                                  {/* Navigation Buttons (Relative) */}
                                  <div className="flex gap-2 self-end md:self-start">
                                    <button
                                      disabled={i === 0}
                                      onClick={(e) => {
                                        e?.stopPropagation?.();
                                        setActiveToolIndex((prev) => prev - 1);
                                      }}
                                      className="px-4 py-2 rounded-lg bg-bg-surface text-text-muted hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed border border-border-default hover:bg-bg-elevated text-xs font-bold uppercase transition-all flex items-center gap-2"
                                    >
                                      ← PREV
                                    </button>
                                    <button
                                      disabled={
                                        i === 4 ||
                                        !(localPedagogy?.the_toolbox as any)?.[
                                          `tool_${i + 2}` as keyof typeof localPedagogy.the_toolbox
                                        ]
                                      }
                                      onClick={(e) => {
                                        e?.stopPropagation?.();
                                        setActiveToolIndex((prev) => prev + 1);
                                      }}
                                      className="px-4 py-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 disabled:opacity-30 disabled:cursor-not-allowed border border-primary/30 text-xs font-bold uppercase transition-all flex items-center gap-2"
                                    >
                                      NEXT TOOL →
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-8 flex-1 relative z-10">
                                  <div>
                                    <div className="text-xs text-text-muted uppercase font-bold mb-2">
                                      Operational Protocol
                                    </div>
                                    <SmartList
                                      text={tool.usage_scenario}
                                      className="text-base text-text-secondary leading-relaxed"
                                    />
                                  </div>

                                  {tool.spatial_metaphor && (
                                    <div className="bg-bg-surface p-5 rounded-xl border border-border-default flex items-start gap-4 shadow-sm">
                                      <div className="p-2 bg-primary/10 text-primary rounded-lg shrink-0 mt-1">
                                        <Compass size={20} />
                                      </div>
                                      <div>
                                        <h4 className="text-xs font-bold text-text-primary uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                          Spatial Metaphor
                                        </h4>
                                        <p className="text-text-secondary leading-relaxed">
                                          {tool.spatial_metaphor}
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {/* Interactive Examples (New v2) */}
                                  {tool.interactive_examples &&
                                  tool.interactive_examples.length > 0 ? (
                                    <div className="mt-8 space-y-6">
                                      <div className="flex items-center gap-3 text-primary uppercase font-bold text-xs tracking-wider border-b border-white/10 pb-2">
                                        <Zap size={14} /> Live Field Test
                                      </div>
                                      {tool.interactive_examples.map((ex: any, idx: number) => (
                                        <div
                                          key={idx}
                                          className="bg-bg-surface rounded-2xl overflow-hidden border border-border-default shadow-lg"
                                        >
                                          <div className="px-4 py-2 bg-bg-elevated text-[10px] text-text-muted font-mono flex justify-between">
                                            <span>SIMULATION_0{idx + 1}</span>
                                            <span>STATUS: PENDING</span>
                                          </div>
                                          <div className="p-2">
                                            <ErrorBoundary label="Syntax Exercise" compact>
                                              <SyntaxLab
                                                targetSentence={ex.target_sentence}
                                                blocks={(ex.blocks || []).map((b: any) => ({
                                                  token: b.token,
                                                  label: b.hint || b.label,
                                                  color: b.color || 'slate',
                                                  insight: b.hint,
                                                }))}
                                                translation={ex.translation}
                                                architectNote={
                                                  ex.explanation || `Applying: ${tool.name}`
                                                }
                                                targetLanguage={lesson.target_language}
                                              />
                                            </ErrorBoundary>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    /* Legacy Static Example */
                                    <div>
                                      <div className="text-xs text-text-muted uppercase font-bold mb-1">
                                        Example
                                      </div>
                                      <p className="text-sm text-text-secondary italic">
                                        "{tool.example}"
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            ),
                        )}
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      title="Box Empty"
                      message="No mental tools defined for this lesson."
                      icon={FileX}
                    />
                  )}
                </motion.div>
              )}

              {activeSection === 'practice' && (
                <motion.div key="practice" {...fadeIn} className="space-y-8">
                  {isGeneratingPhase4 ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                      <CheckCircle className="text-primary animate-pulse" size={48} />
                      <div className="text-primary font-mono text-xl animate-pulse tracking-widest uppercase">
                        Compiling Active Lab...
                      </div>
                      <div className="text-text-muted text-sm font-mono mt-2 text-center max-w-md">
                        Calibrating syntax and transformation drills.
                      </div>
                    </div>
                  ) : generationError && !localPedagogy?.syntax_balance_scale && isMasterFlow ? (
                    <EmptyState
                      title="Compilation Failed"
                      message={generationError}
                      icon={AlertTriangle}
                    />
                  ) : isMasterFlow ? (
                    <ErrorBoundary label="Confidence Check" showRetry>
                      <ConfidenceCheck
                        syntaxData={localPedagogy?.syntax_balance_scale}
                        conceptData={localPedagogy?.concept_breakdown}
                        realWorldData={localPedagogy?.real_world_practice}
                        onComplete={() => setActiveSection('microsim')}
                      />
                    </ErrorBoundary>
                  ) : localPedagogy?.real_world_practice ? (
                    <RealWorldPractice
                      data={localPedagogy.real_world_practice}
                      onComplete={() => onClose()}
                    />
                  ) : localPedagogy?.interactive_practice ? (
                    localPedagogy.interactive_practice.sprint_mode ? (
                      <ErrorBoundary label="Decryption Sprint" showRetry>
                        <DecryptionSprint
                          items={localPedagogy.interactive_practice.items}
                          onComplete={(_score: number) => {
                            // console.log("Sprint Complete", _score);
                          }}
                          timeLimit={localPedagogy.interactive_practice.time_limit || 30}
                        />
                      </ErrorBoundary>
                    ) : (
                      /* Legacy Check */
                      <>
                        <div className="text-center mb-8">
                          <div className="inline-block p-2 bg-primary/20 rounded-lg text-primary mb-4">
                            <PlayCircle size={32} />
                          </div>
                          <h3 className="text-xl font-bold text-text-primary">
                            {localPedagogy.interactive_practice.instruction}
                          </h3>
                          <p className="text-text-muted text-sm mt-2 font-mono">
                            TYPE: {localPedagogy.interactive_practice.type}
                          </p>
                        </div>

                        <div className="space-y-4">
                          {(localPedagogy.interactive_practice.items || []).map(
                            (item: any, i: number) => (
                              <div
                                key={i}
                                className="bg-white/5 border border-white/10 rounded-xl p-6 transition-all hover:bg-white/10"
                              >
                                <div className="text-lg text-white mb-4">{item.prompt}</div>

                                <div className="relative group">
                                  <div className="bg-bg-surface p-4 rounded-lg border border-border-default text-text-disabled text-center font-mono cursor-help select-none">
                                    HOVER TO REVEAL KEY
                                  </div>
                                  <div className="absolute inset-0 bg-primary flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold shadow-lg">
                                    {item.correct_answer}
                                  </div>
                                </div>

                                <div className="mt-4 text-xs text-text-muted pl-4 border-l border-border-default">
                                  LOGIC: {item.reasoning}
                                </div>
                              </div>
                            ),
                          )}
                        </div>
                      </>
                    )
                  ) : (
                    <EmptyState
                      title="No Test Configured"
                      message="Interactive practice module is missing."
                      icon={FileX}
                    />
                  )}
                </motion.div>
              )}

              {activeSection === 'microsim' && isMasterFlow && (
                <motion.div key="microsim" {...fadeIn} className="space-y-8">
                  <ErrorBoundary label="Micro-Simulations" showRetry>
                    <GrammarMicroSim
                      realWorldData={localPedagogy?.real_world_practice}
                      conceptData={localPedagogy?.concept_breakdown}
                      previousResults={localMicroSimResults}
                      onGrade={async (input) => {
                        return (await aiService.gradeCheatCodeMicroSim({
                          targetLanguage: lesson.target_language,
                          nativeLanguage: 'English',
                          cefrLevel: lesson.cefr_level as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
                          context: input.context,
                          grammarTool: input.grammarTool,
                          expectedPhrase: input.expected,
                          userAttempt: input.userInput,
                          attemptNumber: input.attemptNumber,
                        })) as any;
                      }}
                      onResult={(result: CheatCodeMicroSimResult) => {
                        setLocalMicroSimResults((prev) => {
                          const updated = [...prev, result];
                          if (userId && lesson.topic_id) {
                            saveCheatCodePhaseResults(lesson.topic_id, userId, {
                              micro_sim_results: updated,
                            });
                          }
                          return updated;
                        });
                      }}
                      onComplete={() => {
                        if (userId && lesson.topic_id) {
                          saveCheatCodePhaseResults(lesson.topic_id, userId, {
                            completed_phases: [1, 2, 3, 4, 5],
                          });
                        }
                        onClose();
                      }}
                    />
                  </ErrorBoundary>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {showShareModal && (
        <InfographicModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          content={getShareableContent()}
        />
      )}
    </ImmersiveShell>
  );
};

const TabButton: React.FC<{
  active?: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  subtitle: string;
  color?: string;
}> = ({ active, onClick, icon, label, subtitle }) => {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex items-center gap-2 md:gap-3 py-4 border-b-2 transition-all shrink-0 text-left group',
        active
          ? 'border-primary text-primary'
          : 'border-transparent text-text-muted hover:text-text-primary',
      )}
    >
      <div
        className={clsx(
          'hidden md:block p-1.5 md:p-2 rounded-lg transition-colors',
          active ? 'bg-primary/10' : 'bg-bg-elevated group-hover:bg-bg-elevated-hover',
        )}
      >
        {icon}
      </div>
      <div>
        <div className="font-bold text-xs md:text-sm whitespace-nowrap">{label.split(':')[0]}</div>
        <div className="text-[9px] md:text-[10px] opacity-60 uppercase tracking-wider font-bold hidden md:block">
          {subtitle}
        </div>
      </div>
    </button>
  );
};

export default CheatCodeView;
