import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  RefreshCw,
  Layers,
  Upload,
  Book,
  Sparkles,
  Edit2,
  HelpCircle,
  Trash2,
  Download,
  List,
  CheckCircle2,
  X,
} from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { StudySetCard } from '../Common/StudySetCard';
import {
  getActiveSet,
  setActiveSetId,
  deleteStudySet,
  addStudySet,
  updateStudySet,
} from '../../lib/storage';
// import { studySetService } from '../../lib/studySetService'; // Removed: integrated into hook
import type { StudySet } from '../../types/schema';
import { useUIStore } from '../../store/useUIStore';
import { useStudySetSync } from '../../hooks/useStudySetSync';
import { supabase } from '../../lib/auth';
import HelpButton from '../Common/HelpButton';
import { Logo } from '../Common/Logo';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import StandardAppShell from '../Layout/StandardAppShell';
import { InfographicModal, type ShareableContent } from '../Infographics/InfographicModal';
const Library: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sets' | 'collections'>('sets');
  const [showNameModal, setShowNameModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  // Rename State
  const [renamingSetId, setRenamingSetId] = useState<string | null>(null);
  const [renamingTitle, setRenamingTitle] = useState('');
  const navigate = useNavigate();
  // const [sets, setSets] = useState<StudySet[]>([]); // Removed: Hook provides this
  const [activeSetId, setActiveSetIdState] = useState<string | null>(null);
  const [selectedSets, setSelectedSets] = useState<Set<string>>(new Set());
  const { mobileViewMode } = useUIStore();
  const [filterLang, setFilterLang] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'lastUsed' | 'difficulty'>('date');
  const [showWhyExport, setShowWhyExport] = useState(false);
  // Smart Sheet State
  const [exportingSet, setExportingSet] = useState<StudySet | null>(null);
  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [userId, setUserId] = useState<string | undefined>();

  // Auth & Sync Hook — onAuthStateChange is the single source of truth.
  // Its INITIAL_SESSION event fires after the SDK restores from localStorage,
  // avoiding the race condition where getSession() returns null too early.
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id);
    });

    return () => subscription.unsubscribe();
  }, []);

  const { sets, isSyncing, syncError, triggerSync, toggleSync } = useStudySetSync(userId);

  // Active Set State Sync
  useEffect(() => {
    if (userId) {
      const active = getActiveSet(userId);
      setActiveSetIdState(active ? active.id : null);
    }
  }, [sets, userId]); // Re-check when sets change

  // Event listener still useful for other tabs updating storage
  useEffect(() => {
    const handleStorageUpdate = () => {
      // Hook handles set updates, just check active ID here
      if (userId) {
        const active = getActiveSet(userId);
        setActiveSetIdState(active ? active.id : null);
      }
    };
    window.addEventListener('storage-update', handleStorageUpdate);
    return () => window.removeEventListener('storage-update', handleStorageUpdate);
  }, [userId]);
  const handleActivate = (id: string) => {
    if (!userId) return;
    setActiveSetId(id, userId);
    setActiveSetIdState(id);

    const targetSet = sets.find((s) => s.id === id) as
      | (StudySet & { isSuperset?: boolean })
      | undefined;
    if (targetSet?.isSuperset) {
      navigate(`/superset/${id}`);
    }
  };
  const handleDelete = (id: string) => {
    if (!userId) return;
    if (window.confirm('Are you sure you want to delete this study set? This cannot be undone.')) {
      deleteStudySet(id, userId);
      // setSets via hook automatically
      if (selectedSets.has(id)) {
        const newSelected = new Set(selectedSets);
        newSelected.delete(id);
        setSelectedSets(newSelected);
      }
    }
  };
  const handleCreateGroup = () => {
    if (!newGroupName.trim() || !userId) return;
    const newParentSet: StudySet = {
      id: crypto.randomUUID(),
      title: newGroupName,
      targetLanguage: sets.find((s) => selectedSets.has(s.id))?.targetLanguage || 'English',
      vocabulary: [],
      flashcards: [],
      childSetIds: Array.from(selectedSets),
      createdAt: new Date().toISOString(),
      blueprints: [],
      grammarLessons: [],
    };

    addStudySet(newParentSet, userId);
    setSelectedSets(new Set());
    setNewGroupName('');
    setShowNameModal(false);
    // loadData();
    setActiveTab('collections');
  };
  const handleRenameSubmit = () => {
    if (!renamingSetId || !renamingTitle.trim() || !userId) return;
    const setToUpdate = sets.find((s) => s.id === renamingSetId);
    if (setToUpdate) {
      updateStudySet(
        {
          ...setToUpdate,
          title: renamingTitle.trim(),
        },
        userId,
      );
      // loadData(); // Hook handles it
      setRenamingSetId(null);
      setRenamingTitle('');
    }
  };
  const handleExport = (exportAll: boolean) => {
    const setsToExport = exportAll ? sets : sets.filter((s) => selectedSets.has(s.id));
    if (setsToExport.length === 0) return;
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(setsToExport, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute(
      'download',
      `langapp_backup_${new Date().toISOString().slice(0, 10)}.json`,
    );
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Helper: Determine Smart Sheet Content Type
  const getShareableContent = (set: StudySet): ShareableContent => {
    // Priority 1: Blueprints (Complex Deconstruction)
    if (set.blueprints && set.blueprints.length > 0) {
      const raw = set.blueprints[0].deconstruction?.nativePhrases;
      const items = (Array.isArray(raw) ? raw : (raw as any)?.items || []).map((p: any) => ({
        sentence: p.phrase,
        translation: p.translation,
        breakdown: p.logic?.the_unspoken_rule || 'Native Logic', // Fallback
      }));
      return {
        type: 'blueprint',
        title: set.title,
        items:
          items.length > 0
            ? items
            : [
                {
                  sentence: 'No phrases',
                  translation: 'Check content',
                  breakdown: '---',
                },
              ],
      };
    }

    // Priority 2: Cheat Codes (Toolbox)
    if (set.grammarLessons && set.grammarLessons.length > 0) {
      const toolbox = set.grammarLessons[0].pedagogy?.the_toolbox;
      if (toolbox) {
        const tools = [
          toolbox.tool_1,
          toolbox.tool_2,
          toolbox.tool_3,
          toolbox.tool_4,
          toolbox.tool_5,
        ]
          .filter(Boolean)
          .map((t: any) => ({
            toolName: t.name,
            formula: t.structure_formula,
            example: t.example,
            usageScenario: t.usage_scenario,
          }));
        return {
          type: 'cheatcode',
          title: set.title,
          items: tools,
        };
      }
    }

    // Priority 3: Reading (Perspective Shift) - Random 5 Sentences
    if (set.readingSections && set.readingSections.length > 0) {
      const content = set.readingSections[0].content || [];
      // Randomly select 5 items
      const shuffled = [...content].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, 5);

      const items = selected.map((s: any) => ({
        sentence: s.sentence,
        translation: s.translation,
        formationNote: s.formationNote || s.smartLesson?.construction || 'Analysis Unavailable',
        grammarTags: s.grammarTags || [],
        nuanceNote: s.nuanceNote,
      }));

      return {
        type: 'reading',
        title: set.title,
        items:
          items.length > 0
            ? items
            : [
                {
                  sentence: 'No content',
                  translation: '-',
                  formationNote: '-',
                },
              ],
      };
    }

    // Fallback: Vocabulary
    return {
      type: 'vocab',
      title: set.title,
      items: set.vocabulary.map((v) => ({
        term: v.word,
        definition: v.translation,
        exampleSentence: v.exampleSentence,
        contextNotes: v.contextClash?.difference,
      })),
    };
  };
  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedSets = JSON.parse(event.target?.result as string);
        if (Array.isArray(importedSets)) {
          if (!userId) {
            alert('You must be signed in to restore sets.');
            return;
          }
          let count = 0;
          importedSets.forEach((set: StudySet) => {
            if (set.id && set.title && set.targetLanguage) {
              addStudySet(set, userId);
              count++;
            }
          });
          alert(`Successfully restored ${count} study sets!`);
          // loadData(); // Hook handles it
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        console.error(err);
        alert('Failed to parse backup file.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };
  // --- Sorting & Filtering Logic ---
  const getFilteredAndSortedSets = () => {
    let processed = [...sets];
    // 1. Tab Filter: Nested vs Regular
    if (activeTab === 'collections') {
      processed = processed.filter((s) => s.childSetIds && s.childSetIds.length > 0);
    } else {
      // Study Sets tab shows ONLY atomic sets (not collections)
      processed = processed.filter((s) => !s.childSetIds || s.childSetIds.length === 0);
    }
    // 2. Language Filter
    if (filterLang !== 'all') {
      processed = processed.filter((s) => s.targetLanguage === filterLang);
    }
    // 3. Sort
    processed.sort((a, b) => {
      switch (sortBy) {
        case 'lastUsed': {
          const timeA = a.lastUsed ? new Date(a.lastUsed).getTime() : 0;
          const timeB = b.lastUsed ? new Date(b.lastUsed).getTime() : 0;
          return timeB - timeA;
        }
        case 'difficulty':
          return (a.difficulty || '').localeCompare(b.difficulty || '');
        case 'date':
        default:
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
    });
    return processed;
  };
  const displayedSets = getFilteredAndSortedSets();
  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={<Logo showText={false} iconClassName="w-6 h-6" className="gap-0!" />}
            title="Library"
            meta="Organize your learning journey"
            actions={<HelpButton feature="library" />}
          />
          <PageHeader
            leading={<Logo showText={false} iconClassName="w-7 h-7" className="gap-0!" />}
            title="Library"
            meta="Organize your learning journey"
            actions={
              <div className="flex items-center gap-3">
                <HelpButton feature="library" />
              </div>
            }
          />
        </>
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-8 mt-6">
          {/* Tabs */}
          <div className="flex items-center gap-4 border-b border-border-subtle pb-1">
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
          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'sets' ? (
              <motion.div
                key="sets"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Sleek Toolbar */}
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-bg-surface/80 p-2 sm:p-3 rounded-2xl border border-border-default/50 shadow-sm backdrop-blur-md">
                  {/* Left/Main Actions */}
                  <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar pb-1 sm:pb-0 shrink-0">
                    <Link
                      to="/import"
                      className="flex items-center justify-center gap-2 h-[34px] px-4 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold transition-all shadow-md shadow-primary/20 shrink-0 text-xs"
                    >
                      <Plus size={14} />
                      <span className="hidden sm:inline">New Set</span>
                    </Link>

                    <button
                      onClick={triggerSync}
                      disabled={isSyncing}
                      className={clsx(
                        'flex items-center justify-center gap-1.5 h-[34px] px-3 sm:px-4 rounded-xl transition-all border shrink-0',
                        isSyncing
                          ? 'bg-bg-elevated text-text-muted border-transparent'
                          : 'bg-primary/5 hover:bg-primary/10 text-primary border-primary/20',
                      )}
                      title={syncError || 'Sync Cloud'}
                    >
                      <RefreshCw size={14} className={clsx(isSyncing && 'animate-spin')} />
                      <span className="hidden sm:inline text-xs font-bold">
                        {isSyncing ? 'Syncing...' : 'Sync'}
                      </span>
                    </button>
                    {syncError && (
                      <span
                        className="text-xs text-error max-w-[100px] truncate shrink-0"
                        title={syncError}
                      >
                        Error Syncing
                      </span>
                    )}

                    <div className="h-6 w-px bg-border-subtle mx-1 shrink-0" />

                    {/* Compact Filter Language */}
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated rounded-xl border border-border-default hover:border-border-subtle transition-colors shrink-0">
                      <select
                        value={filterLang}
                        onChange={(e) => setFilterLang(e.target.value)}
                        className="bg-transparent text-xs font-bold text-text-secondary outline-none cursor-pointer appearance-none max-w-[120px] truncate pl-1"
                      >
                        <option value="all">All Languages</option>
                        {Array.from(new Set(sets.map((s) => s.targetLanguage))).map((lang) => (
                          <option key={lang} value={lang}>
                            {lang}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Compact Sort */}
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated rounded-xl border border-border-default hover:border-border-subtle transition-colors shrink-0">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="bg-transparent text-xs font-bold text-text-secondary outline-none cursor-pointer appearance-none pl-1"
                      >
                        <option value="date">Recently Added</option>
                        <option value="lastUsed">Last Used</option>
                        <option value="difficulty">Difficulty</option>
                      </select>
                    </div>
                  </div>

                  {/* Right: Bulk Actions */}
                  {sets.length > 0 && (
                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 pr-2">
                      <div className="relative group">
                        <button
                          className="flex items-center justify-center w-[34px] h-[34px] bg-bg-elevated hover:bg-bg-elevated-hover rounded-xl text-text-muted hover:text-text-primary transition-colors border border-border-default"
                          title="Export Selected / All"
                        >
                          <Download size={14} />
                        </button>
                        {/* Dropdown for Import/Export */}
                        {/* Dropdown for Import/Export */}
                        <div className="absolute right-0 top-full mt-2 w-48 bg-bg-elevated border border-border-default rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-100 animate-in fade-in slide-in-from-top-2 duration-200">
                          <button
                            onClick={() => handleExport(true)}
                            className="w-full text-left px-4 py-3 hover:bg-bg-elevated-hover text-sm text-text-primary flex items-center gap-2 transition-colors"
                          >
                            <Download size={14} className="text-primary" /> Export Backup
                          </button>
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full text-left px-4 py-3 hover:bg-bg-elevated-hover text-sm text-text-primary flex items-center gap-2 border-t border-border-default transition-colors"
                          >
                            <Upload size={14} className="text-accent" /> Restore Backup
                          </button>
                        </div>
                      </div>
                      {/* Hidden File Input */}
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleRestore}
                        accept=".json"
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
                {/* EMPTY STATE */}
                {sets.length === 0 ? (
                  <div className="text-center py-20 px-6 border-2 border-dashed border-border-subtle rounded-3xl bg-bg-elevated/20">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Book size={40} className="text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">
                      Your library is empty
                    </h3>
                    <p className="text-text-muted max-w-md mx-auto mb-8">
                      Get started by importing a study set or letting our AI generate one for you.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                      <Link
                        to="/import?mode=ai"
                        className="px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold shadow-lg shadow-primary/20 flex items-center gap-2 transition-transform hover:scale-105"
                      >
                        <Sparkles size={20} /> AI Generator
                      </Link>
                      <Link
                        to="/import"
                        className="px-6 py-3 bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary rounded-xl font-bold border border-border-default flex items-center gap-2"
                      >
                        <Upload size={20} /> Import JSON
                      </Link>
                    </div>
                  </div>
                ) : displayedSets.length === 0 && activeTab === 'sets' ? (
                  // SETS EMPTY STATE (Filtered)
                  <div className="text-center py-20 opacity-50">
                    <p>No study sets found matching your filters.</p>
                  </div>
                ) : (
                  // GRID OF SETS
                  <div
                    className={clsx(
                      'grid gap-6 mb-20',
                      mobileViewMode === 'grid'
                        ? 'grid-cols-2 sm:grid-cols-2'
                        : 'grid-cols-1 sm:grid-cols-2',
                      'lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
                    )}
                  >
                    <AnimatePresence mode="popLayout">
                      {displayedSets.map((set) => (
                        <StudySetCard
                          key={set.id}
                          set={set as any}
                          isActive={activeSetId === set.id}
                          isSelected={selectedSets.has(set.id)}
                          onSelect={(id) => {
                            const newSelected = new Set(selectedSets);
                            if (newSelected.has(id)) newSelected.delete(id);
                            else newSelected.add(id);
                            setSelectedSets(newSelected);
                          }}
                          onActivate={handleActivate}
                          onStudy={(s) => {
                            const targetSet = s as StudySet & {
                              isSuperset?: boolean;
                            };
                            handleActivate(s.id);
                            if (targetSet.isSuperset) navigate(`/superset/${s.id}`);
                            else if (s.blueprints && s.blueprints.length > 0)
                              navigate('/blueprints');
                            else if (s.grammarLessons && s.grammarLessons.length > 0)
                              navigate('/cheat-codes');
                            else if (s.vocabulary && s.vocabulary.length > 0) navigate('/study');
                            else navigate('/dashboard');
                          }}
                          onRename={(s) => {
                            setRenamingSetId(s.id);
                            setRenamingTitle(s.title);
                          }}
                          onDelete={(id) => handleDelete(id)}
                          onExport={(s) => setExportingSet(s as any)}
                          onToggleSync={toggleSync}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="collections"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {displayedSets.length === 0 ? (
                  <div className="text-center py-20 px-6 border-2 border-dashed border-border-subtle rounded-3xl bg-bg-elevated/20">
                    <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Layers size={40} className="text-accent" />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">
                      No Collections Found
                    </h3>
                    <p className="text-text-muted max-w-md mx-auto">
                      Select multiple sets from the "Study Sets" tab and click "New Collection" to
                      group them.
                    </p>
                  </div>
                ) : (
                  <div
                    className={clsx(
                      'grid gap-6',
                      mobileViewMode === 'grid'
                        ? 'grid-cols-2 sm:grid-cols-2'
                        : 'grid-cols-1 sm:grid-cols-2',
                      'lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
                    )}
                  >
                    <AnimatePresence mode="popLayout">
                      {displayedSets.map((set) => (
                        <motion.div
                          key={set.id}
                          layoutId={set.id}
                          className={clsx(
                            'glass-card p-4 relative group cursor-pointer border-2 transition-all flex flex-col h-full',
                            activeSetId === set.id
                              ? 'border-accent/50 bg-accent/5'
                              : 'border-transparent hover:border-border-default',
                          )}
                          onClick={() => handleActivate(set.id)}
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                              <Layers size={16} />
                            </div>
                            {activeSetId === set.id && (
                              <div className="flex items-center gap-1 text-[10px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                                Active
                              </div>
                            )}
                          </div>
                          <h3 className="text-sm font-bold text-text-primary mb-1 line-clamp-2 leading-tight min-h-[2.5em]">
                            {set.title}
                          </h3>
                          <div className="text-xs text-text-muted mb-4 flex items-center gap-2">
                            <span className="bg-bg-elevated px-2 py-1 rounded-md border border-border-subtle text-text-secondary">
                              {set.childSetIds?.length || 0} Sets
                            </span>
                            <span className="text-text-muted">•</span>
                            <span>{set.targetLanguage}</span>
                          </div>
                          <div className="mt-auto pt-3 border-t border-white/5 flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setRenamingSetId(set.id);
                                setRenamingTitle(set.title);
                              }}
                              className="flex-1 py-1.5 rounded-md hover:bg-bg-elevated-hover text-text-muted hover:text-text-primary transition-colors flex items-center justify-center gap-1 text-xs font-medium"
                              title="Rename Collection"
                            >
                              <Edit2 size={12} /> Rename
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(set.id);
                              }}
                              className="p-1.5 rounded-md hover:bg-error/20 text-text-muted hover:text-error transition-colors"
                              title="Delete Collection (Ungroup)"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {/* Collections Modal (Simple) */}
        {showNameModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-base/80 backdrop-blur-sm p-4">
            <div className="bg-bg-surface border border-border-default p-6 rounded-2xl w-full max-w-md shadow-2xl">
              <h3 className="text-xl font-bold text-text-primary mb-4">Create Collection</h3>
              <p className="text-sm text-text-muted mb-4">
                Group {selectedSets.size} selected sets into a new folder.
              </p>
              <input
                type="text"
                placeholder="Collection Name (e.g., German 101)"
                className="w-full bg-bg-elevated border border-border-default rounded-xl px-4 py-3 text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus:border-accent mb-6"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                autoFocus
              />
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowNameModal(false)}
                  className="px-4 py-2 text-text-muted hover:text-text-primary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateGroup}
                  className="px-6 py-2 bg-accent hover:bg-accent-hover text-white rounded-lg font-bold"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Rename Modal */}
        <AnimatePresence>
          {renamingSetId && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/60 backdrop-blur-md"
              onClick={() => setRenamingSetId(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-bg-surface border border-border-default rounded-2xl p-8 shadow-2xl"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-primary/10 rounded-xl text-primary">
                    <Edit2 size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-text-primary">Rename Set</h3>
                    <p className="text-text-muted text-sm">Update the title of your study set.</p>
                  </div>
                </div>
                <input
                  autoFocus
                  type="text"
                  placeholder="Enter new title..."
                  value={renamingTitle}
                  onChange={(e) => setRenamingTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRenameSubmit()}
                  className="w-full bg-bg-elevated border border-border-default rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-primary transition-colors mb-6"
                />
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setRenamingSetId(null)}
                    className="px-4 py-2 rounded-lg font-medium text-text-muted hover:text-text-primary hover:bg-bg-elevated-hover transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRenameSubmit}
                    disabled={!renamingTitle.trim()}
                    className="px-6 py-2 rounded-lg font-bold bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Save Changes
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
        {/* Why Export Modal */}
        <AnimatePresence>
          {showWhyExport && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/60 backdrop-blur-sm"
              onClick={() => setShowWhyExport(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-panel p-8 max-w-md w-full rounded-2xl border border-border-default shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                  <HelpCircle className="text-primary" /> Why Export?
                </h3>
                <div className="space-y-4 text-text-secondary leading-relaxed">
                  <p>
                    Your library is currently saved in your <strong>browser's local storage</strong>
                    . This is fast and private, but it has limitations:
                  </p>
                  <ul className="list-disc pl-5 space-y-2 text-sm">
                    <li>
                      If you <strong>clear your browser cache</strong>, your data will be deleted.
                    </li>
                    <li>
                      If you use a <strong>different browser</strong>, your data won't be there.
                    </li>
                  </ul>
                  <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary-light text-sm">
                    <strong>Recommendation:</strong> Regularly use the "Export All" button to
                    download a backup file. You can use "Restore" to load it back anytime!
                  </div>
                </div>
                <button
                  onClick={() => setShowWhyExport(false)}
                  className="mt-6 w-full py-3 rounded-xl bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary font-bold transition-colors"
                >
                  Got it
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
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

        {/* Infographic Modal */}
        {exportingSet && (
          <InfographicModal
            isOpen={!!exportingSet}
            onClose={() => setExportingSet(null)}
            content={getShareableContent(exportingSet)}
          />
        )}
      </div>
    </StandardAppShell>
  );
};
export default Library;
