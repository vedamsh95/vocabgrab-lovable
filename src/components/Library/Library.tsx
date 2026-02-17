import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, BookOpen, List, Brain, GraduationCap, Download, Upload, HelpCircle, Play, Book, CheckSquare, Square, Layers, Edit2, Sparkles, Share2 } from 'lucide-react';
import { getActiveSet, setActiveSetId, deleteStudySet, addStudySet, updateStudySet } from '../../lib/storage';
// import { studySetService } from '../../lib/studySetService'; // Removed: integrated into hook
import type { StudySet } from '../../types/schema';
import { useStudySetSync } from '../../hooks/useStudySetSync';
import { supabase } from '../../lib/auth';
import { RefreshCw, Cloud, CloudOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import HelpButton from '../Common/HelpButton';
import { PageLayout } from '../Layout/PageLayout';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import AppDrawer from '../Dashboard/AppDrawer';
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
    const [filterLang, setFilterLang] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'smart' | 'date' | 'lastUsed' | 'difficulty'>('smart');
    const [showWhyExport, setShowWhyExport] = useState(false);
    // Smart Sheet State
    const [exportingSet, setExportingSet] = useState<StudySet | null>(null);
    // File Input Ref
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [userId, setUserId] = useState<string | undefined>();

    // Auth & Sync Hook
    // Auth & Sync Hook
    useEffect(() => {
        // Initial check
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUserId(session?.user?.id);
        });

        // Listener for async restore
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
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
    };
    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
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
    const toggleSelection = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        const newSelected = new Set(selectedSets);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedSets(newSelected);
    };
    const handleCreateGroup = () => {
        if (!newGroupName.trim() || !userId) return;
        const newParentSet: StudySet = {
            id: crypto.randomUUID(),
            title: newGroupName,
            targetLanguage: sets.find(s => selectedSets.has(s.id))?.targetLanguage || 'English',
            vocabulary: [],
            flashcards: [],
            exercises: { fillInBlanks: [], multipleChoice: [] },
            childSetIds: Array.from(selectedSets),
            createdAt: new Date().toISOString(),
            blueprints: [],
            grammarLessons: []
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
        const setToUpdate = sets.find(s => s.id === renamingSetId);
        if (setToUpdate) {
            updateStudySet({
                ...setToUpdate,
                title: renamingTitle.trim()
            }, userId);
            // loadData(); // Hook handles it
            setRenamingSetId(null);
            setRenamingTitle('');
        }
    };
    const handleExport = (exportAll: boolean) => {
        const setsToExport = exportAll
            ? sets
            : sets.filter(s => selectedSets.has(s.id));
        if (setsToExport.length === 0) return;
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(setsToExport, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `langapp_backup_${new Date().toISOString().slice(0, 10)}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    // Helper: Determine Smart Sheet Content Type
    const getShareableContent = (set: StudySet): ShareableContent => {
        // Priority 1: Blueprints (Complex Deconstruction)
        if (set.blueprints && set.blueprints.length > 0) {
            const raw = set.blueprints[0].deconstruction?.nativePhrases;
            const items = (Array.isArray(raw) ? raw : ((raw as any)?.items || [])).map((p: any) => ({
                sentence: p.phrase,
                translation: p.translation,
                breakdown: p.logic?.the_unspoken_rule || "Native Logic" // Fallback
            }));
            return {
                type: 'blueprint',
                title: set.title,
                items: items.length > 0 ? items : [{ sentence: "No phrases", translation: "Check content", breakdown: "---" }]
            };
        }

        // Priority 2: Cheat Codes (Toolbox)
        if (set.grammarLessons && set.grammarLessons.length > 0) {
            const toolbox = set.grammarLessons[0].pedagogy?.the_toolbox;
            if (toolbox) {
                const tools = [
                    toolbox.tool_1, toolbox.tool_2, toolbox.tool_3, toolbox.tool_4, toolbox.tool_5
                ].filter(Boolean).map((t: any) => ({
                    toolName: t.name,
                    formula: t.structure_formula,
                    example: t.example,
                    usageScenario: t.usage_scenario
                }));
                return {
                    type: 'cheatcode',
                    title: set.title,
                    items: tools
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
                formationNote: s.formationNote || s.smartLesson?.construction || "Analysis Unavailable",
                grammarTags: s.grammarTags || [],
                nuanceNote: s.nuanceNote
            }));

            return {
                type: 'reading',
                title: set.title,
                items: items.length > 0 ? items : [{ sentence: "No content", translation: "-", formationNote: "-" }]
            };
        }

        // Fallback: Vocabulary
        return {
            type: 'vocab',
            title: set.title,
            items: set.vocabulary.map(v => ({
                term: v.word,
                definition: v.translation,
                exampleSentence: v.exampleSentence,
                contextNotes: v.contextNotes
            }))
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
            processed = processed.filter(s => s.childSetIds && s.childSetIds.length > 0);
        } else {
            // Study Sets tab shows ONLY atomic sets (not collections)
            processed = processed.filter(s => !s.childSetIds || s.childSetIds.length === 0);
        }
        // 2. Language Filter
        if (filterLang !== 'all') {
            processed = processed.filter(s => s.targetLanguage === filterLang);
        }
        // 3. Sort
        processed.sort((a, b) => {
            switch (sortBy) {
                case 'date':
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'lastUsed':
                    const timeA = a.lastUsed ? new Date(a.lastUsed).getTime() : 0;
                    const timeB = b.lastUsed ? new Date(b.lastUsed).getTime() : 0;
                    return timeB - timeA;
                case 'difficulty':
                    return (a.difficulty || '').localeCompare(b.difficulty || '');
                case 'smart':
                default:
                    if (a.targetLanguage !== b.targetLanguage) {
                        return (a.targetLanguage || '').localeCompare(b.targetLanguage || '');
                    }
                    const smartTimeA = a.lastUsed ? new Date(a.lastUsed).getTime() : new Date(a.createdAt).getTime();
                    const smartTimeB = b.lastUsed ? new Date(b.lastUsed).getTime() : new Date(b.createdAt).getTime();
                    return smartTimeB - smartTimeA;
            }
        });
        return processed;
    };
    const displayedSets = getFilteredAndSortedSets();
    return (
        <PageLayout variant="centered">
            <MobileTopBar
                title="Library"
                actions={
                    <div className="flex items-center gap-2">
                        <HelpButton feature="library" />
                        <div className="scale-75 origin-right">
                            <AppDrawer />
                        </div>
                    </div>
                }
            />
            <PageHeader
                title="Library Manager"
                subtitle="Organize your learning journey"
                actions={
                    <div className="flex items-center gap-3">
                        <HelpButton feature="library" />
                    </div>
                }
            />
            <div className="space-y-8 mt-6">
                {/* Tabs */}
                <div className="flex items-center gap-4 border-b border-border-subtle pb-1">
                    <button
                        onClick={() => setActiveTab('sets')}
                        className={clsx(
                            "pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2",
                            activeTab === 'sets' ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text-secondary"
                        )}
                    >
                        <Layers size={16} /> Study Sets
                    </button>
                    <button
                        onClick={() => setActiveTab('collections')}
                        className={clsx(
                            "pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2",
                            activeTab === 'collections' ? "border-accent text-accent" : "border-transparent text-text-muted hover:text-text-secondary"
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
                            {/* Toolbar (Search/Filter/Actions) */}
                            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-bg-elevated p-4 rounded-xl border border-border-default">
                                {/* Left: Filter & Import */}
                                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                                    <Link to="/import" className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-bold transition-colors shadow-lg shadow-primary/20">
                                        <Plus size={18} />
                                        <span className="hidden sm:inline">New Set</span>
                                    </Link>

                                    <div className="h-8 w-px bg-border-default mx-2" />

                                    <button
                                        onClick={triggerSync}
                                        disabled={isSyncing}
                                        className={clsx(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg font-bold transition-all border",
                                            isSyncing ? "bg-bg-elevated text-text-muted border-transparent" : "bg-bg-surface hover:bg-bg-elevated text-primary border-primary/20"
                                        )}
                                        title={syncError || "Sync with Cloud"}
                                    >
                                        <RefreshCw size={18} className={clsx(isSyncing && "animate-spin")} />
                                        <span className="hidden sm:inline">{isSyncing ? "Syncing..." : "Sync"}</span>
                                    </button>
                                    {syncError && <span className="text-xs text-error max-w-[100px] truncate" title={syncError}>Error Syncing</span>}

                                    <div className="h-8 w-px bg-border-default mx-2" />

                                    <button
                                        onClick={() => setShowNameModal(true)}
                                        disabled={selectedSets.size === 0}
                                        className={clsx(
                                            "flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all",
                                            selectedSets.size > 0
                                                ? "bg-accent hover:bg-accent-hover text-white shadow-lg shadow-accent/20"
                                                : "bg-bg-elevated text-text-muted cursor-not-allowed"
                                        )}
                                        title={selectedSets.size === 0 ? "Select sets to create a collection" : "Create collection from selected sets"}
                                    >
                                        <Layers size={18} />
                                        <span className="hidden sm:inline">Group Selected</span>
                                        {selectedSets.size > 0 && <span className="bg-white/20 px-1.5 rounded text-xs">{selectedSets.size}</span>}
                                    </button>
                                    <div className="h-8 w-px bg-border-default mx-2" />
                                    <select
                                        value={filterLang}
                                        onChange={(e) => setFilterLang(e.target.value)}
                                        className="bg-bg-surface border border-border-default rounded-lg px-3 py-2 text-sm text-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                    >
                                        <option value="all">All Languages</option>
                                        {Array.from(new Set(sets.map(s => s.targetLanguage))).map(lang => (
                                            <option key={lang} value={lang}>{lang}</option>
                                        ))}
                                    </select>
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as any)}
                                        className="bg-bg-surface border border-border-default rounded-lg px-3 py-2 text-sm text-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                    >
                                        <option value="smart">✨ Smart Sort</option>
                                        <option value="date">Date Created</option>
                                        <option value="lastUsed">Last Used</option>
                                        <option value="difficulty">Difficulty</option>
                                    </select>
                                </div>
                                {/* Right: Bulk Actions */}
                                {sets.length > 0 && (
                                    <div className="flex items-center gap-2 self-end md:self-auto">
                                        {/* Bulk Export Logic */}
                                        <div className="relative group">
                                            <button
                                                className="p-2 hover:bg-bg-elevated-hover rounded-lg text-text-muted hover:text-text-primary transition-colors"
                                                title="Export Selected / All"
                                            >
                                                <Download size={20} />
                                            </button>
                                            {/* Dropdown for Import/Export */}
                                            <div className="absolute right-0 top-full mt-2 w-48 bg-bg-surface border border-border-default rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-50">
                                                <button
                                                    onClick={() => handleExport(true)}
                                                    className="w-full text-left px-4 py-3 hover:bg-bg-elevated text-sm text-text-secondary flex items-center gap-2"
                                                >
                                                    <Download size={14} /> Export Backup
                                                </button>
                                                <button
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="w-full text-left px-4 py-3 hover:bg-bg-elevated text-sm text-text-secondary flex items-center gap-2 border-t border-border-subtle"
                                                >
                                                    <Upload size={14} /> Restore Backup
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
                                    <h3 className="text-xl font-bold text-text-primary mb-2">Your library is empty</h3>
                                    <p className="text-text-muted max-w-md mx-auto mb-8">
                                        Get started by importing a study set or letting our AI generate one for you.
                                    </p>
                                    <div className="flex flex-wrap items-center justify-center gap-4">
                                        <Link to="/import?mode=ai" className="px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold shadow-lg shadow-primary/20 flex items-center gap-2 transition-transform hover:scale-105">
                                            <Sparkles size={20} /> AI Generator
                                        </Link>
                                        <Link to="/import" className="px-6 py-3 bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary rounded-xl font-bold border border-border-default flex items-center gap-2">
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
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                                    <AnimatePresence mode="popLayout">
                                        {displayedSets.map((set) => (
                                            <motion.div
                                                key={set.id}
                                                layoutId={set.id}
                                                className={clsx(
                                                    "glass-card p-4 relative group cursor-pointer border-2 transition-all flex flex-col h-full",
                                                    activeSetId === set.id ? 'border-primary/50 bg-primary/5' : 'border-transparent hover:border-border-default',
                                                    selectedSets.has(set.id) ? 'ring-2 ring-info/50 bg-info/5' : ''
                                                )}
                                                onClick={() => handleActivate(set.id)}
                                            >
                                                {/* Selection Checkbox */}
                                                <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={(e) => toggleSelection(e, set.id)}
                                                        className="text-text-muted hover:text-info transition-colors"
                                                    >
                                                        {selectedSets.has(set.id) ? <CheckSquare size={18} className="text-info" /> : <Square size={18} />}
                                                    </button>
                                                </div>
                                                <div className="flex justify-between items-start mb-3">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-teal-500/20 flex items-center justify-center text-primary text-xs font-bold relative">
                                                        {set.targetLanguage.substring(0, 2).toUpperCase()}
                                                        {set.isSynced ? (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    if (window.confirm("Desync this set? It will be removed from the cloud but kept on this device.")) {
                                                                        toggleSync(set.id, false);
                                                                    }
                                                                }}
                                                                className="absolute -bottom-1 -right-1 bg-bg-base rounded-full p-1 shadow-sm hover:scale-110 transition-transform z-20"
                                                                title="Synced to Cloud (Click to Desync)"
                                                            >
                                                                <Cloud size={14} className="text-primary" />
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    toggleSync(set.id, true);
                                                                }}
                                                                className="absolute -bottom-1 -right-1 bg-bg-base rounded-full p-1 shadow-sm hover:scale-110 transition-transform z-20 group-hover/cloud:text-primary"
                                                                title="Local Only (Click to Sync)"
                                                            >
                                                                <CloudOff size={14} className="text-text-muted hover:text-primary" />
                                                            </button>
                                                        )}
                                                    </div>
                                                    {activeSetId === set.id && (
                                                        <div className="flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                                            Active
                                                        </div>
                                                    )}
                                                </div>
                                                <h3 className="text-sm font-bold text-text-primary mb-1 line-clamp-2 leading-tight min-h-[2.5em]">{set.title}</h3>
                                                {/* Metadata Tags */}
                                                <div className="flex flex-wrap gap-1 mb-3">
                                                    {set.difficulty && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-bg-elevated text-text-muted border border-border-subtle">
                                                            {set.difficulty}
                                                        </span>
                                                    )}
                                                    {set.vocabulary.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-info/10 text-info border border-info/20 flex items-center gap-1">
                                                            <List size={8} /> Vocab
                                                        </span>
                                                    )}
                                                    {set.readingSections && set.readingSections.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/10 text-accent border border-accent/20 flex items-center gap-1">
                                                            <BookOpen size={8} /> Read
                                                        </span>
                                                    )}
                                                    {set.grammarLessons && set.grammarLessons.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20 flex items-center gap-1">
                                                            <Brain size={8} /> Cheat Codes
                                                        </span>
                                                    )}
                                                    {set.blueprints && set.blueprints.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
                                                            <GraduationCap size={8} /> Blueprints
                                                        </span>
                                                    )}
                                                    {set.childSetIds && set.childSetIds.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-info/10 text-info border border-info/20 flex items-center gap-1">
                                                            <Layers size={8} /> Collection
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="mt-auto pt-3 border-t border-border-subtle flex items-center gap-2">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleActivate(set.id);
                                                            // Snap-to-Study Logic:
                                                            // Priority 1: Blueprints (Immersion/Complex)
                                                            if (set.blueprints && set.blueprints.length > 0) {
                                                                navigate('/blueprints');
                                                            }
                                                            // Priority 2: Cheat Codes (Grammar Rules)
                                                            else if (set.grammarLessons && set.grammarLessons.length > 0) {
                                                                navigate('/cheat-codes');
                                                            }
                                                            // Priority 3: Vocabulary (Main Study Module)
                                                            else if (set.vocabulary && set.vocabulary.length > 0) {
                                                                navigate('/study');
                                                            }
                                                            // Fallback: Dashboard
                                                            else {
                                                                navigate('/dashboard');
                                                            }
                                                        }}
                                                        className="flex-1 py-1.5 rounded-md bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary text-xs font-medium transition-colors flex items-center justify-center gap-1"
                                                    >
                                                        <Play size={10} /> Study
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setRenamingSetId(set.id);
                                                            setRenamingTitle(set.title);
                                                        }}
                                                        className="p-1.5 rounded-md hover:bg-bg-elevated-hover text-text-muted hover:text-text-primary transition-colors"
                                                        title="Rename Set"
                                                    >
                                                        <Edit2 size={12} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => handleDelete(e, set.id)}
                                                        className="p-1.5 rounded-md hover:bg-error/20 text-text-muted hover:text-error transition-colors"
                                                        title="Delete Set"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setExportingSet(set);
                                                        }}
                                                        className="p-1.5 rounded-md hover:bg-primary/20 text-text-muted hover:text-primary transition-colors"
                                                        title="Create Smart Sheet"
                                                    >
                                                        <Share2 size={12} />
                                                    </button>
                                                </div>
                                            </motion.div>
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
                                    <h3 className="text-xl font-bold text-text-primary mb-2">No Collections Found</h3>
                                    <p className="text-text-muted max-w-md mx-auto">
                                        Select multiple sets from the "Study Sets" tab and click "New Collection" to group them.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                                    <AnimatePresence mode="popLayout">
                                        {displayedSets.map((set) => (
                                            <motion.div
                                                key={set.id}
                                                layoutId={set.id}
                                                className={clsx(
                                                    "glass-card p-4 relative group cursor-pointer border-2 transition-all flex flex-col h-full",
                                                    activeSetId === set.id ? 'border-accent/50 bg-accent/5' : 'border-transparent hover:border-border-default'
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
                                                <h3 className="text-sm font-bold text-text-primary mb-1 line-clamp-2 leading-tight min-h-[2.5em]">{set.title}</h3>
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
                                                        onClick={(e) => handleDelete(e, set.id)}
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
                            <button onClick={() => setShowNameModal(false)} className="px-4 py-2 text-text-muted hover:text-text-primary">Cancel</button>
                            <button onClick={handleCreateGroup} className="px-6 py-2 bg-accent hover:bg-accent-hover text-white rounded-lg font-bold">Create</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Rename Modal */}
            <AnimatePresence>
                {renamingSetId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/60 backdrop-blur-md" onClick={() => setRenamingSetId(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                            onClick={e => e.stopPropagation()}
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
                                onChange={e => setRenamingTitle(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleRenameSubmit()}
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
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/60 backdrop-blur-sm" onClick={() => setShowWhyExport(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="glass-panel p-8 max-w-md w-full rounded-2xl border border-border-default shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                                <HelpCircle className="text-primary" /> Why Export?
                            </h3>
                            <div className="space-y-4 text-text-secondary leading-relaxed">
                                <p>
                                    Your library is currently saved in your <strong>browser's local storage</strong>. This is fast and private, but it has limitations:
                                </p>
                                <ul className="list-disc pl-5 space-y-2 text-sm">
                                    <li>If you <strong>clear your browser cache</strong>, your data will be deleted.</li>
                                    <li>If you use a <strong>different browser</strong>, your data won't be there.</li>
                                </ul>
                                <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary-light text-sm">
                                    <strong>Recommendation:</strong> Regularly use the "Export All" button to download a backup file. You can use "Restore" to load it back anytime!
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
            {/* Infographic Modal */}
            {exportingSet && (
                <InfographicModal
                    isOpen={!!exportingSet}
                    onClose={() => setExportingSet(null)}
                    content={getShareableContent(exportingSet)}
                />
            )}
        </PageLayout >
    );
};
export default Library;
