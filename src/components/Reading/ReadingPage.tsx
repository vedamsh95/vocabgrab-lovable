import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getActiveSet } from '../../lib/storage';
import ReadingLounge from './ReadingLounge';
import { BookOpen, MessageCircle, Newspaper, LayoutGrid, Sparkles, Clock } from 'lucide-react';
import { Logo } from '../Common/Logo';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { clsx } from 'clsx';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import { HeaderBackButton } from '../Layout/HeaderBackButton';
import StandardAppShell from '../Layout/StandardAppShell';

import { supabase } from '../../lib/auth';

// CEFR Level colors
const CEFR_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  A1: { bg: 'bg-green-500/10', text: 'text-green-500', border: 'border-green-500/20' },
  A2: { bg: 'bg-green-400/10', text: 'text-green-400', border: 'border-green-400/20' },
  B1: { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20' },
  B2: { bg: 'bg-indigo-500/10', text: 'text-indigo-500', border: 'border-indigo-500/20' },
  C1: { bg: 'bg-purple-500/10', text: 'text-purple-500', border: 'border-purple-500/20' },
  C2: { bg: 'bg-rose-500/10', text: 'text-rose-500', border: 'border-rose-500/20' },
};

const ReadingPage: React.FC = () => {
  const READER_OVERLAY_SAFE_TOP_CLASS = 'pt-[max(20px,env(safe-area-inset-top))]';
  const [activeSet, setActiveSet] = useState<any>(null);

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const uid = data.user?.id;
      if (uid) {
        setActiveSet(getActiveSet(uid));
      }
    });
  }, []);

  const readingSections = (activeSet?.readingSections || []).filter((s: any) => s && s.content);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // If only one section exists, default to it (optional UX choice, but grid is safer for transparency)
  // For now, let's always show grid if > 1, or auto-select if 1?
  // Consistency with other "Anthology" views suggests a grid is always accessible,
  // but if I have 1 story, simple is better.
  // Let's stick to: If selectedId is null, show Grid.

  // Auto-select if only 1 and not explicitly navigating back?
  // To enable "Back to Menu", we need state.

  const selectedSection = readingSections.find((s: any) => s.id === selectedId);

  if (readingSections.length === 0) {
    return (
      <StandardAppShell
        header={
          <>
            <MobileTopBar
              leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
              title="Reading Anthology"
              meta="Immerse yourself in native content"
              actions={
                <Link to="/import?mode=ai" className="text-primary hover:underline text-sm">
                  Generate
                </Link>
              }
            />
            <PageHeader
              leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
              title="Reading Anthology"
              meta="Immerse yourself in native content"
              actions={
                <Link to="/import?mode=ai" className="text-primary hover:underline">
                  Generate New
                </Link>
              }
            />
          </>
        }
      >
        <div className="min-h-full flex flex-col items-center justify-center text-center p-6 bg-transparent">
          <div className="max-w-2xl animate-in fade-in zoom-in duration-700">
            <div className="w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-accent/20 shadow-2xl shadow-accent/20">
              <BookOpen size={48} className="text-accent" />
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-text-primary mb-6">
              Reading Anthology
            </h1>
            <p className="text-xl text-text-muted mb-10 leading-relaxed">
              Immerse yourself in <span className="text-accent font-bold">native content</span>.
              Click words for instant definitions, hear AI narration, and master prosody through
              storytelling.
            </p>
            <div className="flex justify-center gap-4">
              <Link
                to="/import?mode=ai"
                className="px-8 py-4 bg-accent hover:bg-accent-hover text-white rounded-xl font-bold text-lg shadow-lg shadow-accent/20 transition-all hover:scale-105 flex items-center gap-2"
              >
                <Sparkles size={20} /> Generate Story
              </Link>
            </div>
          </div>
        </div>
      </StandardAppShell>
    );
  }

  // ANTHOLOGY VIEW (Grid/Feed)
  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={
              <>
                <HeaderBackButton to="/dashboard" />
                <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
              </>
            }
            title="Reading Anthology"
            meta={activeSet?.title || 'Library'}
            actions={
              <Link to="/import?mode=ai" className="text-primary hover:underline text-sm">
                Generate
              </Link>
            }
          />
          <PageHeader
            leading={
              <>
                <HeaderBackButton to="/dashboard" />
                <Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />
              </>
            }
            title="Reading Anthology"
            meta={activeSet?.title || 'Library'}
            actions={
              <Link to="/import?mode=ai" className="text-primary hover:underline font-bold text-sm">
                Generate
              </Link>
            }
          />
        </>
      }
      contentClassName="pb-32 xl:pb-0"
    >
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Mobile: Standard List Feed, Desktop: Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {readingSections.map((section: any) => (
            <button
              key={section.id}
              onClick={() => setSelectedId(section.id)}
              className="group relative flex flex-col text-left h-auto md:h-64 rounded-2xl md:rounded-3xl overflow-hidden border border-border-default bg-bg-elevated hover:bg-bg-elevated-hover transition-all active:scale-[0.98] md:hover:scale-[1.02] shadow-sm"
            >
              {/* Decorative Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="p-5 md:p-8 flex flex-col h-full relative z-10 gap-3 md:gap-0">
                {/* Top Row: Icon + Badges */}
                <div className="flex items-start justify-between mb-2 md:mb-4">
                  {/* Genre/Mode Icon */}
                  <div
                    className={clsx(
                      'p-2 md:p-3 rounded-xl md:rounded-2xl',
                      section.mode === 'Conversation'
                        ? 'bg-info/10 text-info'
                        : section.mode === 'News'
                          ? 'bg-accent/10 text-accent'
                          : 'bg-primary/10 text-primary',
                    )}
                  >
                    {section.mode === 'Conversation' && (
                      <MessageCircle className="w-5 h-5 md:w-6 md:h-6" />
                    )}
                    {section.mode === 'News' && <Newspaper className="w-5 h-5 md:w-6 md:h-6" />}
                    {section.mode === 'Story' && <BookOpen className="w-5 h-5 md:w-6 md:h-6" />}
                  </div>

                  {/* Right side: CEFR Badge + Language */}
                  <div className="flex flex-col items-end gap-1">
                    {/* CEFR Level Badge */}
                    {section.metadata?.cefrLevel && (
                      <span
                        className={clsx(
                          'px-2 py-0.5 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider border',
                          CEFR_COLORS[section.metadata.cefrLevel]?.bg || 'bg-gray-500/10',
                          CEFR_COLORS[section.metadata.cefrLevel]?.text || 'text-gray-500',
                          CEFR_COLORS[section.metadata.cefrLevel]?.border || 'border-gray-500/20',
                        )}
                      >
                        {section.metadata.cefrLevel}
                      </span>
                    )}
                    <div className="px-2.5 py-1 rounded-full bg-bg-surface/50 border border-border-default text-[10px] md:text-xs font-bold text-text-muted uppercase tracking-wider">
                      {section.targetLanguage}
                    </div>
                  </div>
                </div>

                <h3 className="text-lg md:text-xl font-bold text-text-primary line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                  {section.title}
                </h3>

                {/* Theme Tags */}
                {(section.metadata?.theme || section.metadata?.subThemes) && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {section.metadata?.theme && (
                      <span className="px-2 py-0.5 rounded-md bg-bg-surface text-[10px] text-text-muted font-medium">
                        {section.metadata.theme}
                      </span>
                    )}
                    {section.metadata?.subThemes
                      ?.slice(0, 2)
                      .map((theme: string | number | boolean) => (
                        <span
                          key={String(theme)}
                          className="px-2 py-0.5 rounded-md bg-bg-surface/50 text-[10px] text-text-muted/70 font-medium"
                        >
                          {String(theme)}
                        </span>
                      ))}
                  </div>
                )}

                {/* Footer: Word count, Time, Difficulty */}
                <div className="mt-auto pt-4 md:pt-0 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-text-muted font-medium">
                    <span className="flex items-center gap-1">
                      <LayoutGrid size={12} />
                      {(section.content || []).length} Segments
                    </span>
                    {section.metadata?.wordCount && (
                      <span className="flex items-center gap-1">
                        <BookOpen size={12} />
                        {section.metadata.wordCount} words
                      </span>
                    )}
                    {section.metadata?.estimatedMinutes && (
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {section.metadata.estimatedMinutes} min
                      </span>
                    )}
                  </div>

                  {/* Difficulty Indicator */}
                  {section.metadata?.difficulty?.vocabularyComplexity && (
                    <div className="flex items-center gap-1">
                      {['basic', 'intermediate', 'advanced'].map((level, i) => {
                        const currentLevel = section.metadata?.difficulty?.vocabularyComplexity;
                        const isActive =
                          (currentLevel === 'basic' && i === 0) ||
                          (currentLevel === 'intermediate' && i <= 1) ||
                          (currentLevel === 'advanced' && i <= 2);
                        return (
                          <span
                            key={level}
                            className={clsx(
                              'w-1.5 h-1.5 rounded-full',
                              isActive ? 'bg-primary' : 'bg-border-default',
                            )}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Series Info */}
                {section.metadata?.seriesName && (
                  <div className="text-[10px] text-text-muted/60 mt-1 font-medium">
                    Part of: {section.metadata.seriesName}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* FULL SCREEN READER OVERLAY */}
      {selectedSection && (
        // Z-Index 49 to sit just below dock (50) if we want dock visible, or 60 to cover.
        // User mentioned content hiding BEHIND nav, so nav is likely intended to be visible.
        // We add overflow-y-auto to enable scrolling of this fixed layer.
        <div
          className={clsx(
            'fixed inset-0 z-50 bg-bg-base flex flex-col animate-in slide-in-from-right duration-300 overflow-y-auto overscroll-y-contain scrollbar-hide',
            READER_OVERLAY_SAFE_TOP_CLASS,
          )}
        >
          <ErrorBoundary label="Reading Content" showRetry onRetry={() => setSelectedId(null)}>
            <ReadingLounge content={selectedSection} onBack={() => setSelectedId(null)} />
          </ErrorBoundary>
        </div>
      )}
    </StandardAppShell>
  );
};

export default ReadingPage;
