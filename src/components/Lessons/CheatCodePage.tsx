import React, { useEffect, useState } from 'react';
import CheatCodeView from './CheatCodeView';
import { useNavigate } from 'react-router-dom';
import { getDifficultyText } from '../../utils/difficulty';
import { getActiveSet, getAllSets, setActiveSetId } from '../../lib/storage';
import type { CheatCodeLesson } from '../../types/schema';
import { Brain, Layers, ChevronLeft } from 'lucide-react';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { Logo } from '../Common/Logo';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import StandardAppShell from '../Layout/StandardAppShell';
import ModuleEntryGrid from '../Common/ModuleEntryGrid';
import { ModuleCard } from '../Common/ModuleCard';
import { useUIStore } from '../../store/useUIStore';
import { clsx } from 'clsx';
import HelpButton from '../Common/HelpButton';

import { supabase } from '../../lib/supabaseClient';

interface LessonGroup {
  sourceTitle: string;
  lessons: CheatCodeLesson[];
}

const CheatCodePage: React.FC = () => {
  const [groups, setGroups] = useState<LessonGroup[]>([]);
  const [activeLesson, setActiveLesson] = useState<CheatCodeLesson | null>(null);
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const { mobileViewMode } = useUIStore();
  const [activeSet, setActiveSet] = useState<any>(null);
  const [showGrid, setShowGrid] = useState<boolean | null>(null);

  const navigate = useNavigate();

  const handleBack = () => {
    if (activeSet?.isSuperset) {
      navigate(`/superset/${activeSet.id}`);
    } else {
      if (userId) setActiveSetId(null, userId);
      setActiveLesson(null);
      setShowGrid(true);
    }
  };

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

    // Auto-open if not a collection
    if (!activeSet.childSetIds || activeSet.childSetIds.length === 0) {
      if (loadedGroups.length > 0 && loadedGroups[0].lessons.length > 0) {
        setActiveLesson(loadedGroups[0].lessons[0]);
      }
    }
  };

  useEffect(() => {
    let mounted = true;

    const handleStorageUpdate = (uidToUse?: string) => {
      const currentUid = uidToUse || userId;
      if (!currentUid) return;
      const active = getActiveSet(currentUid);
      setActiveSet(active);
      if (active) {
        loadLessons(active, currentUid);

        if (activeLesson) {
          const allSets = getAllSets(currentUid);
          let foundLesson: CheatCodeLesson | null = null;
          allSets.forEach((s) => {
            const l = s.grammarLessons?.find((gl) => gl.topic_id === activeLesson.topic_id);
            if (l) foundLesson = l;
          });
          if (foundLesson && mounted) setActiveLesson(foundLesson);
        }
      } else {
        if (mounted) setShowGrid(true);
      }
    };

    if (!userId) {
      supabase.auth.getUser().then(({ data }) => {
        const uid = data.user?.id;
        if (!mounted) return;
        if (!uid) {
          setShowGrid(true);
          return;
        }
        setUserId(uid);
        handleStorageUpdate(uid);
      });
    }

    const onStorageEvent = () => handleStorageUpdate();
    window.addEventListener('storage-update', onStorageEvent);

    return () => {
      mounted = false;
      window.removeEventListener('storage-update', onStorageEvent);
    };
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

  if (showGrid === null) return null;

  if (showGrid || !activeSet) {
    return (
      <StandardAppShell
        header={
          <>
            <MobileTopBar
              leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
              title="Cheat Code Lounge"
              meta="Master grammar through tactical deconstruction"
            />
            <PageHeader
              leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
              title="Cheat Code Lounge"
              meta="Master grammar through tactical deconstruction"
            />
          </>
        }
      >
        <ModuleEntryGrid
          contentType="grammar"
          title="Cheat Code Lounge"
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
              activeLesson ? (
                <button
                  onClick={() => setActiveLesson(null)}
                  className="p-2 -ml-2 text-text-muted hover:text-text-primary rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleBack}
                    className="flex items-center gap-2 p-2 hover:bg-bg-elevated rounded-lg transition-colors text-text-muted hover:text-text-primary"
                  >
                    <Layers size={18} />
                  </button>
                  <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
                </div>
              )
            }
            title={activeLesson ? (activeLesson as any).title : 'Cheat Codes'}
            meta={activeLesson ? 'Master this grammar concept' : 'Strategic grammar blueprints'}
            actions={<div />}
          />
          <PageHeader
            leading={
              <div className="flex items-center gap-4">
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 px-3 py-1.5 bg-bg-elevated hover:bg-bg-elevated-hover text-text-muted hover:text-text-primary rounded-lg transition-all border border-border-default text-xs font-bold"
                >
                  <Layers size={16} /> All Sets
                </button>
                <Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />
              </div>
            }
            title={activeLesson ? (activeLesson as any).title : 'Cheat Codes'}
            meta={activeLesson ? 'Master this grammar concept' : 'Strategic grammar blueprints'}
            actions={
              <div className="flex items-center gap-3">
                <HelpButton feature="grammar" />
              </div>
            }
          />
        </>
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-16 pb-20">
        {activeLesson ? (
          <CheatCodeView lesson={activeLesson} onClose={() => setActiveLesson(null)} />
        ) : (
          groups.map((group: LessonGroup, groupIdx: number) => (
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

              <div
                className={clsx(
                  'grid gap-6 mb-20',
                  mobileViewMode === 'grid'
                    ? 'grid-cols-2 sm:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2',
                  'lg:grid-cols-3 xl:grid-cols-4',
                )}
              >
                {group.lessons.map((lesson: CheatCodeLesson, idx: number) => (
                  <ModuleCard
                    key={idx}
                    title={lesson.title}
                    themeColor="pink"
                    typeBadge="Grammar Hack"
                    icon={<Brain size={16} />}
                    topRightMetrics={
                      <span className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black text-text-muted uppercase tracking-wider">
                          {getDifficultyText(lesson.difficulty)}
                        </span>
                      </span>
                    }
                    onClick={() => setActiveLesson(lesson)}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </StandardAppShell>
  );
};

export default CheatCodePage;
