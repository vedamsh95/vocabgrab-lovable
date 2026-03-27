import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowLeft, BookOpen, Layers, Zap, GraduationCap, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/auth';
import { getAllSets, setActiveSetId } from '../../lib/storage';
import type { StudySet } from '../../types/schema';
import { AppButton } from '../Common/AppButton';
import { Logo } from '../Common/Logo';
import { ModuleCard } from '../Common/ModuleCard';
import StandardAppShell from '../Layout/StandardAppShell';
import { MobileTopBar } from '../Layout/MobileTopBar';
import { PageHeader } from '../Layout/PageHeader';

type SupersetLikeSet = StudySet & {
  isSuperset?: boolean;
  supersetMeta?: {
    pipeline?: string;
    createdAt?: string;
    topicDNA?: {
      topicTitle?: string;
      canonicalTopic?: string;
      scenarioSummary?: string;
      themeKeywords?: string[];
      suggestedSettings?: string[];
      communicativeGoals?: string[];
      toneGuidance?: string;
    };
    anchorVocabulary?: Array<{
      word: string;
      translation: string;
      role?: string;
      reason?: string;
    }>;
    blueprintManifest?: Array<{
      id: string;
      name: string;
      structureFormula: string;
    }>;
    worldContext?: {
      title?: string;
      setting?: string;
      theme?: string;
      subThemes?: string[];
      summary?: string;
    };
    formulaLinks?: Array<{
      sentenceId: string;
      blueprintId: string;
      blueprintName: string;
    }>;
  };
};

const shellCardClass = 'rounded-2xl border border-border-default bg-bg-surface/80 backdrop-blur-sm';

const chipClass =
  'inline-flex items-center rounded-full border border-warning/20 bg-warning/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-warning';

const emptyStateClass =
  'rounded-2xl border border-border-default bg-bg-surface/80 p-8 text-center text-text-muted';

const FlowArrow: React.FC<{ direction: 'right' | 'down' }> = ({ direction }) => {
  const isRight = direction === 'right';

  return (
    <div
      className={clsx(
        'relative flex items-center justify-center pointer-events-none',
        isRight
          ? 'hidden xl:flex w-24 h-12 -mx-4 z-10 translate-y-4'
          : 'flex w-full h-12 -my-2 z-10',
      )}
    >
      <div
        className={clsx(
          'flex items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/30 p-2 shadow-[0_0_10px_rgba(16,185,129,0.1)]',
          isRight ? 'rotate-0' : 'rotate-90',
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5 12H19M19 12L13 6M19 12L13 18"
            stroke="#10b981"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

const SupersetLounge: React.FC = () => {
  const navigate = useNavigate();
  const { setId } = useParams<{ setId: string }>();

  const [userId, setUserId] = useState<string | null>(null);
  const [supersetSet, setSupersetSet] = useState<SupersetLikeSet | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    const load = async () => {
      setIsLoading(true);

      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id || null;

      if (!alive) return;
      setUserId(uid);

      if (!uid || !setId) {
        setSupersetSet(null);
        setIsLoading(false);
        return;
      }

      const sets = getAllSets(uid);
      const found = sets.find((set) => set.id === setId) as SupersetLikeSet | undefined;

      if (!alive) return;

      if (found?.isSuperset) {
        setSupersetSet(found);
      } else {
        setSupersetSet(null);
      }

      setIsLoading(false);
    };

    load();

    return () => {
      alive = false;
    };
  }, [setId]);

  const meta = supersetSet?.supersetMeta;
  const topicDNA = meta?.topicDNA;
  const worldContext = meta?.worldContext;

  const moduleCards = useMemo(() => {
    if (!supersetSet || !userId) return [];

    const activateAndGo = (path: string) => {
      setActiveSetId(supersetSet.id, userId);
      navigate(path);
    };

    const primaryReadingSectionId = supersetSet.readingSections?.[0]?.id;

    // ----- COMPLETION LOGIC -----
    const isVocabCompleted = localStorage.getItem(`vocab_completed_${supersetSet.id}`) === 'true';

    const isCheatCodesCompleted =
      localStorage.getItem(`cheatcodes_completed_${supersetSet.id}`) === 'true' ||
      ((supersetSet.grammarLessons?.[0] as any)?.progress?.completed_phases?.includes(4) ?? false);

    const isReadingCompleted =
      localStorage.getItem(`reading_completed_${supersetSet.id}`) === 'true' ||
      (supersetSet.readingSections?.[0]?.readingProgress?.length || 0) > 0;

    const isBlueprintsCompleted =
      localStorage.getItem(`blueprints_completed_${supersetSet.id}`) === 'true';
    // ----------------------------

    return [
      {
        key: 'vocab',
        available: (supersetSet.vocabulary?.length || 0) > 0,
        isCompleted: isVocabCompleted,
        title: 'Vocabulary Studio',
        description:
          'Open the connected vocabulary layer, including the shared lexicon and flashcard-ready seed.',
        themeColor: 'primary' as const,
        typeBadge: 'Vocabulary',
        bottomTags: [`${supersetSet.vocabulary?.length || 0} Items`, 'Seed Layer', 'Connected'],
        icon: <BookOpen size={16} />,
        onClick: () => activateAndGo('/study?tab=lexicon'),
      },
      {
        key: 'cheat-codes',
        available: (supersetSet.grammarLessons?.length || 0) > 0,
        isCompleted: isCheatCodesCompleted,
        title: 'Cheat Codes',
        description:
          'Open the grammar spine and pattern layer that anchors the rest of the superset.',
        themeColor: 'warning' as const,
        typeBadge: 'Cheat Codes',
        bottomTags: [
          `${supersetSet.grammarLessons?.length || 0} Lesson`,
          `${meta?.blueprintManifest?.length || 0} Formulas`,
          'Grammar Spine',
        ],
        icon: <Zap size={16} />,
        onClick: () => activateAndGo('/cheat-codes'),
      },
      {
        key: 'reading',
        available: (supersetSet.readingSections?.length || 0) > 0,
        isCompleted: isReadingCompleted,
        title: 'Reading World',
        description:
          'Enter the contextual reading layer where the seeded vocabulary and core formulas reappear naturally.',
        themeColor: 'info' as const,
        typeBadge: 'Reading',
        bottomTags: [
          `${supersetSet.readingSections?.length || 0} Section`,
          `${meta?.formulaLinks?.length || 0} Formula Links`,
          'Context',
        ],
        icon: <Layers size={16} />,
        onClick: () =>
          activateAndGo(
            primaryReadingSectionId
              ? `/reading?section=${encodeURIComponent(primaryReadingSectionId)}&fromSuperset=${encodeURIComponent(supersetSet.id)}`
              : `/reading?fromSuperset=${encodeURIComponent(supersetSet.id)}`,
          ),
      },
      {
        key: 'blueprints',
        available: (supersetSet.blueprints?.length || 0) > 0,
        isCompleted: isBlueprintsCompleted,
        title: 'Blueprints',
        description:
          'Step into the applied scenario layer built from the same world family as the reading.',
        themeColor: 'accent' as const,
        typeBadge: 'Blueprints',
        bottomTags: [
          `${supersetSet.blueprints?.length || 0} Scenario`,
          worldContext?.setting ? 'Shared World' : 'Applied Layer',
          'Roleplay',
        ],
        icon: <GraduationCap size={16} />,
        onClick: () => activateAndGo('/blueprints'),
      },
    ];
  }, [
    meta?.blueprintManifest?.length,
    meta?.formulaLinks?.length,
    navigate,
    supersetSet,
    userId,
    worldContext?.setting,
  ]);

  const anchorWords = meta?.anchorVocabulary?.slice(0, 10) || [];
  const keywordList = topicDNA?.themeKeywords?.slice(0, 8) || [];

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className={emptyStateClass}>
          <p className="text-sm">Loading Superset lounge...</p>
        </div>
      );
    }

    if (!supersetSet) {
      return (
        <div className={emptyStateClass}>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-warning/10 text-warning">
            <Layers size={24} />
          </div>
          <h3 className="text-lg font-bold text-text-primary">Superset not found</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm">
            This lounge could not be found, or the selected set is not marked as a Superset.
          </p>
          <div className="mt-6 flex justify-center">
            <AppButton
              onClick={() => navigate('/library')}
              variant="secondary"
              className="rounded-xl px-5 py-3"
            >
              Back to Library
            </AppButton>
          </div>
        </div>
      );
    }

    const isFullyMastered =
      moduleCards.filter((c) => c.available).length > 0 &&
      moduleCards.filter((c) => c.available).every((c) => c.isCompleted);

    return (
      <div className="space-y-6">
        {isFullyMastered && (
          <div className="relative overflow-hidden rounded-[32px] border border-emerald-500/30 bg-emerald-500/10 p-8 shadow-[0_0_20px_rgba(16,185,129,0.15)] text-center">
            {/* Background glows */}
            <div className="absolute -top-12 -left-12 h-32 w-32 rounded-full bg-emerald-500/20 blur-3xl"></div>
            <div className="absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-emerald-500/20 blur-3xl"></div>

            <div className="relative z-10 flex flex-col items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]">
                <CheckCircle2 size={32} strokeWidth={2.5} />
              </div>
              <h2 className="text-2xl font-black tracking-tight text-emerald-500">
                Superset Mastered
              </h2>
              <p className="max-w-md text-sm text-text-muted">
                You have successfully completed every phase of this connected learning experience.
                The anchor vocabulary and grammar formulas are now fully integrated into your
                practical fluency.
              </p>

              {/* Fluency Report Stats */}
              <div className="mt-4 flex gap-6">
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-black text-white">
                    {supersetSet.vocabulary?.length || 0}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500/70">
                    Words
                  </span>
                </div>
                <div className="h-10 w-px bg-emerald-500/20"></div>
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-black text-white">
                    {meta?.blueprintManifest?.length || 0}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500/70">
                    Formulas
                  </span>
                </div>
                <div className="h-10 w-px bg-emerald-500/20"></div>
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-black text-white">
                    {supersetSet.blueprints?.length || 0}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500/70">
                    Scenarios
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <section className={`${shellCardClass} p-5 lg:p-6`}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                Module Lounge
              </p>
              <h3 className="mt-1 text-lg font-bold text-text-primary">
                Explore connected modules
              </h3>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:flex xl:items-center xl:gap-0">
            {moduleCards.map((card, idx) => (
              <React.Fragment key={card.key}>
                <div className="xl:flex-1">
                  <ModuleCard
                    title={card.title}
                    description={card.description}
                    themeColor={card.themeColor}
                    typeBadge={card.typeBadge}
                    bottomTags={card.bottomTags}
                    icon={card.icon}
                    onClick={card.onClick}
                    isActive={false}
                    className="h-full"
                  />
                </div>
                {idx < moduleCards.length - 1 && (
                  <>
                    {/* Desktop Arrow */}
                    <FlowArrow direction="right" />
                    {/* Mobile/Tablet Arrow */}
                    <div className="xl:hidden">
                      <FlowArrow direction="down" />
                    </div>
                  </>
                )}
              </React.Fragment>
            ))}
          </div>
        </section>

        <section className={`${shellCardClass} overflow-hidden`}>
          <div className="bg-linear-to-r from-warning/15 via-warning/8 to-bg-surface border-b border-warning/10 p-5 lg:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className={chipClass}>Superset Lounge</div>
                <h2 className="mt-2 text-xl font-bold text-text-primary">{supersetSet.title}</h2>
                <p className="mt-1 max-w-3xl text-sm leading-relaxed text-text-muted line-clamp-2 md:line-clamp-none">
                  {topicDNA?.scenarioSummary ||
                    worldContext?.summary ||
                    supersetSet.courseInfo?.overview ||
                    'A connected study-set lounge.'}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-border-default bg-bg-surface/80 px-3 py-1 text-[10px] font-medium text-text-muted uppercase tracking-wider">
                    {supersetSet.targetLanguage}
                  </span>
                  {(supersetSet.cefrLevel || supersetSet.difficulty) && (
                    <span className="rounded-full border border-border-default bg-bg-surface/80 px-3 py-1 text-[10px] font-medium text-text-muted uppercase tracking-wider">
                      {supersetSet.cefrLevel || supersetSet.difficulty}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:p-6">
            {anchorWords.length > 0 && (
              <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">
                  Anchor Vocabulary
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {anchorWords.map((item: any, index: number) => (
                    <span
                      key={`${item.word}-${index}`}
                      className="rounded-full border border-warning/20 bg-warning/10 px-2 py-0.5 text-[10px] font-medium text-warning"
                      title={item.translation}
                    >
                      {item.word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {keywordList.length > 0 && (
              <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">
                  Theme Keywords
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {keywordList.map((keyword: string, index: number) => (
                    <span
                      key={`${keyword}-${index}`}
                      className="rounded-full border border-info/20 bg-info/10 px-2 py-0.5 text-[10px] font-medium text-info"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  };

  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={
              <button
                onClick={() => {
                  if (userId) setActiveSetId(null, userId);
                  navigate('/library');
                }}
                className="inline-flex items-center justify-center rounded-lg border border-border-default bg-bg-surface p-2 text-text-muted transition-colors hover:text-text-primary"
                aria-label="Back to Library"
              >
                <ArrowLeft size={18} />
              </button>
            }
            title="Superset Lounge"
            meta="One connected set, organized into module pathways."
          />
          <PageHeader
            leading={
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    if (userId) setActiveSetId(null, userId);
                    navigate('/library');
                  }}
                  className="inline-flex items-center justify-center rounded-lg border border-border-default bg-bg-surface p-2 text-text-muted transition-colors hover:text-text-primary"
                  aria-label="Back to Library"
                >
                  <ArrowLeft size={18} />
                </button>
                <Logo showText={false} iconClassName="w-7 h-7" className="gap-0!" />
              </div>
            }
            title="Superset Lounge"
            meta="Open the connected modules from one lounge card."
          />
        </>
      }
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-4 pb-32 lg:px-6 lg:py-6">
        {renderContent()}
      </div>
    </StandardAppShell>
  );
};

export default SupersetLounge;
