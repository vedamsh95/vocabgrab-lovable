import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, BookOpen, List, Brain, GraduationCap, Download, Upload, HelpCircle, Play, Book, CheckSquare, Square, Layers, Edit2, Sparkles } from 'lucide-react';
import { getAllSets, getActiveSet, setActiveSetId, deleteStudySet, addStudySet, updateStudySet } from '../../lib/storage';
import type { StudySet } from '../../types/schema';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import Logo from '../Common/Logo';
import HelpButton from '../Common/HelpButton';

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
    const uniqueLanguages = Array.from(new Set(sets.map(s => s.targetLanguage)));

    return (
        <div className="p-6 md:p-8 max-w-[1600px] mx-auto pb-32 relative">
            <header className="mb-0 flex flex-col gap-6">

                {/* Top Row: Brand & Help */}
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                        <Logo size="small" />
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-1">My Library</h1>
                            <p className="text-slate-400 text-sm">Manage your study sets and progress.</p>
                        </div>
                        <HelpButton feature="library" />
                    </div>
                </div>

                {/* Controls Bar: Tabs Left, Actions Right */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 border-b border-white/10 pb-6">

                    {/* Tabs */}
                    <div className="flex bg-white/5 p-1 rounded-xl w-full xl:w-auto">
                        <button
                            onClick={() => setActiveTab('sets')}
                            className={clsx(
                                "flex-1 xl:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                                activeTab === 'sets' ? "bg-white/10 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                            )}
                        >
                            <Book size={16} /> Study Sets
                        </button>
                        <button
                            onClick={() => setActiveTab('collections')}
                            className={clsx(
                                "flex-1 xl:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                                activeTab === 'collections' ? "bg-emerald-500/10 text-emerald-400 shadow-lg shadow-emerald-500/10 border border-emerald-500/20" : "text-slate-500 hover:text-slate-300"
                            )}
                        >
                            <Layers size={16} /> Grouped Study Sets
                        </button>
                    </div>

                    {/* Filters & Actions */}
                    <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">

                        {/* Filters Group */}
                        <div className="flex items-center gap-2 w-full md:w-auto bg-white/5 p-1 rounded-lg">
                            <select
                                value={filterLang}
                                onChange={(e) => setFilterLang(e.target.value)}
                                className="bg-transparent text-slate-300 text-xs font-medium px-3 py-1.5 rounded-md focus:outline-none cursor-pointer hover:bg-white/5"
                            >
                                <option value="all">All Languages</option>
                                {uniqueLanguages.map(lang => (
                                    <option key={lang} value={lang}>{lang}</option>
                                ))}
                            </select>
                            <div className="w-px h-4 bg-white/10" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as any)}
                                className="bg-transparent text-slate-300 text-xs font-medium px-3 py-1.5 rounded-md focus:outline-none cursor-pointer hover:bg-white/5"
                            >
                                <option value="smart">Best Match</option>
                                <option value="date">Newest</option>
                                <option value="lastUsed">Recent</option>
                                <option value="difficulty">Difficulty</option>
                            </select>
                        </div>

                        {/* Actions Group */}
                        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                            {/* Group Action (Visible when selecting) */}
                            <AnimatePresence>
                                {selectedSets.size > 1 && (
                                    <motion.button
                                        initial={{ opacity: 0, scale: 0.9, x: 20 }}
                                        animate={{ opacity: 1, scale: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.9, x: 20 }}
                                        onClick={() => setShowNameModal(true)}
                                        className="btn-primary bg-gradient-to-r from-blue-500 to-indigo-600 border border-blue-400/30 hover:shadow-blue-500/30 text-white font-bold px-4 py-2 rounded-lg flex items-center gap-2 text-sm shadow-xl"
                                    >
                                        <Layers size={16} /> Grouped Study Sets
                                        <span className="bg-black/20 px-1.5 rounded text-[10px]">{selectedSets.size}</span>
                                    </motion.button>
                                )}
                            </AnimatePresence>

                            <Link to="/import" className="btn-secondary bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm whitespace-nowrap">
                                <Plus className="w-4 h-4" />
                                New Set
                            </Link>

                            {/* Overflow Actions */}
                            <div className="flex items-center border-l border-white/10 pl-3 gap-2">
                                <button
                                    onClick={() => handleExport(true)}
                                    className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors"
                                    title="Export Backup"
                                >
                                    <Download size={16} />
                                </button>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors"
                                    title="Restore Backup"
                                >
                                    <Upload size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Inputs */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleRestore}
                accept=".json"
                className="hidden"
            />

            {/* Naming Modal */}
            <AnimatePresence>
                {showNameModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md" onClick={() => setShowNameModal(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                            onClick={e => e.stopPropagation()}
                            className="w-full max-w-md bg-[#0f172a] border border-white/10 rounded-2xl p-8 shadow-2xl"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                                    <Layers size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">Name Your Collection</h3>
                                    <p className="text-slate-400 text-sm">Group {selectedSets.size} sets together.</p>
                                </div>
                            </div>

                            <input
                                autoFocus
                                type="text"
                                placeholder="e.g., 'Semester 1', 'Travel Basics'..."
                                value={newGroupName}
                                onChange={e => setNewGroupName(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleCreateGroup()}
                                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition-colors mb-6"
                            />

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setShowNameModal(false)}
                                    className="px-4 py-2 rounded-lg font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateGroup}
                                    disabled={!newGroupName.trim()}
                                    className="px-6 py-2 rounded-lg font-bold bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    Create Collection
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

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

            {/* Empty States */}
            {sets.length === 0 ? (
                // GLOBAL EMPTY STATE
                <div className="flex flex-col items-center justify-center text-center p-12 bg-transparent">
                    <div className="max-w-2xl animate-in fade-in zoom-in duration-700">
                        <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-blue-500/20 shadow-2xl shadow-blue-500/20">
                            <Book size={48} className="text-blue-400" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-white mb-6">
                            Your Knowledge Base
                        </h1>
                        <p className="text-xl text-slate-400 mb-10 leading-relaxed">
                            This is where your journey begins. Create study sets, organize them into collections, and track your mastery.
                        </p>
                        <div className="flex justify-center gap-4">
                            <Link to="/import" className="px-8 py-4 bg-blue-500 hover:bg-blue-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-500/20 transition-all hover:scale-105 flex items-center gap-2">
                                <Sparkles size={20} /> Create First Set
                            </Link>
                        </div>
                    </div>
                </div>
            ) : displayedSets.length === 0 && activeTab === 'collections' ? (
                // COLLECTIONS EMPTY STATE
                <div className="glass-panel p-12 text-center rounded-2xl border-dashed border-2 border-white/10 mt-8 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4 text-emerald-400">
                        <Layers className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Master the Chaos</h3>
                    <p className="text-slate-400 mb-8 max-w-md mx-auto leading-relaxed">
                        Collections help you organize multiple Study Sets into a single curriculum. Ideally for grouping related topics (e.g., "Food", "Travel", "Numbers") into a "Semester".
                    </p>
                    <div className="bg-white/5 p-6 rounded-xl border border-white/5 text-left max-w-sm mx-auto">
                        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3">How to create one:</h4>
                        <ol className="space-y-3 text-sm text-slate-400">
                            <li className="flex gap-2">
                                <span className="bg-white/10 w-5 h-5 rounded flex items-center justify-center text-xs font-bold text-white shrink-0">1</span>
                                Go to the <strong className="text-slate-300">Study Sets</strong> tab.
                            </li>
                            <li className="flex gap-2">
                                <span className="bg-white/10 w-5 h-5 rounded flex items-center justify-center text-xs font-bold text-white shrink-0">2</span>
                                Use the checkboxes <Square size={12} className="inline mx-1" /> to select 2 or more sets.
                            </li>
                            <li className="flex gap-2">
                                <span className="bg-white/10 w-5 h-5 rounded flex items-center justify-center text-xs font-bold text-white shrink-0">3</span>
                                Click the <strong className="text-blue-400">Grouped Study Sets</strong> button that appears!
                            </li>
                        </ol>
                    </div>
                </div>
            ) : displayedSets.length === 0 && activeTab === 'sets' ? (
                // SETS EMPTY STATE (Filtered)
                <div className="text-center py-20 opacity-50">
                    <p>No study sets found matching your filters.</p>
                </div>
            ) : (
                // GRID CONTENT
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
                                            // Priority 3: Vocabulary (Bloom Scroll / Learning)
                                            else if (set.vocabulary && set.vocabulary.length > 0) {
                                                navigate('/bloom-scroll');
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
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div >
    );
};

export default Library;
