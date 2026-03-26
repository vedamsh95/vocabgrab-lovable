import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  RefreshCw,
  Filter,
  Languages,
  Layers,
  List,
  X,
  Plus,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { setActiveSetId, deleteStudySet, addStudySet, updateStudySet } from '../../lib/storage';
import { supabase } from '../../lib/auth';
import type { StudySet } from '../../types/schema';
import { StudySetCard } from './StudySetCard';
import { useUIStore } from '../../store/useUIStore';
import { GridViewToggle } from '../Common/GridViewToggle';
import { useStudySetSync } from '../../hooks/useStudySetSync';
import { clsx } from 'clsx';
import { InfographicModal } from '../Infographics/InfographicModal';

interface ModuleEntryGridProps {
  contentType: 'vocabulary' | 'reading' | 'grammar' | 'blueprints';
  onSelect?: (set: StudySet) => void;
  title: string;
  subtitle: string;
}

type SortOption = 'date' | 'language' | 'lastUsed' | 'difficulty';

const ModuleEntryGrid: React.FC<ModuleEntryGridProps> = ({
  contentType,
  onSelect,
  title,
  subtitle,
}) => {
  const navigate = useNavigate();
  const { mobileViewMode } = useUIStore();
  const [userId, setUserId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [filterLang, setFilterLang] = useState<string>('all');
  const [selectedSets, setSelectedSets] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'sets' | 'collections'>('sets');

  // Modals state
  const [showNameModal, setShowNameModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportingSet, setExportingSet] = useState<StudySet | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id || null);
    });
  }, []);

  const {
    sets: allSets,
    isSyncing,
    triggerSync,
    syncError,
    toggleSync,
  } = useStudySetSync(userId || undefined);

  const filteredAndSortedSets = useMemo(() => {
    // 1. Filter by content type
    let processed = allSets.filter((s) => {
      if (contentType === 'vocabulary')
        return (
          s.vocabulary.length > 0 ||
          (s.childSetIds && s.childSetIds.length > 0 && s.vocabulary.length === 0)
        );
      if (contentType === 'reading')
        return (
          (s.readingSections && s.readingSections.length > 0) ||
          (s.childSetIds && s.childSetIds.length > 0)
        );
      if (contentType === 'grammar')
        return (
          (s.grammarLessons && s.grammarLessons.length > 0) ||
          (s.childSetIds && s.childSetIds.length > 0)
        );
      if (contentType === 'blueprints')
        return (
          (s.blueprints && s.blueprints.length > 0) || (s.childSetIds && s.childSetIds.length > 0)
        );
      return false;
    });

    // 2. Tab Filter: Atomic sets vs Collections
    if (activeTab === 'collections') {
      processed = processed.filter((s) => s.childSetIds && s.childSetIds.length > 0);
    } else {
      processed = processed.filter((s) => !s.childSetIds || s.childSetIds.length === 0);
    }

    // 3. Filter by language
    if (filterLang !== 'all') {
      processed = processed.filter((s) => s.targetLanguage === filterLang);
    }

    // 3b. Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      processed = processed.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.vocabulary?.some((v) => v.word.toLowerCase().includes(q)),
      );
    }

    // 4. Sort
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
  }, [allSets, contentType, filterLang, sortBy, activeTab]);

  const handleStudy = (set: StudySet) => {
    if (userId) {
      setActiveSetId(set.id, userId);
      onSelect?.(set);
      if ((set as any).childSetIds?.length > 0) {
        navigate(`/superset/${set.id}`);
      }
    }
  };

  const handleSelection = (id: string) => {
    const next = new Set(selectedSets);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedSets(next);
  };

  const handleDelete = (id: string) => {
    if (!userId) return;
    if (window.confirm('Delete this study set?')) {
      deleteStudySet(id, userId);
      if (selectedSets.has(id)) {
        const next = new Set(selectedSets);
        next.delete(id);
        setSelectedSets(next);
      }
    }
  };

  const handleRename = (set: StudySet) => {
    const newTitle = window.prompt('Enter new title:', set.title);
    if (newTitle && newTitle.trim() && userId) {
      updateStudySet({ ...set, title: newTitle.trim() }, userId);
    }
  };

  const handleCreateCollection = () => {
    if (!newGroupName.trim() || !userId) return;
    const firstSet = allSets.find((s) => selectedSets.has(s.id));
    const newCollection: StudySet = {
      id: crypto.randomUUID(),
      title: newGroupName,
      targetLanguage: firstSet?.targetLanguage || 'English',
      vocabulary: [],
      flashcards: [],
      childSetIds: Array.from(selectedSets),
      createdAt: new Date().toISOString(),
      blueprints: [],
      grammarLessons: [],
    };
    addStudySet(newCollection, userId);
    setSelectedSets(new Set());
    setNewGroupName('');
    setShowNameModal(false);
    setActiveTab('collections');
  };

  const languages = useMemo(() => {
    const langs = new Set(allSets.map((s) => s.targetLanguage).filter(Boolean));
    return Array.from(langs);
  }, [allSets]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-32">
      <header className="hidden md:block text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-black text-text-primary tracking-tight">
          {title}
        </h1>
        <p className="text-lg text-text-muted font-medium max-w-2xl mx-auto">{subtitle}</p>
      </header>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-border-subtle pb-1 w-full overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('sets')}
          className={clsx(
            'pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap',
            activeTab === 'sets'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-muted hover:text-text-secondary',
          )}
        >
          <Layers size={16} /> Study Sets
        </button>
        <button
          onClick={() => setActiveTab('collections')}
          className={clsx(
            'pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap',
            activeTab === 'collections'
              ? 'border-accent text-accent'
              : 'border-transparent text-text-muted hover:text-text-secondary',
          )}
        >
          <List size={16} /> Collections
        </button>
      </div>

      {/* Sleek Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-bg-surface/80 p-2 sm:p-3 rounded-2xl border border-border-default/50 shadow-sm backdrop-blur-md">
        {/* Left: Search Bar */}
        <div className="relative w-full sm:w-auto sm:flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search lounge..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-bg-elevated border border-border-default rounded-xl text-[13px] outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium placeholder:text-text-muted"
          />
        </div>

        {/* Right: Scrollable Controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar pb-1 sm:pb-0 shrink-0">
          <GridViewToggle />

          <div className="h-6 w-px bg-border-subtle mx-1 hidden sm:block shrink-0" />

          {/* Compact Sort */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated rounded-xl border border-border-default hover:border-border-subtle transition-colors shrink-0">
            <Filter size={14} className="text-text-muted" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-xs font-bold text-text-secondary outline-none cursor-pointer appearance-none pl-1"
            >
              <option value="date">Recently Added</option>
              <option value="lastUsed">Last Used</option>
              <option value="language">Language</option>
              <option value="difficulty">Difficulty</option>
            </select>
          </div>

          {/* Compact Language */}
          {languages.length > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated rounded-xl border border-border-default hover:border-border-subtle transition-colors shrink-0">
              <Languages size={14} className="text-text-muted" />
              <select
                value={filterLang}
                onChange={(e) => setFilterLang(e.target.value)}
                className="bg-transparent text-xs font-bold text-text-secondary outline-none cursor-pointer appearance-none pl-1 max-w-[120px] truncate"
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

          <div className="h-6 w-px bg-border-subtle mx-1 hidden sm:block shrink-0" />

          {/* Compact Sync */}
          <button
            onClick={triggerSync}
            disabled={isSyncing}
            className={clsx(
              'flex items-center justify-center h-[34px] px-3 sm:px-4 rounded-xl transition-all border shrink-0',
              isSyncing
                ? 'bg-bg-elevated text-text-muted border-transparent'
                : 'bg-primary/5 hover:bg-primary/10 text-primary border-primary/20',
            )}
            title={syncError || 'Sync Cloud'}
          >
            <RefreshCw size={14} className={clsx(isSyncing && 'animate-spin', 'sm:mr-2')} />
            <span className="hidden sm:inline text-xs font-bold">
              {isSyncing ? 'Syncing...' : 'Sync'}
            </span>
          </button>
        </div>
      </div>

      <div
        className={clsx(
          'grid gap-6',
          mobileViewMode === 'grid' ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2',
          'lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
        )}
      >
        {/* Existing Sets */}
        {/* Generate New Card (leading element) */}
        {!searchQuery && activeTab === 'sets' && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const type = contentType === 'grammar' ? 'cheat-codes' : contentType;
              navigate(`/import?mode=ai&type=${type}`);
            }}
            className="relative h-[280px] w-full rounded-[32px] border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 transition-all group flex flex-col items-center justify-center text-center p-6 shadow-sm active:scale-[0.98]"
          >
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
              <Plus className="text-primary" size={32} />
            </div>
            <h3 className="text-xl font-bold text-text-primary mb-2">
              New{' '}
              {contentType === 'grammar'
                ? 'Cheat Code'
                : contentType.charAt(0).toUpperCase() + contentType.slice(1)}
            </h3>
            <p className="text-sm text-text-muted px-4 leading-relaxed">
              Let AI create a custom {contentType === 'grammar' ? 'cheat code' : contentType}{' '}
              experience for you.
            </p>
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl" />
          </motion.button>
        )}

        <AnimatePresence mode="popLayout">
          {filteredAndSortedSets.map((set) => (
            <StudySetCard
              key={set.id}
              set={set}
              onActivate={() => handleStudy(set)}
              onStudy={handleStudy}
              onSelect={handleSelection}
              isSelected={selectedSets.has(set.id)}
              showSelection={true}
              showActions={true}
              onDelete={handleDelete}
              onRename={handleRename}
              onToggleSync={toggleSync}
              onExport={(s) => setExportingSet(s)}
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

      {/* Selection Toolbar */}
      <AnimatePresence>
        {selectedSets.size > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-2xl"
          >
            <div className="bg-bg-surface/90 backdrop-blur-xl border border-primary/20 rounded-3xl p-4 shadow-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <div className="text-sm font-black text-text-primary">
                    {selectedSets.size} Items Selected
                  </div>
                  <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
                    Ready to group or sync
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedSets(new Set())}
                  className="p-3 text-text-muted hover:text-text-primary transition-colors touch-target"
                >
                  <X size={20} />
                </button>
                <div className="w-px h-8 bg-border-default mx-1" />
                <button
                  onClick={() => setShowNameModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-2xl font-black text-xs transition-all shadow-lg shadow-primary/20 active:scale-95"
                >
                  <Layers size={16} /> Create Collection
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collection Name Modal */}
      <AnimatePresence>
        {showNameModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-bg-surface border border-border-default rounded-3xl p-8 w-full max-w-md shadow-2xl"
            >
              <h2 className="text-2xl font-black text-text-primary mb-2">New Collection</h2>
              <p className="text-sm text-text-muted mb-6 font-medium">
                Give your collection a name to group these {selectedSets.size} protocols.
              </p>

              <input
                autoFocus
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Study Plan: Master Class"
                className="w-full bg-bg-elevated border border-border-default rounded-2xl px-5 py-4 text-text-primary outline-none focus:ring-2 ring-primary/20 mb-6 font-bold"
                onKeyDown={(e) => e.key === 'Enter' && handleCreateCollection()}
              />

              <div className="flex gap-3">
                <button
                  onClick={() => setShowNameModal(false)}
                  className="flex-1 py-4 bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary rounded-2xl font-black transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateCollection}
                  disabled={!newGroupName.trim()}
                  className="flex-1 py-4 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-2xl font-black shadow-lg shadow-primary/20 transition-all"
                >
                  Create
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {exportingSet && (
        <InfographicModal
          isOpen={!!exportingSet}
          onClose={() => setExportingSet(null)}
          content={
            {
              type: 'vocabulary',
              title: exportingSet.title,
              items: (exportingSet?.vocabulary || []).slice(0, 5).map((v) => ({
                sentence: v.exampleSentence || v.word,
                translation: v.translation,
                breakdown: v.partOfSpeech || 'Vocab',
              })),
            } as any
          }
        />
      )}
    </div>
  );
};

export default ModuleEntryGrid;
