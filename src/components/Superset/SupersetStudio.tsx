import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  Layers,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { supabase } from '../../lib/auth';
import {
  READING_GENRES,
  READING_THEMES,
  SUPPORTED_LANGUAGES,
  SUPPORTED_NATIVE_LANGUAGES,
} from '../../lib/prompts';
import { useSupersetStore } from '../../store/useSupersetStore';
import { useUsageStore } from '../../store/useUsageStore';
import type { CEFRLevel } from '../../types/superset';
import { AppButton } from '../Common/AppButton';
import { LimitModal } from '../Common/LimitModal';
import { UsageBadge } from '../Common/UsageBadge';
import { Logo } from '../Common/Logo';
import StandardAppShell from '../Layout/StandardAppShell';
import { MobileTopBar } from '../Layout/MobileTopBar';
import { PageHeader } from '../Layout/PageHeader';
import PipelineProgress from './PipelineProgress';

const CEFR_OPTIONS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const READING_MODES = ['Story', 'Conversation', 'News'] as const;

const fieldClassName =
  'w-full bg-bg-surface border border-border-default rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-primary/50 transition-all';

const labelClassName =
  'text-[10px] font-bold text-text-muted uppercase tracking-[0.18em] mb-1.5 block';

const cardClassName = 'rounded-2xl border border-border-default bg-bg-surface/80 backdrop-blur-sm';

const SupersetStudio: React.FC = () => {
  const navigate = useNavigate();
  const { fetchUsage, isLimitReached } = useUsageStore();

  const isRunning = useSupersetStore((state) => state.isRunning);
  const error = useSupersetStore((state) => state.error);
  const currentStep = useSupersetStore((state) => state.currentStep);
  const progressPercent = useSupersetStore((state) => state.progressPercent);
  const events = useSupersetStore((state) => state.events);
  const lastResult = useSupersetStore((state) => state.lastResult);
  const runGeneration = useSupersetStore((state) => state.runGeneration);
  const reset = useSupersetStore((state) => state.reset);
  const clearError = useSupersetStore((state) => state.clearError);

  const [userId, setUserId] = useState<string | null>(null);
  const [showLimitModal, setShowLimitModal] = useState(false);

  const [topic, setTopic] = useState('');
  const [nativeLanguage, setNativeLanguage] = useState('English');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [cefrLevel, setCefrLevel] = useState<CEFRLevel>('B1');
  const [readingMode, setReadingMode] = useState<(typeof READING_MODES)[number]>('Story');
  const [genre, setGenre] = useState<string>(READING_GENRES[0] || 'slice_of_life');
  const [readingTheme, setReadingTheme] = useState<string>(READING_THEMES[0] || 'food');
  const [learningObjective, setLearningObjective] = useState('');

  useEffect(() => {
    fetchUsage();
  }, [fetchUsage]);

  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUserId(data.user?.id || null);
    });

    return () => {
      active = false;
      reset();
    };
  }, [reset]);

  const canGenerate = useMemo(() => topic.trim().length > 2 && !isRunning, [topic, isRunning]);

  const latestSet = lastResult?.studySet;

  const handleGenerate = async () => {
    clearError();

    if (!userId) {
      return;
    }

    if (isLimitReached('ai_generations')) {
      setShowLimitModal(true);
      return;
    }

    await runGeneration(
      {
        topic: topic.trim(),
        targetLanguage,
        nativeLanguage,
        cefrLevel,
        difficulty: cefrLevel,
        genre,
        readingTheme,
        readingMode,
        learningObjective: learningObjective.trim() || undefined,
      },
      userId,
    );
  };

  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={
              <button
                onClick={() => navigate('/import')}
                className="inline-flex items-center justify-center rounded-lg border border-border-default bg-bg-surface p-2 text-text-muted transition-colors hover:text-text-primary"
                aria-label="Back to AI Studio"
              >
                <ArrowLeft size={18} />
              </button>
            }
            title="Superset Studio"
            meta="Generate a connected study set where modules reinforce each other."
            actions={<UsageBadge feature="ai_generations" label="AI Credits" compact />}
          />
          <PageHeader
            leading={
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate('/import')}
                  className="inline-flex items-center justify-center rounded-lg border border-border-default bg-bg-surface p-2 text-text-muted transition-colors hover:text-text-primary"
                  aria-label="Back to AI Studio"
                >
                  <ArrowLeft size={18} />
                </button>
                <Logo showText={false} iconClassName="w-7 h-7" className="gap-0!" />
              </div>
            }
            title="Superset Studio"
            meta="Generate a connected study set where vocab, grammar, reading, and blueprints build on each other."
            actions={<UsageBadge feature="ai_generations" label="AI Credits" />}
          />
        </>
      }
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-4 lg:px-6 lg:py-6 pb-32">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <section className={`${cardClassName} p-5 lg:p-6`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                  <Layers size={12} />
                  Connected Pipeline
                </div>
                <h2 className="mt-3 text-xl font-bold text-text-primary">
                  Build one study set, not four islands
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
                  Superset generation starts with vocabulary, then builds grammar patterns, reading
                  context, and blueprint scenarios around that shared foundation. The goal is better
                  continuity without forcing awkward reuse.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                <div className="flex items-center gap-2 text-primary">
                  <Sparkles size={16} />
                  <span className="text-sm font-bold text-text-primary">Quality first</span>
                </div>
                <p className="mt-2 text-sm text-text-muted">
                  Shared words and formulas are treated as anchors, not prison bars. The model can
                  invent when it improves realism and teaching quality.
                </p>
              </div>
              <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                <div className="flex items-center gap-2 text-info">
                  <BookOpen size={16} />
                  <span className="text-sm font-bold text-text-primary">Shared world</span>
                </div>
                <p className="mt-2 text-sm text-text-muted">
                  Reading and blueprint layers stay in the same scenario family, so the learner
                  feels continuity instead of disconnected module output.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelClassName}>Topic</label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Ordering food at a restaurant"
                  className={fieldClassName}
                  disabled={isRunning}
                />
              </div>

              <div>
                <label className={labelClassName}>CEFR Level</label>
                <select
                  value={cefrLevel}
                  onChange={(e) => setCefrLevel(e.target.value as CEFRLevel)}
                  className={fieldClassName}
                  disabled={isRunning}
                >
                  {CEFR_OPTIONS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClassName}>Native Language</label>
                <select
                  value={nativeLanguage}
                  onChange={(e) => setNativeLanguage(e.target.value)}
                  className={fieldClassName}
                  disabled={isRunning}
                >
                  {SUPPORTED_NATIVE_LANGUAGES.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClassName}>Target Language</label>
                <select
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className={fieldClassName}
                  disabled={isRunning}
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.flag ? `${lang.flag} ${lang.label}` : lang.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClassName}>Reading Mode</label>
                <select
                  value={readingMode}
                  onChange={(e) => setReadingMode(e.target.value as (typeof READING_MODES)[number])}
                  className={fieldClassName}
                  disabled={isRunning}
                >
                  {READING_MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClassName}>Genre</label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className={fieldClassName}
                  disabled={isRunning}
                >
                  {READING_GENRES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className={labelClassName}>Reading Theme</label>
                <select
                  value={readingTheme}
                  onChange={(e) => setReadingTheme(e.target.value)}
                  className={fieldClassName}
                  disabled={isRunning}
                >
                  {READING_THEMES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className={labelClassName}>Learning Objective (optional)</label>
                <textarea
                  value={learningObjective}
                  onChange={(e) => setLearningObjective(e.target.value)}
                  placeholder="e.g. Practice polite requests, menu navigation, and recommendation language."
                  className={`${fieldClassName} min-h-24 resize-none`}
                  disabled={isRunning}
                />
              </div>
            </div>

            {error && (
              <div className="mt-5 rounded-xl border border-error/20 bg-error/10 p-4 text-sm text-error">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold">Superset generation failed</p>
                    <p className="mt-1 text-error/90">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {!userId && (
              <div className="mt-5 rounded-xl border border-warning/20 bg-warning/10 p-4 text-sm text-warning">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold">Sign in required</p>
                    <p className="mt-1 text-warning/90">
                      You need to be signed in before you can generate and save a superset study
                      set.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <AppButton
                onClick={handleGenerate}
                disabled={!canGenerate || !userId}
                variant="unstyled"
                className={[
                  'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-bold text-white transition-all',
                  canGenerate && userId
                    ? 'bg-linear-to-r from-primary to-emerald-500 hover:opacity-95 shadow-lg shadow-primary/20'
                    : 'bg-bg-elevated text-text-muted cursor-not-allowed',
                ].join(' ')}
              >
                {isRunning ? <Loader2 size={18} className="animate-spin" /> : <Wand2 size={18} />}
                {isRunning ? 'Building Superset...' : 'Generate Superset'}
              </AppButton>

              <AppButton
                onClick={() => {
                  reset();
                }}
                disabled={isRunning}
                className="rounded-xl px-5 py-3"
                variant="secondary"
              >
                Reset Pipeline
              </AppButton>

              <AppButton
                onClick={() => navigate('/import')}
                disabled={isRunning}
                className="rounded-xl px-5 py-3"
                variant="ghost"
              >
                Back to AI Studio
              </AppButton>
            </div>
          </section>

          <div className="flex flex-col gap-6">
            <PipelineProgress
              currentStep={currentStep}
              progressPercent={progressPercent}
              events={events}
              isRunning={isRunning}
            />

            <section className={`${cardClassName} p-5 lg:p-6`}>
              <div className="flex items-center gap-2 text-text-primary">
                <Check size={16} className="text-primary" />
                <h3 className="text-base font-bold">What this creates</h3>
              </div>

              <div className="mt-4 space-y-3 text-sm text-text-muted">
                <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                  <p className="font-bold text-text-primary">1. Vocabulary Seed</p>
                  <p className="mt-1">
                    A reusable lexical base with anchor vocabulary for downstream coherence.
                  </p>
                </div>
                <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                  <p className="font-bold text-text-primary">2. Grammar Spine</p>
                  <p className="mt-1">
                    High-value formulas that can reappear naturally in reading and interaction.
                  </p>
                </div>
                <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                  <p className="font-bold text-text-primary">3. Reading World</p>
                  <p className="mt-1">
                    A contextual narrative or dialogue that demonstrates key patterns without
                    becoming robotic.
                  </p>
                </div>
                <div className="rounded-xl border border-border-default bg-bg-base/40 p-4">
                  <p className="font-bold text-text-primary">4. Applied Blueprints</p>
                  <p className="mt-1">
                    Scenario training grounded in the same world family, not a disconnected
                    roleplay.
                  </p>
                </div>
              </div>
            </section>

            {latestSet && (
              <section className={`${cardClassName} p-5 lg:p-6`}>
                <div className="flex items-center gap-2 text-success">
                  <Check size={16} />
                  <h3 className="text-base font-bold text-text-primary">Latest Superset Saved</h3>
                </div>

                <div className="mt-4 rounded-xl border border-success/20 bg-success/5 p-4">
                  <p className="text-lg font-bold text-text-primary">{latestSet.title}</p>
                  <p className="mt-1 text-sm text-text-muted">
                    {latestSet.targetLanguage} •{' '}
                    {latestSet.cefrLevel || latestSet.difficulty || 'Level set'}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-bg-base/60 p-3">
                      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                        Vocab
                      </div>
                      <div className="mt-1 font-bold text-text-primary">
                        {latestSet.vocabulary?.length || 0}
                      </div>
                    </div>
                    <div className="rounded-lg bg-bg-base/60 p-3">
                      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                        Reading
                      </div>
                      <div className="mt-1 font-bold text-text-primary">
                        {latestSet.readingSections?.length || 0}
                      </div>
                    </div>
                    <div className="rounded-lg bg-bg-base/60 p-3">
                      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                        Grammar
                      </div>
                      <div className="mt-1 font-bold text-text-primary">
                        {latestSet.grammarLessons?.length || 0}
                      </div>
                    </div>
                    <div className="rounded-lg bg-bg-base/60 p-3">
                      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                        Blueprints
                      </div>
                      <div className="mt-1 font-bold text-text-primary">
                        {latestSet.blueprints?.length || 0}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <AppButton
                      onClick={() => navigate('/library')}
                      variant="unstyled"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-bold text-white hover:bg-primary-hover transition-colors"
                    >
                      <BookOpen size={16} />
                      Open Library
                    </AppButton>
                    <AppButton
                      onClick={() => navigate('/study')}
                      className="rounded-xl px-4 py-3"
                      variant="secondary"
                    >
                      Open Study
                    </AppButton>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      <LimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        feature="ai_generations"
      />
    </StandardAppShell>
  );
};

export default SupersetStudio;
