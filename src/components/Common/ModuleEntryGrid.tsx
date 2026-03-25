import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, LayoutGrid, RefreshCw, Filter, Languages } from 'lucide-react';
import { setActiveSetId } from '../../lib/storage';
import { supabase } from '../../lib/auth';
import type { StudySet } from '../../types/schema';
import { StudySetCard } from './StudySetCard';
import { useUIStore } from '../../store/useUIStore';
import { GridViewToggle } from '../Common/GridViewToggle';
import { useStudySetSync } from '../../hooks/useStudySetSync';
import { clsx } from 'clsx';

interface ModuleEntryGridProps {
  contentType: 'vocabulary' | 'reading' | 'grammar' | 'blueprints';
  onSelect?: (set: StudySet) => void;
  title: string;
  subtitle: string;
  autoJump?: boolean;
}

type SortOption = 'date' | 'language' | 'lastUsed' | 'difficulty';

const ModuleEntryGrid: React.FC<ModuleEntryGridProps> = ({
  contentType,
  onSelect,
  title,
  subtitle,
  autoJump = true,
}) => {
  const navigate = useNavigate();
  const { mobileViewMode } = useUIStore();
  const [userId, setUserId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [filterLang, setFilterLang] = useState<string>('all');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id || null);
    });
  }, []);

  const { sets: allSets, isSyncing, triggerSync, syncError } = useStudySetSync(userId || undefined);

  const filteredAndSortedSets = useMemo(() => {
    // 1. Filter by content type
    let processed = allSets.filter((s) => {
      if (contentType === 'vocabulary') return s.vocabulary.length > 0;
      if (contentType === 'reading') return s.readingSections && s.readingSections.length > 0;
      if (contentType === 'grammar') return s.grammarLessons && s.grammarLessons.length > 0;
      if (contentType === 'blueprints') return s.blueprints && s.blueprints.length > 0;
      return false;
    });

    // 2. Filter by language
    if (filterLang !== 'all') {
      processed = processed.filter((s) => s.targetLanguage === filterLang);
    }

    // 3. Sort
    processed.sort((a, b) => {
      switch (sortBy) {
        case 'language':
          return (a.targetLanguage || '').localeCompare(b.targetLanguage || '');
        case 'lastUsed':
          const timeA = a.lastUsed ? new Date(a.lastUsed).getTime() : 0;
          const timeB = b.lastUsed ? new Date(b.lastUsed).getTime() : 0;
          return timeB - timeA;
        case 'difficulty':
          return (a.difficulty || '').localeCompare(b.difficulty || '');
        case 'date':
        default:
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
      }
    });

    return processed;
  }, [allSets, contentType, filterLang, sortBy]);

  // Handle auto-jump if exactly one set exists (only on initial load or if user hasn't switched)
  const [hasJumped, setHasJumped] = useState(false);
  useEffect(() => {
    if (autoJump && !hasJumped && filteredAndSortedSets.length === 1 && onSelect && userId) {
      setHasJumped(true);
      setActiveSetId(filteredAndSortedSets[0].id, userId);
      onSelect(filteredAndSortedSets[0]);
    }
  }, [autoJump, hasJumped, filteredAndSortedSets, onSelect, userId]);

  const handleStudy = (set: StudySet) => {
    if (userId) {
      setActiveSetId(set.id, userId);
      onSelect?.(set);
    }
  };

  const languages = useMemo(() => {
    const langs = new Set(allSets.map((s) => s.targetLanguage).filter(Boolean));
    return Array.from(langs);
  }, [allSets]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-black text-text-primary tracking-tight">
          {title}
        </h1>
        <p className="text-lg text-text-muted font-medium max-w-2xl mx-auto">{subtitle}</p>
      </header>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-bg-elevated/50 p-4 rounded-2xl border border-border-default/50 backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <GridViewToggle />
          <div className="flex items-center gap-2 px-3 py-1.5 bg-bg-surface rounded-lg border border-border-default">
            <Filter size={14} className="text-text-muted" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-xs font-bold text-text-secondary outline-none cursor-pointer"
            >
              <option value="date">Recently Added</option>
              <option value="lastUsed">Last Used</option>
              <option value="language">Language</option>
              <option value="difficulty">Difficulty</option>
            </select>
          </div>

          {languages.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-bg-surface rounded-lg border border-border-default">
              <Languages size={14} className="text-text-muted" />
              <select
                value={filterLang}
                onChange={(e) => setFilterLang(e.target.value)}
                className="bg-transparent text-xs font-bold text-text-secondary outline-none cursor-pointer"
              >
                <option value="all">All Languages</option>
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <button
            onClick={triggerSync}
            disabled={isSyncing}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all border text-xs',
              isSyncing
                ? 'bg-bg-elevated text-text-muted border-transparent'
                : 'bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 shadow-sm',
            )}
            title={syncError || 'Sync with Cloud'}
          >
            <RefreshCw size={14} className={clsx(isSyncing && 'animate-spin')} />
            {isSyncing ? 'Syncing...' : 'Sync Cloud'}
          </button>
        </div>
      </div>

      <div
        className={clsx(
          'grid gap-6',
          mobileViewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2',
          'lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
        )}
      >
        {/* Generate New Card */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/import?mode=ai')}
          className="relative h-[250px] w-full rounded-[32px] border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 transition-all group flex flex-col items-center justify-center text-center p-6 shadow-sm active:scale-[0.98]"
        >
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
            <Sparkles className="text-primary" size={32} />
          </div>
          <h3 className="text-xl font-bold text-text-primary mb-2">Generate New</h3>
          <p className="text-sm text-text-muted">Let AI build a fresh study protocol for you.</p>
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
        </motion.button>

        {/* Existing Sets */}
        <AnimatePresence mode="popLayout">
          {filteredAndSortedSets.map((set) => (
            <StudySetCard
              key={set.id}
              set={set}
              onActivate={() => handleStudy(set)}
              onStudy={handleStudy}
              showSelection={false}
              showActions={false}
            />
          ))}
        </AnimatePresence>
      </div>

      {filteredAndSortedSets.length === 0 && !isSyncing && (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-16 h-16 bg-bg-elevated rounded-full flex items-center justify-center text-text-muted">
            <LayoutGrid size={32} />
          </div>
          <div className="space-y-1">
            <h4 className="text-lg font-bold text-text-primary">No Sets Found</h4>
            <p className="text-text-muted text-sm">
              Try changing your filters or create a new set.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModuleEntryGrid;
