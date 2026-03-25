import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Layers,
  Sparkles,
  Zap,
  GraduationCap,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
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

const SupersetAnthology: React.FC = () => {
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

    return [
      {
        key: 'vocab',
        available: (supersetSet.vocabulary?.length || 0) > 0,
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
        key: 'reading',
        available: (supersetSet.readingSections?.length || 0) > 0,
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
              ? `/reading?sectionId=${encodeURIComponent(primaryReadingSectionId)}&fromSuperset=${encodeURIComponent(supersetSet.id)}`
              : `/reading?fromSuperset=${encodeURIComponent(supersetSet.id)}`,
          ),
      },
      {
        key: 'cheat-codes',
        available: (supersetSet.grammarLessons?.length || 0) > 0,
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
        key: 'blueprints',
        available: (supersetSet.blueprints?.length || 0) > 0,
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
  const goals = topicDNA?.communicativeGoals?.slice(0, 4) || [];
  const formulaCount = meta?.blueprintManifest?.length || 0;
  const anchorCount = meta?.anchorVocabulary?.length || 0;
  const formulaLinkCount = meta?.formulaLinks?.length || 0;

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className={emptyStateClass}>
          <p className="text-sm">Loading Superset anthology...</p>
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
            This anthology could not be found, or the selected set is not marked as a Superset.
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

    return (
      <div className="space-y-6">
        <section className={`${shellCardClass} overflow-hidden`}>
          <div className="bg-linear-to-r from-warning/15 via-warning/8 to-bg-surface border-b border-warning/10 p-5 lg:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className={chipClass}>Superset Anthology</div>
                <h2 className="mt-3 text-2xl font-bold text-text-primary">{supersetSet.title}</h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-text-muted">
                  {topicDNA?.scenarioSummary ||
                    worldContext?.summary ||
                    supersetSet.courseInfo?.overview ||
                    'A connected study-set anthology where vocabulary, grammar, reading, and blueprint layers support each other.'}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-border-default bg-bg-surface/80 px-3 py-1 text-xs font-medium text-text-muted">
                    {supersetSet.targetLanguage}
                  </span>
                  {(supersetSet.cefrLevel || supersetSet.difficulty) && (
                    <span className="rounded-full border border-border-default bg-bg-surface/80 px-3 py-1 text-xs font-medium text-text-muted">
                      {supersetSet.cefrLevel || supersetSet.difficulty}
                    </span>
                  )}
                  {topicDNA?.canonicalTopic && (
                    <span className="rounded-full border border-border-default bg-bg-surface/80 px-3 py-1 text-xs font-medium text-text-muted">
                      {topicDNA.canonicalTopic}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:min-w-[280px]">
                <div className="rounded-xl border border-border-default bg-bg-surface/80 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                    Anchor Words
                  </div>
                  <div className="mt-1 text-lg font-bold text-text-primary">{anchorCount}</div>
                </div>
                <div className="rounded-xl border border-border-default bg-bg-surface/80 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                    Core Formulas
                  </div>
                  <div className="mt-1 text-lg font-bold text-text-primary">{formulaCount}</div>
                </div>
                <div className="rounded-xl border border-border-default bg-bg-surface/80 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                    Formula Links
                  </div>
                  <div className="mt-1 text-lg font-bold text-text-primary">{formulaLinkCount}</div>
                </div>
                <div className="rounded-xl border border-border-default bg-bg-surface/80 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                    Modules
                  </div>
                  <div className="mt-1 text-lg font-bold text-text-primary">
                    {moduleCards.filter((card) => card.available).length}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-[1.1fr_0.9fr] lg:p-6">
            <div className="space-y-5">
              <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                <div className="flex items-center gap-2 text-text-primary">
                  <Sparkles size={16} className="text-warning" />
                  <h3 className="text-sm font-bold">Anthology Metadata</h3>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-bg-surface/60 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                      Pipeline
                    </div>
                    <div className="mt-1 text-sm font-semibold text-text-primary">
                      {meta?.pipeline || 'superset'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-bg-surface/60 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                      Setting
                    </div>
                    <div className="mt-1 text-sm font-semibold text-text-primary">
                      {worldContext?.setting ||
                        topicDNA?.suggestedSettings?.[0] ||
                        'General scenario'}
                    </div>
                  </div>
                </div>

                {worldContext?.setting && (
                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-warning/10 bg-warning/5 p-3 text-sm text-text-muted">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-warning" />
                    <p>{worldContext.setting}</p>
                  </div>
                )}
              </div>

              {goals.length > 0 && (
                <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                  <h3 className="text-sm font-bold text-text-primary">Communicative Goals</h3>
                  <div className="mt-3 space-y-2">
                    {goals.map((goal, index) => (
                      <div
                        key={`${goal}-${index}`}
                        className="flex items-start gap-2 rounded-lg bg-bg-surface/60 p-3"
                      >
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-warning" />
                        <p className="text-sm text-text-muted">{goal}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-5">
              {keywordList.length > 0 && (
                <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                  <h3 className="text-sm font-bold text-text-primary">Theme Keywords</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {keywordList.map((keyword, index) => (
                      <span
                        key={`${keyword}-${index}`}
                        className="rounded-full border border-info/20 bg-info/10 px-3 py-1 text-xs font-medium text-info"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {anchorWords.length > 0 && (
                <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                  <h3 className="text-sm font-bold text-text-primary">Anchor Vocabulary</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {anchorWords.map((item, index) => (
                      <span
                        key={`${item.word}-${index}`}
                        className="rounded-full border border-warning/20 bg-warning/10 px-3 py-1 text-xs font-medium text-warning"
                        title={item.translation}
                      >
                        {item.word}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className={`${shellCardClass} p-5 lg:p-6`}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                Module Anthology
              </p>
              <h3 className="mt-1 text-lg font-bold text-text-primary">
                Open the connected module layers
              </h3>
              <p className="mt-1 text-sm text-text-muted">
                Each card below routes you to the correct module while keeping this Superset as the
                active set.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {moduleCards.map((card) => (
              <ModuleCard
                key={card.key}
                title={card.title}
                description={card.description}
                themeColor={card.themeColor}
                typeBadge={card.typeBadge}
                bottomTags={card.bottomTags}
                icon={card.icon}
                onClick={card.onClick}
                isActive={false}
              />
            ))}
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
                onClick={() => navigate('/library')}
                className="inline-flex items-center justify-center rounded-lg border border-border-default bg-bg-surface p-2 text-text-muted transition-colors hover:text-text-primary"
                aria-label="Back to Library"
              >
                <ArrowLeft size={18} />
              </button>
            }
            title="Superset Anthology"
            meta="One connected set, organized into module pathways."
          />
          <PageHeader
            leading={
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate('/library')}
                  className="inline-flex items-center justify-center rounded-lg border border-border-default bg-bg-surface p-2 text-text-muted transition-colors hover:text-text-primary"
                  aria-label="Back to Library"
                >
                  <ArrowLeft size={18} />
                </button>
                <Logo showText={false} iconClassName="w-7 h-7" className="gap-0!" />
              </div>
            }
            title="Superset Anthology"
            meta="Open the connected modules from one anthology card."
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

export default SupersetAnthology;
