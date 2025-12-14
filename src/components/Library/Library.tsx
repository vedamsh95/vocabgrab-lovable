import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Book, Trash2, Play, Plus, Download, Upload, HelpCircle, CheckSquare, Square, BookOpen, List, GraduationCap } from 'lucide-react';
import { getAllSets, getActiveSet, setActiveSetId, deleteStudySet, addStudySet } from '../../lib/storage';
import type { StudySet } from '../../types/schema';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import Logo from '../Common/Logo';
import HelpButton from '../Common/HelpButton';

const Library: React.FC = () => {
    const [sets, setSets] = useState<StudySet[]>([]);
    const [activeSetId, setActiveSetIdState] = useState<string | null>(null);
    const [selectedSets, setSelectedSets] = useState<Set<string>>(new Set());
    const [showWhyExport, setShowWhyExport] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();

    // Nested Set State
    const [showNestedModal, setShowNestedModal] = useState(false);
    const [nestedSetName, setNestedSetName] = useState('');
    const [errorModal, setErrorModal] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

    const [sortBy, setSortBy] = useState<'smart' | 'date' | 'lastUsed' | 'difficulty' | 'type'>('smart');
    const [filterLang, setFilterLang] = useState<string>('all');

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
        if (confirm('Are you sure you want to delete this study set?')) {
            deleteStudySet(id);
            loadData();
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

    const handleCreateNestedSet = () => {
        if (!nestedSetName.trim()) return;
        if (selectedSets.size < 2) return;

        // Determine target language from the first selected set (assuming all must match or we pick one)
        // For mixed languages, we might pick the majority or just the first. simpler: first.
        const firstSetId = Array.from(selectedSets)[0];
        const firstSet = sets.find(s => s.id === firstSetId);

        // Validation: Ensure all selected sets have the same language if strict, 
        // or just let it be mixed (Polyglot mode?). User didn't specify. 
        // Let's assume safely they should be same language for Vocab Table to make sense, 
        // but for "Polyglot Hacker" maybe mixed is cool? 
        // Let's use the first set's language as the "primary".

        const newSet: StudySet = {
            id: crypto.randomUUID(),
            title: nestedSetName,
            targetLanguage: firstSet?.targetLanguage || 'Mixed',
            difficulty: 'Mixed',
            childSetIds: Array.from(selectedSets),
            createdAt: new Date().toISOString(),
            lastUsed: new Date().toISOString(),
            vocabulary: [], // Content is merged dynamically at runtime
            flashcards: [],
            exercises: { fillInBlanks: [], multipleChoice: [] }
        };

        addStudySet(newSet);
        setSelectedSets(new Set()); // Clear selection
        setNestedSetName('');
        setShowNestedModal(false);
        loadData();
    };

    const getSetType = (s: StudySet) => {
        if (s.lessons && s.lessons.length > 0) return 'lessons';
        if (s.grammarLessons && s.grammarLessons.length > 0) return 'grammar';
        if (s.readingSections && s.readingSections.length > 0) return 'reading';
        return 'vocabulary'; // Default
    };

    const validateAndOpenNestedModal = () => {
        const selectedList = sets.filter(s => selectedSets.has(s.id));
        if (selectedList.length < 2) return;

        const firstType = getSetType(selectedList[0]);
        const allSameType = selectedList.every(s => getSetType(s) === firstType);

        if (!allSameType) {
            setErrorModal({
                show: true,
                message: `You can only group sets of the same content type.\n\nYou selected mixed types (e.g., Vocabulary and Reading). Please select only one type at a time.`
            });
            return;
        }

        setShowNestedModal(true);
    };

    // --- Sorting & Filtering Logic ---
    const getFilteredAndSortedSets = () => {
        let processed = [...sets];

        // Filter
        if (filterLang !== 'all') {
            processed = processed.filter(s => s.targetLanguage === filterLang);
        }

        // Sort
        processed.sort((a, b) => {
            switch (sortBy) {
                case 'date':
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'lastUsed':
                    const timeA = a.lastUsed ? new Date(a.lastUsed).getTime() : 0;
                    const timeB = b.lastUsed ? new Date(b.lastUsed).getTime() : 0;
                    return timeB - timeA;
                case 'difficulty':
                    // Simple alphabetical sort for difficulty for now, can be enhanced
                    return (a.difficulty || '').localeCompare(b.difficulty || '');
                case 'type':
                    // Priority: Lessons (4) > Grammar (3) > Reading (2) > Vocab (1)
                    const getTypeScore = (s: StudySet) => {
                        if (s.lessons && s.lessons.length > 0) return 4;
                        if (s.grammarLessons && s.grammarLessons.length > 0) return 3;
                        if (s.readingSections && s.readingSections.length > 0) return 2;
                        return 1; // Default to vocab
                    };
                    return getTypeScore(b) - getTypeScore(a);
                case 'smart':
                default:
                    // Smart Sort: Group by Language, then by Last Used
                    if (a.targetLanguage !== b.targetLanguage) {
                        return a.targetLanguage.localeCompare(b.targetLanguage);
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
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div className="flex items-center gap-4">
                    <Logo size="small" />
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">My Library</h1>
                        <p className="text-slate-400">Manage your study sets and progress.</p>
                    </div>
                    <HelpButton feature="library" />
                </div>
                <div className="flex flex-col items-end gap-3">
                    {/* Controls Row */}
                    <div className="flex items-center gap-2">
                        {/* Language Filter */}
                        <select
                            value={filterLang}
                            onChange={(e) => setFilterLang(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                        >
                            <option value="all">All Languages</option>
                            {uniqueLanguages.map(lang => (
                                <option key={lang} value={lang}>{lang}</option>
                            ))}
                        </select>

                        {/* Sort Dropdown */}
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                        >
                            <option value="smart">✨ Smart Sort</option>
                            <option value="date">📅 Date Added</option>
                            <option value="lastUsed">⏱️ Last Used</option>
                            <option value="difficulty">📊 Difficulty</option>
                            <option value="type">📂 Content Type</option>
                        </select>

                        <Link to="/import" className="btn-primary px-4 py-2 flex items-center gap-2 text-sm ml-2">
                            <Plus className="w-4 h-4" />
                            New Set
                        </Link>
                    </div>

                    {/* Secondary Actions */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handleExport(true)}
                            className="text-xs text-slate-500 hover:text-white transition-colors flex items-center gap-1"
                            title="Export all sets"
                        >
                            <Download className="w-3 h-3" /> Export All
                        </button>
                        {selectedSets.size > 0 && (
                            <button
                                onClick={() => handleExport(false)}
                                className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
                            >
                                <Download className="w-3 h-3" /> Export Selected ({selectedSets.size})
                            </button>
                        )}
                        {selectedSets.size > 1 && (
                            <button
                                onClick={validateAndOpenNestedModal}
                                className="text-xs text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1 font-bold"
                            >
                                <List className="w-3 h-3" /> Group as Nested Set
                            </button>
                        )}
                        <span className="text-slate-700">|</span>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs text-slate-500 hover:text-white transition-colors flex items-center gap-1"
                        >
                            <Upload className="w-3 h-3" /> Restore
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleRestore}
                            accept=".json"
                            className="hidden"
                        />
                    </div>
                </div>
            </header>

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

            {/* Nested Set Creation Modal */}
            <AnimatePresence>
                {showNestedModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowNestedModal(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="glass-panel p-6 max-w-sm w-full rounded-2xl border border-white/10 shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <h3 className="text-xl font-bold text-white mb-4">Create Nested Set</h3>
                            <p className="text-slate-400 text-sm mb-4">
                                Combine {selectedSets.size} sets into one view. The content will be merged dynamically.
                            </p>

                            <input
                                type="text"
                                value={nestedSetName}
                                onChange={(e) => setNestedSetName(e.target.value)}
                                placeholder="Set Name (e.g., 'German Master Review')"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white mb-4 focus:outline-none focus:border-emerald-500"
                                autoFocus
                            />

                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => setShowNestedModal(false)}
                                    className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateNestedSet}
                                    disabled={!nestedSetName.trim()}
                                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Create Set
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Error / Validation Modal */}
            <AnimatePresence>
                {errorModal.show && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setErrorModal({ show: false, message: '' })}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="glass-panel p-6 max-w-sm w-full rounded-2xl border border-red-500/20 shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-4 mx-auto border border-red-500/20">
                                <HelpCircle className="w-6 h-6 text-red-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2 text-center">Cannot Group Sets</h3>
                            <p className="text-slate-300 text-sm mb-6 text-center whitespace-pre-wrap">
                                {errorModal.message}
                            </p>
                            <button
                                onClick={() => setErrorModal({ show: false, message: '' })}
                                className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition-colors"
                            >
                                Close
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {sets.length === 0 ? (
                <div className="glass-panel p-12 text-center rounded-2xl border-dashed border-2 border-white/10">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <Book className="w-8 h-8 text-slate-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Your library is empty</h3>
                    <p className="text-slate-400 mb-6">Import your first study set to get started.</p>
                    <Link to="/import" className="text-emerald-400 hover:text-emerald-300 font-medium">
                        Go to Import Studio &rarr;
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {displayedSets.map((set) => (
                        <motion.div
                            key={set.id}
                            layoutId={set.id}
                            className={clsx(
                                "glass-card p-4 relative group cursor-pointer border-2 transition-all flex flex-col h-full",
                                activeSetId === set.id ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-transparent hover:border-white/10',
                                selectedSets.has(set.id) ? 'ring-2 ring-emerald-500/30' : ''
                            )}
                            onClick={() => handleActivate(set.id)}
                        >
                            <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => toggleSelection(e, set.id)}
                                    className="text-slate-500 hover:text-emerald-400 transition-colors"
                                >
                                    {selectedSets.has(set.id) ? <CheckSquare size={16} className="text-emerald-400" /> : <Square size={16} />}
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
                                {set.lessons && set.lessons.length > 0 && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                        <GraduationCap size={8} /> Lessons
                                    </span>
                                )}
                            </div>

                            <div className="mt-auto pt-3 border-t border-white/5 flex items-center gap-2">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleActivate(set.id);
                                        if (set.lessons && set.lessons.length > 0) {
                                            navigate('/lessons');
                                        } else if (set.grammarLessons && set.grammarLessons.length > 0) {
                                            navigate('/grammar');
                                        } else {
                                            navigate('/dashboard');
                                        }
                                    }}
                                    className="flex-1 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-white text-xs font-medium transition-colors flex items-center justify-center gap-1"
                                >
                                    <Play size={10} /> Study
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
                </div>
            )}
        </div>
    );
};

export default Library;
