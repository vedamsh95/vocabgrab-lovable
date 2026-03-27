import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { getAllSets, updateStudySet, setActiveSetId } from '../../lib/storage';
import { supabase } from '../../lib/supabaseClient';
import { aiService } from '../../lib/aiService';
import {
  Book,
  MessageCircle,
  Zap,
  LayoutGrid,
  Shield,
  Loader2,
  Flag,
  Swords,
  Share2,
  Layers,
  Clock,
  Sparkles,
} from 'lucide-react';
import { SocialDynamics } from './SocialDynamics';
import { TacticalArsenal } from './TacticalArsenal';
import { Phase4FinalTest } from './Phase4FinalTest';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import type { BlueprintLesson } from '../../types/schema';

import { ErrorBoundary } from '../Common/ErrorBoundary';
import TacticalGauntlet from '../TacticalGauntlet/TacticalGauntlet';
import ImmersiveShell from '../Layout/ImmersiveShell';
import { MobileTopBar } from '../Layout/MobileTopBar';
import { PageHeader } from '../Layout/PageHeader';
import { Logo } from '../Common/Logo';
import ModuleEntryGrid from '../Common/ModuleEntryGrid';
import { ModuleCard } from '../Common/ModuleCard';
import { InfographicModal, type ShareableContent } from '../Infographics/InfographicModal';

interface LessonGroup {
  sourceTitle: string;
  blueprints: BlueprintLesson[];
}

const SectionHeader = ({
  actions,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  actions?: React.ReactNode;
}) => {
  if (!actions) return null;
  return <div className="flex justify-end mb-4">{actions}</div>;
};

const BlueprintView: React.FC = () => {
  // Note: This component acts as both the Index and the Player.
  // In a bigger app, we'd split them (BlueprintIndex, BlueprintPlayer).

  const navigate = useNavigate();
  const [showGrid, setShowGrid] = useState<boolean | null>(null);
  const [activeLesson, setActiveLesson] = useState<BlueprintLesson | null>(null);
  const [groups, setGroups] = useState<LessonGroup[]>([]);
  const [activeSet, setActiveSet] = useState<any | null>(null);

  const handleBack = () => {
    if (activeSet?.isSuperset) {
      navigate(`/superset/${activeSet.id}`);
    } else {
      const uid = activeSet?.userId;
      if (uid) setActiveSetId(null, uid);
      setActiveLesson(null);
      setShowGrid(true);
    }
  };

  const loadData = async (targetSet?: any) => {
    const { data } = await supabase.auth.getUser();
    const uid = data.user?.id;
    if (!uid) return;

    // IMPORTANT: Only hide the grid if we explicitly received a targetSet
    // Otherwise, always stay on the ModuleEntryGrid (the Lounge)
    const currentSet = targetSet;

    if (currentSet && currentSet.blueprints && currentSet.blueprints.length > 0) {
      setActiveSet(currentSet);
      setShowGrid(false);

      const allSets = getAllSets(uid);
      const loadedGroups: LessonGroup[] = [];

      if (currentSet.childSetIds && currentSet.childSetIds.length > 0) {
        currentSet.childSetIds.forEach((childId: string) => {
          const child = allSets.find((s) => s.id === childId);
          const childSet = child as any;
          if (childSet && childSet.blueprints && childSet.blueprints.length > 0) {
            loadedGroups.push({
              sourceTitle: childSet.title,
              blueprints: childSet.blueprints,
            });
          }
        });
      } else {
        loadedGroups.push({
          sourceTitle: currentSet.title,
          blueprints: currentSet.blueprints,
        });
      }
      setGroups(loadedGroups);

      // Auto-open if not a collection
      if (!currentSet.childSetIds || currentSet.childSetIds.length === 0) {
        if (loadedGroups.length > 0 && loadedGroups[0].blueprints.length > 0) {
          setActiveLesson(loadedGroups[0].blueprints[0]);
        }
      }
    } else {
      setShowGrid(true);
    }
  };

  React.useEffect(() => {
    loadData();
    const handleStorageUpdate = () => loadData();
    window.addEventListener('storage-update', handleStorageUpdate);
    return () => window.removeEventListener('storage-update', handleStorageUpdate);
  }, []);

  if (showGrid === null) return null;

  if (showGrid || !activeSet) {
    return (
      <ImmersiveShell
        topBar={
          <>
            <MobileTopBar
              leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
              title="Blueprint Lounge"
              meta="Select a strategic protocol"
            />
            <PageHeader
              leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
              title="Blueprint Lounge"
              meta="Select a strategic protocol"
            />
          </>
        }
      >
        <ModuleEntryGrid
          contentType="blueprints"
          title="Immersion Blueprints"
          subtitle="Select a scenario-based learning plan to begin your mission."
          onSelect={loadData}
        />
      </ImmersiveShell>
    );
  }

  // Determine if we show the main list or the detail view
  // We use AnimatePresence to slide between them

  return (
    <ImmersiveShell
      className="bg-bg-base"
      contentClassName="overflow-hidden"
      topBar={
        !activeLesson ? (
          <>
            <MobileTopBar
              leading={
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleBack}
                    className="flex items-center gap-2 p-2 hover:bg-bg-elevated rounded-lg transition-colors text-text-muted hover:text-text-primary"
                  >
                    <Layers size={18} />
                  </button>
                  <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
                </div>
              }
              title="Immersion Blueprints"
              meta="Scenario-based plans"
            />
            <PageHeader
              leading={
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleBack}
                    className="flex items-center gap-2 px-3 py-1.5 bg-bg-elevated hover:bg-bg-elevated-hover text-text-muted hover:text-text-primary rounded-lg transition-all border border-border-default text-xs font-bold"
                  >
                    <Layers size={16} /> All Protocols
                  </button>
                  <Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />
                </div>
              }
              title="Immersion Blueprints"
              meta="Scenario-based learning plans."
            />
          </>
        ) : undefined
      }
    >
      {/* 1. LIST VIEW */}
      <AnimatePresence mode="popLayout">
        {!activeLesson && (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="h-full overflow-y-auto pb-24 lg:pb-0"
          >
            {/* Desktop Header included in PageLayout usually, but here we can add custom if needed */}
            {/* We'll use a standardized header for list view */}
            <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
              <header className="mb-8 md:mb-12">
                <h1 className="text-3xl md:text-5xl font-black text-text-primary mb-3">
                  Immersion Blueprints
                </h1>
                <p className="text-lg text-text-muted">Scenario-based learning plans.</p>
              </header>

              {groups.length === 0 ? (
                <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6 bg-bg-surface/50 rounded-3xl border-2 border-dashed border-border-default">
                  <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <LayoutGrid size={32} className="text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-text-primary mb-2">No Blueprints Found</h2>
                  <p className="text-text-muted mb-6 max-w-md">
                    Generate your first scenario to start rollplaying.
                  </p>
                  <Link to="/import?mode=ai" className="btn-primary">
                    Generate Blueprint
                  </Link>
                </div>
              ) : (
                <div className="space-y-16">
                  {groups.map((group, groupIdx) => (
                    <section
                      key={groupIdx}
                      className="animate-in fade-in slide-in-from-bottom-8 duration-700"
                      style={{ animationDelay: `${groupIdx * 100}ms` }}
                    >
                      <div className="flex items-end justify-between border-b border-border-default pb-4 mb-6">
                        <div>
                          <div className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">
                            Campaign Season {groupIdx + 1}
                          </div>
                          <h2 className="text-2xl font-bold text-text-primary">
                            {group.sourceTitle}
                          </h2>
                        </div>
                        <div className="hidden md:block px-3 py-1 bg-bg-elevated rounded-full text-xs font-bold text-text-muted border border-border-subtle">
                          {group.blueprints.length} Missions
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {group.blueprints.map((lesson, idx) => (
                          <ModuleCard
                            key={idx}
                            title={lesson.title}
                            description={
                              (lesson.objectives || []).length > 0
                                ? (lesson.objectives || [])
                                    .slice(0, 2)
                                    .map((o) => `• ${o}`)
                                    .join('\n')
                                : 'Master this scenario by analyzing native dynamics and deploying tactics.'
                            }
                            themeColor="accent"
                            typeBadge={
                              <span className="px-3 py-1 bg-bg-surface/80 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-accent border border-accent/20">
                                MISSION {idx + 1}
                              </span>
                            }
                            icon={<Zap size={16} />}
                            topRightMetrics={
                              <>
                                <span className="text-[10px] font-black w-auto text-text-muted flex items-center gap-1.5 uppercase tracking-wider">
                                  <Clock size={12} className="text-accent" />
                                  {lesson.duration || '15m'}
                                </span>
                                {lesson.init_data && (
                                  <span className="px-2 py-0.5 rounded-md bg-accent/20 text-[10px] font-bold uppercase tracking-wider text-accent border border-accent/20 animate-pulse ml-2 flex items-center gap-1">
                                    <Sparkles size={10} /> V2
                                  </span>
                                )}
                              </>
                            }
                            onClick={() => setActiveLesson(lesson)}
                          />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* 2. DETAIL VIEW (Refactored to match CheatCodeView) */}
        {activeLesson && (
          <motion.div
            key="detail"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="fixed inset-0 z-50 bg-bg-surface flex flex-col overflow-y-auto"
          >
            <LessonDetail
              lesson={activeLesson}
              activeSet={activeSet}
              targetLanguage={activeSet?.targetLanguage}
              onClose={() => setActiveLesson(null)}
              onLessonUpdate={setActiveLesson}
              onExitGrid={() => {
                setActiveLesson(null);
                if (activeSet?.isSuperset) {
                  navigate(`/superset/${activeSet.id}`);
                } else {
                  setShowGrid(true);
                }
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </ImmersiveShell>
  );
};

const LessonDetail: React.FC<{
  lesson: BlueprintLesson;
  activeSet?: any;
  targetLanguage?: string;
  onClose: () => void;
  onLessonUpdate: (lesson: BlueprintLesson) => void;
  onExitGrid: () => void;
}> = ({ lesson, activeSet, targetLanguage, onClose, onLessonUpdate, onExitGrid }) => {
  const [activeTab, setActiveTab] = useState<
    'immersion' | 'deconstruction' | 'stress_mode' | 'mission_brief'
  >('immersion');
  const [showShareModal, setShowShareModal] = useState(false);
  const [activePathIndex, setActivePathIndex] = useState<number>(0);
  const [isGeneratingPhase2, setIsGeneratingPhase2] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Animation variants
  const fadeIn = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
  };

  const getShareableContent = (): ShareableContent => {
    const raw = lesson.deconstruction?.nativePhrases;
    const items = (Array.isArray(raw) ? raw : (raw as any)?.items || []).map((p: any) => ({
      sentence: p.phrase,
      translation: p.translation,
      breakdown: p.logic?.the_unspoken_rule || 'Native Logic',
    }));

    return {
      type: 'blueprint',
      title: lesson.title,
      items:
        items.length > 0
          ? items
          : [
              {
                sentence: 'No phrases extracted',
                translation: 'Check lesson content',
                breakdown: '---',
              },
            ],
    };
  };

  // Reset tab when lesson changes
  React.useEffect(() => {
    setActiveTab('immersion');
  }, [lesson]);

  const handleSocialDynamicsComplete = async (idx?: number) => {
    // Legacy support
    if (lesson.specialist_paths && !lesson.init_data) {
      setActiveTab('deconstruction');
      return;
    }

    // V2 support
    if (lesson.init_data) {
      const idxToUse = idx !== undefined ? idx : activePathIndex;
      const selectedId = lesson.init_data.archetype_previews[idxToUse].id;

      // If we already generated phases for this archetype, just move forward
      if (lesson.archetype_phases && lesson.archetype_phases[selectedId]) {
        setActiveTab('deconstruction');
        return;
      }

      // Otherwise, we need to generate it
      setIsGeneratingPhase2(true);
      setGenerationError(null);

      const reusedVocabulary =
        activeSet?.isSuperset && activeSet?.supersetMeta?.anchorVocabulary
          ? activeSet.supersetMeta.anchorVocabulary.map((a: any) => a.word)
          : activeSet?.vocabulary?.slice(0, 10).map((v: any) => v.word);

      try {
        const response: any = await aiService.generateBlueprintArchetype({
          targetLanguage: targetLanguage || 'en',
          nativeLanguage: activeSet?.nativeLanguage || 'en',
          cefrLevel: (activeSet?.cefrLevel as any) || 'B1',
          difficulty: activeSet?.difficulty || 'Intermediate',
          archetypeId: selectedId,
          archetypeContext: lesson.init_data.archetype_previews[activePathIndex],
          situationDescription: lesson.init_data.situation_description,
          ...(reusedVocabulary && reusedVocabulary.length > 0 ? { reusedVocabulary } : {}),
        });

        const newPhaseData =
          response.generation_schema?.blueprint_archetype_data ||
          response.generation_schema ||
          response;

        console.log('🔥 [DEBUG] RAW AI RESPONSE for Phase 2: ', response);
        console.log('🔥 [DEBUG] EXTRACTED newPhaseData: ', newPhaseData);
        // Add safety check/fallback for nested survival_kit.schema
        if (newPhaseData && typeof newPhaseData === 'object') {
          console.log('🔥 [DEBUG] newPhaseData.survival_kit: ', newPhaseData.survival_kit);
        }

        // Construct updated lesson
        const updatedLesson = { ...lesson };
        if (!updatedLesson.archetype_phases) {
          updatedLesson.archetype_phases = {};
        }
        updatedLesson.archetype_phases[selectedId] = newPhaseData;

        // Update local state so child components see the new data immediately
        onLessonUpdate(updatedLesson);

        // Attempt to save to storage so the changes persist
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user && activeSet) {
          const updatedSet = { ...activeSet };
          const bpIndex = updatedSet.blueprints?.findIndex((b: any) => b.title === lesson.title);
          if (bpIndex !== undefined && bpIndex >= 0) {
            updatedSet.blueprints[bpIndex] = updatedLesson;
            updateStudySet(updatedSet, user.id);
          }
        }

        // Since activeSet in BlueprintView is derived from global states,
        // the app will reload it due to `storage-update` event dispatched by `updateStudySet`.
        // We'll also just move to the next tab.
        setActiveTab('deconstruction');
      } catch (err: any) {
        setGenerationError(err.message || 'Failed to generate tactical arsenal.');
      } finally {
        setIsGeneratingPhase2(false);
      }
    }
  };

  return (
    <div className="flex flex-col font-sans text-text-secondary bg-bg-surface">
      {/* Header */}
      <div className="border-b border-border-default bg-bg-surface/90 backdrop-blur-md sticky top-0 z-30 w-full pt-safe">
        <div className="max-w-7xl mx-auto w-full">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center gap-2 text-primary">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <h1 className="font-mono text-primary text-sm tracking-wider uppercase">
                      BLUEPRINT // {lesson.title.substring(0, 25)}...
                    </h1>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onExitGrid}
                className="px-3 py-1.5 rounded-lg bg-bg-surface hover:bg-bg-elevated text-text-muted hover:text-text-primary border border-border-default text-[10px] font-bold transition-colors flex items-center gap-2"
              >
                <Layers size={12} /> PROTOCOLS
              </button>
              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg bg-bg-surface hover:bg-bg-elevated-hover border border-border-default text-xs font-bold transition-colors"
              >
                EXIT
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-6 px-4 sm:px-6 lg:px-8 overflow-x-auto no-scrollbar bg-transparent">
            <TabButton
              active={activeTab === 'immersion'}
              onClick={() => setActiveTab('immersion')}
              icon={<MessageCircle size={18} />}
              label="01. Read the Room"
              subtitle="Social Dynamics"
            />
            <TabButton
              active={activeTab === 'deconstruction'}
              onClick={() => setActiveTab('deconstruction')}
              icon={<Book size={18} />}
              label="02. The Arsenal"
              subtitle="Tactics & Decryption"
            />
            <TabButton
              active={activeTab === 'stress_mode'}
              onClick={() => setActiveTab('stress_mode')}
              icon={<Swords size={18} />}
              label="03. The Simulator"
              subtitle="Social Combat"
            />
            <TabButton
              active={activeTab === 'mission_brief'}
              onClick={() => setActiveTab('mission_brief')}
              icon={<Zap size={18} />}
              label="04. The Final Test"
              subtitle="Recall Evaluation"
            />
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        {/* 4. Main Content Area */}
        <div className="p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto pb-32 md:pb-20">
            <button
              onClick={onClose}
              className="mb-6 flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-elevated border border-border-default text-text-muted hover:text-text-primary hover:bg-bg-elevated-hover transition-colors text-sm font-bold"
            >
              ← Exit Blueprint
            </button>

            <AnimatePresence mode="wait">
              {/* Content Views - Each phase wrapped in ErrorBoundary */}
              {activeTab === 'immersion' && (
                <motion.div key="immersion" {...fadeIn}>
                  <SectionHeader
                    title={
                      lesson.specialist_paths || lesson.init_data ? 'READ THE ROOM' : 'THE SCENARIO'
                    }
                    subtitle={
                      lesson.specialist_paths || lesson.init_data
                        ? 'Social Dynamics'
                        : 'Context & Dialogue'
                    }
                    icon={<MessageCircle />}
                  />
                  <ErrorBoundary label="Phase 1: Scenario" showRetry>
                    <div className="relative">
                      <SocialDynamics
                        lesson={lesson}
                        activeSet={activeSet}
                        activePathIndex={activePathIndex}
                        setActivePathIndex={setActivePathIndex}
                        onComplete={handleSocialDynamicsComplete}
                      />
                      {isGeneratingPhase2 && (
                        <div className="absolute inset-0 z-50 bg-bg-surface/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-3xl border border-primary/20 shadow-[0_0_50px_rgba(var(--primary),0.1)]">
                          <Loader2 className="animate-spin text-primary mb-4" size={48} />
                          <h3 className="text-xl font-bold text-text-primary mb-2">
                            Generating Arsenal Strategy
                          </h3>
                          <p className="text-text-muted font-medium text-center max-w-sm">
                            The Director is analyzing the situation and formulating survival tactics
                            for your selected archetype...
                          </p>
                        </div>
                      )}
                      {generationError && (
                        <div className="mt-4 p-4 bg-danger/10 border border-danger/30 rounded-xl text-center">
                          <p className="text-danger font-bold text-sm mb-2">{generationError}</p>
                          <button
                            onClick={() => handleSocialDynamicsComplete()}
                            className="text-xs font-bold px-4 py-2 bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary rounded-lg border border-border-default transition-colors"
                          >
                            Retry Strategy Formulation
                          </button>
                        </div>
                      )}
                    </div>
                  </ErrorBoundary>
                </motion.div>
              )}
              {activeTab === 'deconstruction' && (
                <motion.div key="deconstruction" {...fadeIn}>
                  <SectionHeader
                    title={
                      lesson.specialist_paths || lesson.init_data ? 'THE ARSENAL' : 'SMART VOCAB'
                    }
                    subtitle={
                      lesson.specialist_paths || lesson.init_data
                        ? 'Tactics & Decryption'
                        : 'Vocab & Hacks'
                    }
                    icon={<Book />}
                    actions={
                      <button
                        onClick={() => setShowShareModal(true)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary text-xs font-bold transition-all border border-border-subtle hover:border-primary/30"
                      >
                        <Share2 size={14} /> Share
                      </button>
                    }
                  />
                  <ErrorBoundary label="Phase 2: Smart Vocab / Arsenal" showRetry>
                    <TacticalArsenal
                      lesson={lesson}
                      activeSet={activeSet}
                      activePathIndex={activePathIndex}
                      targetLanguage={targetLanguage}
                    />
                  </ErrorBoundary>
                </motion.div>
              )}
              {activeTab === 'stress_mode' && (
                <motion.div key="stress" {...fadeIn}>
                  <SectionHeader
                    title={lesson.specialist_paths ? 'THE SIMULATOR' : 'STRESS MODE'}
                    subtitle={lesson.specialist_paths ? 'Social Combat' : 'The Gauntlet'}
                    icon={<Swords />}
                  />
                  <ErrorBoundary label="Phase 3: The Simulator" showRetry>
                    <Phase3StressMode
                      lesson={lesson}
                      activeSet={activeSet}
                      activePathIndex={activePathIndex}
                      targetLanguage={targetLanguage}
                    />
                  </ErrorBoundary>
                </motion.div>
              )}
              {activeTab === 'mission_brief' && (
                <motion.div key="brief" {...fadeIn}>
                  <SectionHeader
                    title={
                      lesson.specialist_paths || lesson.init_data
                        ? 'THE FINAL TEST'
                        : 'MISSION BRIEF'
                    }
                    subtitle={
                      lesson.specialist_paths || lesson.init_data
                        ? 'Recall Evaluation'
                        : 'Roleplay Logic'
                    }
                    icon={lesson.specialist_paths || lesson.init_data ? <Zap /> : <Flag />}
                  />
                  <ErrorBoundary label="Phase 4: Curveball / Mission Brief" showRetry>
                    <Phase4FinalTest
                      lesson={lesson}
                      activeSet={activeSet}
                      activePathIndex={activePathIndex}
                      targetLanguage={targetLanguage}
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
    </div>
  );
};

// Removed TabButton component as it's replaced by MobileNavTab and NavButton
const TabButton: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  subtitle: string;
}> = ({ active, onClick, icon, label, subtitle }) => {
  // Colors not currently used in this version
  // const colors = { ... };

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
          active ? 'bg-primary/10' : 'bg-transparent group-hover:bg-bg-elevated/40',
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

const Phase3StressMode: React.FC<{
  lesson: BlueprintLesson;
  activePathIndex: number;
  targetLanguage?: string;
  activeSet?: any;
}> = ({ lesson, activePathIndex, targetLanguage, activeSet }) => {
  const isV2 = !!lesson.init_data;
  let targetName = 'Target';
  let trait = '';
  let stakes = '';
  let gauntletData: any = null;

  if (isV2) {
    const preview = lesson.init_data!.archetype_previews[activePathIndex];
    targetName = preview?.name || 'Target';
    trait = preview?.trait || '';
    stakes = preview?.failure_stakes || 'Navigate the conversation successfully';
    const phaseData = lesson.archetype_phases?.[preview?.id || ''];
    gauntletData = phaseData?.gauntlet_hook || null;
  } else {
    const activePath = lesson.specialist_paths?.[activePathIndex];
    targetName = activePath?.archetype?.name || 'Target';
    trait = activePath?.archetype?.trait || '';
    stakes = activePath?.archetype?.failure_stakes || 'Navigate the conversation successfully';
    gauntletData = activePath?.tactical_gauntlet || lesson.tacticalGauntlet;
  }

  // We construct a mock scenario if roleplayScenario doesn't exist but we have a specialist_path
  const baseScenario = lesson.roleplayScenario;
  const scenario =
    baseScenario ||
    (isV2 || !!lesson.specialist_paths?.[activePathIndex]
      ? {
          mission_id: 'sim-' + Date.now(),
          scenario_name: lesson.title || 'The Simulation',
          difficulty: 'Dynamic',
          context: {
            location: lesson.title || 'Unknown',
            the_conflict: stakes,
            objective: 'Navigate the conversation successfully',
          },
          ai_persona: {
            name: targetName,
            disposition: trait,
            trigger_phrases: [],
          },
          success_criteria: [],
        }
      : null);

  const previewId = isV2 ? lesson.init_data!.archetype_previews[activePathIndex]?.id || '' : '';
  const phaseData = isV2 ? lesson.archetype_phases?.[previewId] : null;

  // React state to force a re-render when completing a game
  const [localAttempts, setLocalAttempts] = useState<any[]>(phaseData?.gauntlet_attempts || []);
  const isLocked = localAttempts.length >= 2;

  const handleGauntletComplete = (result: any) => {
    if (phaseData) {
      if (!phaseData.gauntlet_attempts) phaseData.gauntlet_attempts = [];
      phaseData.gauntlet_attempts.push(result);
      if (activeSet?.userId) updateStudySet(activeSet, activeSet.userId);
    }
    setLocalAttempts((prev) => [...prev, result]);
  };

  return (
    <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-end mb-4">
        {localAttempts.length > 0 && (
          <span
            className={clsx(
              'px-3 py-1 rounded-full text-xs font-bold border',
              isLocked
                ? 'bg-danger/10 text-danger border-danger/30'
                : 'bg-bg-elevated text-text-muted border-border-default',
            )}
          >
            {localAttempts.length}/2 Attempts
          </span>
        )}
      </div>

      {scenario ? (
        <div className="space-y-6">
          {!isLocked && (
            <p className="text-text-muted text-lg leading-relaxed max-w-3xl">
              Enter the simulation. Your Social HP represents their patience. Make the wrong moves,
              and they will walk away.
            </p>
          )}

          {isLocked ? (
            <div className="space-y-6">
              <div className="bg-danger/10 border border-danger/30 p-6 rounded-2xl text-center">
                <Shield className="mx-auto text-danger mb-4" size={32} />
                <h3 className="text-xl font-bold text-text-primary mb-2">
                  Max Simulations Reached
                </h3>
                <p className="text-text-muted">
                  You have exhausted your 2 tactical attempts for this archetype. Review your
                  performance below.
                </p>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-bold text-text-primary uppercase tracking-widest border-b border-border-subtle pb-2">
                  Simulation History
                </h4>
                {localAttempts.map((attempt, idx) => (
                  <div
                    key={idx}
                    className="bg-bg-elevated border border-border-default p-6 rounded-2xl relative"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-4xl text-text-muted">
                      #{idx + 1}
                    </div>

                    <div className="flex items-center justify-between mb-6 relative z-10">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block mb-1">
                          Final Score
                        </span>
                        <div className="text-3xl font-black text-text-primary">
                          {attempt.score}
                          <span className="text-text-muted text-lg">/10</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary block mb-1">
                          Vibe Classification
                        </span>
                        <div className="text-lg font-bold text-text-primary">
                          {attempt.vibe_label}
                        </div>
                      </div>
                    </div>

                    <div className="bg-bg-base border border-border-subtle p-4 rounded-xl mb-6 relative z-10">
                      <p className="text-sm text-text-secondary italic">"{attempt.vibe_desc}"</p>
                    </div>

                    <div className="space-y-3 relative z-10">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block border-b border-border-subtle pb-1">
                        Chat Log Summary
                      </span>
                      <div className="max-h-64 overflow-y-auto pr-2 space-y-4 no-scrollbar">
                        {attempt.turns?.map((turn: any, tIdx: number) => (
                          <div key={tIdx} className="space-y-2">
                            <div className="bg-bg-base p-3 rounded-lg border border-border-subtle">
                              <span className="text-[10px] font-bold uppercase tracking-widest block text-text-muted mb-1">
                                Target ({turn.phase})
                              </span>
                              <p className="text-sm font-medium text-text-primary">
                                "{turn.ai_dialogue}"
                              </p>
                            </div>
                            {turn.selected_option_id && (
                              <div className="bg-primary/5 p-3 rounded-lg border border-primary/20 ml-6">
                                <span className="text-[10px] font-bold uppercase tracking-widest block text-primary mb-1">
                                  Your Tactic Choice
                                </span>
                                <p className="text-sm italic text-text-primary">
                                  "
                                  {turn.options?.find((o: any) => o.id === turn.selected_option_id)
                                    ?.label || 'Selected Tactic'}
                                  "
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="relative z-10">
              <ErrorBoundary label="Tactical Gauntlet" showRetry>
                <TacticalGauntlet
                  scenario={scenario!}
                  targetLanguage={targetLanguage || 'Target Language'}
                  nativeLanguage="English"
                  gauntletData={gauntletData!}
                  onComplete={handleGauntletComplete}
                />
              </ErrorBoundary>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-bg-elevated border border-border-default rounded-2xl p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6 text-text-muted">
            <Shield size={32} />
          </div>
          <h3 className="text-xl font-bold text-text-primary mb-2">
            No Tactical Scenario Available
          </h3>
          <p className="text-text-muted max-w-md mx-auto">
            This blueprint is from the archives and hasn't been upgraded for the Tactical Gauntlet
            yet.
          </p>
        </div>
      )}
    </div>
  );
};

export default BlueprintView;
