import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, BookOpen, List, Brain, GraduationCap, Download, Upload, HelpCircle, Play, Book, CheckSquare, Square, Layers, Edit2, Sparkles, Share2 } from 'lucide-react';
import { getAllSets, getActiveSet, setActiveSetId, deleteStudySet, addStudySet, updateStudySet } from '../../lib/storage';
import type { StudySet } from '../../types/schema';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import HelpButton from '../Common/HelpButton';
import { PageLayout } from '../Layout/PageLayout';
import { PageHeader } from '../Layout/PageHeader';
import { InfographicModal } from '../Infographics/InfographicModal';

const Library: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'sets' | 'collections'>('sets');
    const [showNameModal, setShowNameModal] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');

    // Rename State
    const [renamingSetId, setRenamingSetId] = useState<string | null>(null);
    const [renamingTitle, setRenamingTitle] = useState('');

    const navigate = useNavigate();
    const [sets, setSets] = useState<StudySet[]>([]);
    const [activeSetId, setActiveSetIdState] = useState<string | null>(null);
    const [selectedSets, setSelectedSets] = useState<Set<string>>(new Set());
    const [filterLang, setFilterLang] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'smart' | 'date' | 'lastUsed' | 'difficulty'>('smart');
    const [showWhyExport, setShowWhyExport] = useState(false);

    // Smart Sheet State
    const [exportingSet, setExportingSet] = useState<StudySet | null>(null);

    // File Input Ref
    const fileInputRef = useRef<HTMLInputElement>(null);

    const loadData = () => {
        setSets(getAllSets());
        const active = getActiveSet();
        setActiveSetIdState(active ? active.id : null);
    };

    useEffect(() => {
        loadData();
        const handleStorageUpdate = () => loadData();
        window.addEventListener('storage-update', handleStorageUpdate);
        return () => window.removeEventListener('storage-update', handleStorageUpdate);
    }, []);

    const handleActivate = (id: string) => {
        setActiveSetId(id);
        setActiveSetIdState(id);
    };

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this study set? This cannot be undone.')) {
            deleteStudySet(id);
            setSets(getAllSets()); // Refresh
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
        if (!newGroupName.trim()) return;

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

        addStudySet(newParentSet);
        setSelectedSets(new Set());
        setNewGroupName('');
        setShowNameModal(false);
        loadData();
        setActiveTab('collections'); // Switch to collections tab to show the new group
    };

    const handleRenameSubmit = () => {
        if (!renamingSetId || !renamingTitle.trim()) return;

        const setToUpdate = sets.find(s => s.id === renamingSetId);
        if (setToUpdate) {
            updateStudySet({
                ...setToUpdate,
                title: renamingTitle.trim()
            });
            loadData();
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

    const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedSets = JSON.parse(event.target?.result as string);
                if (Array.isArray(importedSets)) {
                    let count = 0;
                    importedSets.forEach((set: StudySet) => {
                        if (set.id && set.title && set.targetLanguage) {
                            addStudySet(set);
                            count++;
                        }
                    });
                    alert(`Successfully restored ${count} study sets!`);
                    loadData();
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
            <PageHeader
                title="Library Manager"
                subtitle="Organize your learning journey"
                showLogo
                actions={
                    <div className="flex items-center gap-3">

                        <HelpButton feature="library" />
                    </div>
                }
            />

            <div className="space-y-8">

                {/* Tabs */}
                <div className="flex items-center gap-4 border-b border-white/5 pb-1">
                    <button
                        onClick={() => setActiveTab('sets')}
                        className={clsx(
                            "pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2",
                            activeTab === 'sets' ? "border-emerald-500 text-emerald-400" : "border-transparent text-slate-500 hover:text-slate-300"
                        )}
                    >
                        <Layers size={16} /> Study Sets
                    </button>
                    <button
                        onClick={() => setActiveTab('collections')}
                        className={clsx(
                            "pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2",
                            activeTab === 'collections' ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-slate-300"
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
                            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10">
                                {/* Left: Filter & Import */}
                                <div className="flex items-center gap-3 w-full md:w-auto">
                                    <Link to="/import" className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold transition-colors shadow-lg shadow-emerald-900/20">
                                        <Plus size={18} />
                                        <span className="hidden sm:inline">New Set</span>
                                    </Link>

                                    <div className="h-8 w-px bg-white/10 mx-2" />

                                    <button
                                        onClick={() => setShowNameModal(true)}
                                        disabled={selectedSets.size === 0}
                                        className={clsx(
                                            "flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all",
                                            selectedSets.size > 0
                                                ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20"
                                                : "bg-white/5 text-slate-500 cursor-not-allowed"
                                        )}
                                        title={selectedSets.size === 0 ? "Select sets to create a collection" : "Create collection from selected sets"}
                                    >
                                        <Layers size={18} />
                                        <span className="hidden sm:inline">Group Selected</span>
                                        {selectedSets.size > 0 && <span className="bg-white/20 px-1.5 rounded text-xs">{selectedSets.size}</span>}
                                    </button>

                                    <div className="h-8 w-px bg-white/10 mx-2" />

                                    <select
                                        value={filterLang}
                                        onChange={(e) => setFilterLang(e.target.value)}
                                        className="bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500/50"
                                    >
                                        <option value="all">All Languages</option>
                                        {Array.from(new Set(sets.map(s => s.targetLanguage))).map(lang => (
                                            <option key={lang} value={lang}>{lang}</option>
                                        ))}
                                    </select>

                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as any)}
                                        className="bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500/50"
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
                                                className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
                                                title="Export Selected / All"
                                            >
                                                <Download size={20} />
                                            </button>
                                            {/* Dropdown for Import/Export */}
                                            <div className="absolute right-0 top-full mt-2 w-48 bg-slate-900 border border-white/10 rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-50">
                                                <button
                                                    onClick={() => handleExport(true)}
                                                    className="w-full text-left px-4 py-3 hover:bg-white/5 text-sm text-slate-300 flex items-center gap-2"
                                                >
                                                    <Download size={14} /> Export Backup
                                                </button>
                                                <button
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="w-full text-left px-4 py-3 hover:bg-white/5 text-sm text-slate-300 flex items-center gap-2 border-t border-white/5"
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
                                <div className="text-center py-20 px-6 border-2 border-dashed border-white/5 rounded-3xl bg-white/[0.02]">
                                    <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Book size={40} className="text-emerald-500" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">Your library is empty</h3>
                                    <p className="text-slate-400 max-w-md mx-auto mb-8">
                                        Get started by importing a study set or letting our AI generate one for you.
                                    </p>
                                    <div className="flex flex-wrap items-center justify-center gap-4">
                                        <Link to="/import?mode=ai" className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-900/20 flex items-center gap-2 transition-transform hover:scale-105">
                                            <Sparkles size={20} /> AI Generator
                                        </Link>
                                        <Link to="/import" className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold border border-white/10 flex items-center gap-2">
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
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                    <AnimatePresence mode="popLayout">
                                        {displayedSets.map((set) => (
                                            <motion.div
                                                key={set.id}
                                                layoutId={set.id}
                                                className={clsx(
                                                    "glass-card p-4 relative group cursor-pointer border-2 transition-all flex flex-col h-full",
                                                    activeSetId === set.id ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-transparent hover:border-white/10',
                                                    selectedSets.has(set.id) ? 'ring-2 ring-blue-500/50 bg-blue-500/5' : ''
                                                )}
                                                onClick={() => handleActivate(set.id)}
                                            >
                                                {/* Selection Checkbox */}
                                                <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={(e) => toggleSelection(e, set.id)}
                                                        className="text-slate-500 hover:text-blue-400 transition-colors"
                                                    >
                                                        {selectedSets.has(set.id) ? <CheckSquare size={18} className="text-blue-400" /> : <Square size={18} />}
                                                    </button>
                                                </div>

                                                <div className="flex justify-between items-start mb-3">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold">
                                                        {set.targetLanguage.substring(0, 2).toUpperCase()}
                                                    </div>
                                                    {activeSetId === set.id && (
                                                        <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                                                            Active
                                                        </div>
                                                    )}
                                                </div>

                                                <h3 className="text-sm font-bold text-white mb-1 line-clamp-2 leading-tight min-h-[2.5em]">{set.title}</h3>

                                                {/* Metadata Tags */}
                                                <div className="flex flex-wrap gap-1 mb-3">
                                                    {set.difficulty && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">
                                                            {set.difficulty}
                                                        </span>
                                                    )}
                                                    {set.vocabulary.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                                                            <List size={8} /> Vocab
                                                        </span>
                                                    )}
                                                    {set.readingSections && set.readingSections.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center gap-1">
                                                            <BookOpen size={8} /> Read
                                                        </span>
                                                    )}
                                                    {set.grammarLessons && set.grammarLessons.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20 flex items-center gap-1">
                                                            <Brain size={8} /> Cheat Codes
                                                        </span>
                                                    )}
                                                    {set.blueprints && set.blueprints.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                                            <GraduationCap size={8} /> Blueprints
                                                        </span>
                                                    )}
                                                    {set.childSetIds && set.childSetIds.length > 0 && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                                                            <Layers size={8} /> Collection
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="mt-auto pt-3 border-t border-white/5 flex items-center gap-2">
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
                                                        className="flex-1 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-white text-xs font-medium transition-colors flex items-center justify-center gap-1"
                                                    >
                                                        <Play size={10} /> Study
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setRenamingSetId(set.id);
                                                            setRenamingTitle(set.title);
                                                        }}
                                                        className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                                                        title="Rename Set"
                                                    >
                                                        <Edit2 size={12} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => handleDelete(e, set.id)}
                                                        className="p-1.5 rounded-md hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                                                        title="Delete Set"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setExportingSet(set);
                                                        }}
                                                        className="p-1.5 rounded-md hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-400 transition-colors"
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
                                <div className="text-center py-20 px-6 border-2 border-dashed border-white/5 rounded-3xl bg-white/[0.02]">
                                    <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Layers size={40} className="text-indigo-500" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">No Collections Found</h3>
                                    <p className="text-slate-400 max-w-md mx-auto">
                                        Select multiple sets from the "Study Sets" tab and click "New Collection" to group them.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                    <AnimatePresence mode="popLayout">
                                        {displayedSets.map((set) => (
                                            <motion.div
                                                key={set.id}
                                                layoutId={set.id}
                                                className={clsx(
                                                    "glass-card p-4 relative group cursor-pointer border-2 transition-all flex flex-col h-full",
                                                    activeSetId === set.id ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-transparent hover:border-white/10'
                                                )}
                                                onClick={() => handleActivate(set.id)}
                                            >
                                                <div className="flex justify-between items-start mb-3">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                                        <Layers size={16} />
                                                    </div>
                                                    {activeSetId === set.id && (
                                                        <div className="flex items-center gap-1 text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                                                            Active
                                                        </div>
                                                    )}
                                                </div>

                                                <h3 className="text-sm font-bold text-white mb-1 line-clamp-2 leading-tight min-h-[2.5em]">{set.title}</h3>

                                                <div className="text-xs text-slate-500 mb-4 flex items-center gap-2">
                                                    <span className="bg-white/5 px-2 py-1 rounded-md border border-white/5 text-slate-400">
                                                        {set.childSetIds?.length || 0} Sets
                                                    </span>
                                                    <span className="text-slate-600">•</span>
                                                    <span>{set.targetLanguage}</span>
                                                </div>

                                                <div className="mt-auto pt-3 border-t border-white/5 flex items-center gap-2">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setRenamingSetId(set.id);
                                                            setRenamingTitle(set.title);
                                                        }}
                                                        className="flex-1 py-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors flex items-center justify-center gap-1 text-xs font-medium"
                                                        title="Rename Collection"
                                                    >
                                                        <Edit2 size={12} /> Rename
                                                    </button>
                                                    <button
                                                        onClick={(e) => handleDelete(e, set.id)}
                                                        className="p-1.5 rounded-md hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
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
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-4">Create Collection</h3>
                        <p className="text-sm text-slate-400 mb-4">
                            Group {selectedSets.size} selected sets into a new folder.
                        </p>
                        <input
                            type="text"
                            placeholder="Collection Name (e.g., German 101)"
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 mb-6"
                            value={newGroupName}
                            onChange={(e) => setNewGroupName(e.target.value)}
                            autoFocus
                        />
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowNameModal(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancel</button>
                            <button onClick={handleCreateGroup} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold">Create</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Rename Modal */}
            <AnimatePresence>
                {renamingSetId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md" onClick={() => setRenamingSetId(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                            onClick={e => e.stopPropagation()}
                            className="w-full max-w-md bg-[#0f172a] border border-white/10 rounded-2xl p-8 shadow-2xl"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                                    <Edit2 size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">Rename Set</h3>
                                    <p className="text-slate-400 text-sm">Update the title of your study set.</p>
                                </div>
                            </div>

                            <input
                                autoFocus
                                type="text"
                                placeholder="Enter new title..."
                                value={renamingTitle}
                                onChange={e => setRenamingTitle(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleRenameSubmit()}
                                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 transition-colors mb-6"
                            />

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setRenamingSetId(null)}
                                    className="px-4 py-2 rounded-lg font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleRenameSubmit}
                                    disabled={!renamingTitle.trim()}
                                    className="px-6 py-2 rounded-lg font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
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
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowWhyExport(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="glass-panel p-8 max-w-md w-full rounded-2xl border border-white/10 shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <HelpCircle className="text-emerald-400" /> Why Export?
                            </h3>
                            <div className="space-y-4 text-slate-300 leading-relaxed">
                                <p>
                                    Your library is currently saved in your <strong>browser's local storage</strong>. This is fast and private, but it has limitations:
                                </p>
                                <ul className="list-disc pl-5 space-y-2 text-sm">
                                    <li>If you <strong>clear your browser cache</strong>, your data will be deleted.</li>
                                    <li>If you use a <strong>different browser</strong>, your data won't be there.</li>
                                </ul>
                                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-sm">
                                    <strong>Recommendation:</strong> Regularly use the "Export All" button to download a backup file. You can use "Restore" to load it back anytime!
                                </div>
                            </div>
                            <button
                                onClick={() => setShowWhyExport(false)}
                                className="mt-6 w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-colors"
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
                    librarySet={{
                        title: exportingSet.title,
                        items: exportingSet.vocabulary.map(v => ({
                            term: v.word,
                            definition: v.translation,
                            exampleSentence: v.exampleSentence,
                            contextNotes: v.contextNotes
                        }))
                    }}
                />
            )}
        </PageLayout >
    );
};

export default Library;
