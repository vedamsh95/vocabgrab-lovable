import React, { useEffect, useState } from 'react';
import CheatCodeView from './CheatCodeView';
import { getActiveSet, getAllSets } from '../../lib/storage';
import type { CheatCodeLesson } from '../../types/schema';
import { Play, Brain, Layers, Sparkles, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { clsx } from 'clsx';
import { Logo } from '../Common/Logo';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import StandardAppShell from '../Layout/StandardAppShell';
import ModuleEntryGrid from '../Common/ModuleEntryGrid';

import { supabase } from '../../lib/auth';

interface LessonGroup {
  sourceTitle: string;
  lessons: CheatCodeLesson[];
}

const CheatCodePage: React.FC = () => {
  const [groups, setGroups] = useState<LessonGroup[]>([]);
  const [activeLesson, setActiveLesson] = useState<CheatCodeLesson | null>(null);
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [activeSet, setActiveSet] = useState<any>(null);
  const [showGrid, setShowGrid] = useState(false);

  const loadLessons = (activeSet: any, uid: string) => {
    const allSets = getAllSets(uid);
    const loadedGroups: LessonGroup[] = [];

    if (activeSet.childSetIds && activeSet.childSetIds.length > 0) {
      activeSet.childSetIds.forEach((childId: string) => {
        const child = allSets.find((s) => s.id === childId);
        if (child && child.grammarLessons && child.grammarLessons.length > 0) {
          loadedGroups.push({
            sourceTitle: child.title,
            lessons: child.grammarLessons,
          });
        }
      });
    } else {
      if (activeSet.grammarLessons && activeSet.grammarLessons.length > 0) {
        loadedGroups.push({
          sourceTitle: activeSet.title,
          lessons: activeSet.grammarLessons,
        });
      }
    }
    setGroups(loadedGroups);
    setShowGrid(false);
  };

  useEffect(() => {
    const handleStorageUpdate = () => {
      if (!userId) return;
      const activeSet = getActiveSet(userId);
      setActiveSet(activeSet);
      if (activeSet) {
        loadLessons(activeSet, userId);
        
        // If there's an active lesson, refresh it too
        if (activeLesson) {
          const allSets = getAllSets(userId);
          let foundLesson: CheatCodeLesson | null = null;
          allSets.forEach(s => {
            const l = s.grammarLessons?.find(gl => gl.topic_id === activeLesson.topic_id);
            if (l) foundLesson = l;
          });
          if (foundLesson) setActiveLesson(foundLesson);
        }
      }
    };

    supabase.auth.getUser().then(({ data }) => {
      const uid = data.user?.id;
      if (!uid) return;
      setUserId(uid);

      const activeSet = getActiveSet(uid);
      setActiveSet(activeSet);
      if (activeSet && activeSet.grammarLessons && activeSet.grammarLessons.length > 0) {
        loadLessons(activeSet, uid);
      } else {
        setShowGrid(true);
      }
    });

    window.addEventListener('storage-update', handleStorageUpdate);
    return () => window.removeEventListener('storage-update', handleStorageUpdate);
  }, [userId, activeLesson?.topic_id]);

  if (activeLesson) {
    return (
      <ErrorBoundary label="Cheat Code Viewer" showRetry onRetry={() => setActiveLesson(null)}>
        <CheatCodeView
          lesson={activeLesson}
          onClose={() => setActiveLesson(null)}
          userId={userId}
        />
      </ErrorBoundary>
    );
  }

  if (showGrid || !activeSet) {
    return (
      <StandardAppShell
        header={
          <>
            <MobileTopBar
              leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
              title="Cheat Codes"
              meta="Select a study protocol"
            />
            <PageHeader
              leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
              title="Cheat Codes"
              meta="Select a study protocol"
            />
          </>
        }
      >
        <ModuleEntryGrid
          contentType="grammar"
          title="Cheat Code Anthology"
          subtitle="Master the hidden rules of your target language through tactical deconstruction."
          onSelect={(set) => {
            if (userId) loadLessons(set, userId);
          }}
        />
      </StandardAppShell>
    );
  }

  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowGrid(true)}
                  className="flex items-center gap-2 p-2 hover:bg-bg-elevated rounded-lg transition-colors text-text-muted hover:text-text-primary"
                >
                  <Layers size={18} />
                </button>
                <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
              </div>
            }
            title="Cheat Code Anthology"
            meta="Master the hidden rules"
          />
          <PageHeader
            leading={
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowGrid(true)}
                  className="flex items-center gap-2 px-3 py-1.5 bg-bg-elevated hover:bg-bg-elevated-hover text-text-muted hover:text-text-primary rounded-lg transition-all border border-border-default text-xs font-bold"
                >
                  <Layers size={16} /> All Sets
                </button>
                <Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />
              </div>
            }
            title="Cheat Code Anthology"
            meta="Master the hidden rules"
          />
        </>
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-16 pb-20">
        {activeLesson ? (
          <CheatCodeView lesson={activeLesson} onClose={() => setActiveLesson(null)} />
        ) : (
          groups.map((group, groupIdx) => (
            <section
              key={groupIdx}
              className="animate-in fade-in slide-in-from-bottom-4 duration-700"
              style={{ animationDelay: `${groupIdx * 100} ms` }}
            >
              <div className="flex items-center gap-3 mb-6 border-b border-border-subtle pb-4">
                <Layers className="text-primary" size={20} />
                <h2 className="text-xl font-bold text-text-primary uppercase tracking-wider">
                  {group.sourceTitle}
                </h2>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-bg-elevated text-text-muted">
                  {group.lessons.length} Modules
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {group.lessons.map((lesson, idx) => {
                  // SRS Logic
                  const lastReviewed = lesson.progress?.last_reviewed
                    ? new Date(lesson.progress.last_reviewed)
                    : null;
                  const now = new Date();
                  const hoursSince = lastReviewed
                    ? (now.getTime() - lastReviewed.getTime()) / (1000 * 60 * 60)
                    : null;

                  // Status Determination
                  // NEW: Never reviewed
                  // RUSTY: Reviewed > 72 hours ago
                  // POLISHED: Reviewed < 72 hours ago

                  let status: 'new' | 'polished' | 'rusty' = 'new';
                  if (lastReviewed) {
                    status = hoursSince && hoursSince > 72 ? 'rusty' : 'polished';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveLesson(lesson)}
                      className={clsx(
                        'text-left group relative border rounded-2xl p-6 transition-all hover:-translate-y-1 hover:shadow-2xl overflow-hidden flex flex-col h-full',
                        status === 'polished'
                          ? 'bg-gradient-to-br from-emerald-900/10 to-transparent border-primary/30 hover:border-primary/50 hover:shadow-primary/10'
                          : status === 'rusty'
                            ? 'bg-gradient-to-br from-orange-900/10 to-transparent border-warning/30 hover:border-warning/50 hover:shadow-warning/10'
                            : 'bg-gradient-to-br from-white/5 to-white/[0.02] border-border-subtle hover:border-border-default',
                      )}
                    >
                      {/* Rust Overlay Texture (Optional CSS trick or generic overlay) */}
                      {status === 'rusty' && (
                        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/rust.png')] mix-blend-overlay"></div>
                      )}

                      <div className="mb-4 flex justify-between items-start relative z-10">
                        <div
                          className={clsx(
                            'w-10 h-10 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110',
                            status === 'polished'
                              ? 'bg-primary/10 text-primary'
                              : status === 'rusty'
                                ? 'bg-warning/10 text-warning'
                                : 'bg-white/5 text-slate-400',
                          )}
                        >
                          <Brain size={20} />
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] font-bold text-slate-500 bg-black/20 px-2 py-1 rounded border border-white/5">
                            {lesson.difficulty}
                          </span>

                          {/* Status Badge */}
                          {status === 'rusty' && (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-warning bg-warning/10 px-2 py-0.5 rounded border border-warning/20 animate-pulse">
                              <AlertTriangle size={10} /> RUSTY
                            </span>
                          )}
                          {status === 'polished' && (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                              <CheckCircle size={10} /> FRESH
                            </span>
                          )}
                          {status === 'new' && (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-info bg-info/10 px-2 py-0.5 rounded border border-info/20">
                              <Sparkles size={10} /> NEW
                            </span>
                          )}
                        </div>
                      </div>

                      <h3
                        className={clsx(
                          'text-lg font-bold mb-2 line-clamp-2 transition-colors relative z-10',
                          status === 'rusty'
                            ? 'text-warning bg-clip-text'
                            : status === 'polished'
                              ? 'text-text-primary group-hover:text-primary'
                              : 'text-text-primary',
                        )}
                      >
                        {lesson.title}
                      </h3>

                      {/* Time Text */}
                      {lastReviewed && (
                        <div className="text-[10px] text-text-muted font-mono mb-4 flex items-center gap-1">
                          <Clock size={10} />
                          {hoursSince && hoursSince < 1
                            ? 'Just now'
                            : hoursSince && hoursSince < 24
                              ? `${Math.floor(hoursSince)}h ago`
                              : `${Math.floor((hoursSince || 0) / 24)}d ago`}
                        </div>
                      )}

                      <div
                        className={clsx(
                          'mt-auto pt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-colors relative z-10',
                          status === 'rusty'
                            ? 'text-warning/70'
                            : status === 'polished'
                              ? 'text-primary/70'
                              : 'text-text-muted',
                        )}
                      >
                        <Play size={12} fill="currentColor" />
                        {status === 'rusty' ? 'Polishing Drill' : 'Start Protocol'}
                      </div>

                      {/* Hover Glow */}
                      <div
                        className={clsx(
                          'absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none',
                          status === 'rusty'
                            ? 'from-orange-500/0 via-orange-500/5 to-orange-500/0'
                            : 'from-emerald-500/0 via-emerald-500/5 to-emerald-500/0',
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </StandardAppShell>
  );
};

export default CheatCodePage;
