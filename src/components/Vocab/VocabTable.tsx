import React, { useState, useEffect } from 'react';
import { Volume2, ChevronDown, ArrowLeft, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getActiveSet } from '../../lib/storage';
import { supabase } from '../../lib/auth';
import { clsx } from 'clsx';
import Logo from '../Common/Logo';
import HelpButton from '../Common/HelpButton';
import { useTTS } from '../../hooks/useTTS';
import MorphologyViewer from '../Grammar/MorphologyViewer';

import type { StudySet } from '../../types/schema';

const VocabTable: React.FC<{ embedded?: boolean; activeSet?: StudySet }> = ({ embedded, activeSet: propSet }) => {
    const [userId, setUserId] = useState<string | undefined>();
    const [selectedWordIndex, setSelectedWordIndex] = useState<number | null>(null); // Changed from expandedRow
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 25;

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            if (data.user) setUserId(data.user.id);
        });
    }, []);

    const activeSet = propSet || (userId ? getActiveSet(userId) : null);

    if (!activeSet) {
        return (
            <div className="p-10 text-center">
                <h2 className="text-xl font-bold text-text-primary">No Study Set Selected</h2>
                <Link to="/import" className="text-primary hover:underline">Import a set first</Link>
            </div>
        );
    }

    const { speak } = useTTS();

    const handleSpeak = (text: string, e: React.MouseEvent) => {
        e.stopPropagation();
        speak(text, activeSet?.targetLanguage);
    };

    const vocabList = activeSet.vocabulary || [];
    const filteredVocab = vocabList.filter(item =>
        (item.word || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.translation || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredVocab.length / itemsPerPage);
    const currentItems = filteredVocab.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // Mobile Card Component
    const VocabCard = ({ item, index }: { item: any, index: number }) => (
        <div
            onClick={() => setSelectedWordIndex(index)}
            className="group relative flex items-center justify-between p-4 bg-bg-elevated/50 hover:bg-bg-elevated border border-border-default rounded-2xl cursor-pointer active:scale-[0.98] transition-all"
        >
            <div className="flex items-center gap-4">
                <button
                    onClick={(e) => handleSpeak(item.word, e)}
                    className="p-3 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors shrink-0"
                >
                    <Volume2 size={20} />
                </button>
                <div>
                    <h3 className="text-lg font-bold text-text-primary">{item.word}</h3>
                    <p className="text-sm text-text-muted">{item.translation}</p>
                </div>
            </div>
            <div className="text-text-disabled group-hover:text-primary transition-colors">
                {/* Visual indicator for 'more info' */}
                <div className="w-1.5 h-1.5 rounded-full bg-current opacity-50" />
            </div>
        </div>
    );

    const selectedItem = selectedWordIndex !== null ? currentItems[selectedWordIndex] : null;

    return (
        <div className={clsx("min-h-screen", embedded ? "p-4 pb-24" : "p-6 pb-24 md:p-12 max-w-6xl mx-auto")}>
            {/* Header / Search */}
            <div className="sticky top-0 z-30 bg-bg-base/95 backdrop-blur-xl py-4 -mx-4 px-4 mb-4 border-b border-border-custom md:static md:bg-transparent md:border-none md:p-0 md:m-0">
                <div className="flex items-center gap-3 mb-4 md:hidden">
                    <Link to="/dashboard" className="p-2 -ml-2 text-text-muted hover:text-text-primary"><ArrowLeft /></Link>
                    <h1 className="text-lg font-bold truncate">{activeSet.title}</h1>
                </div>

                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                    <input
                        type="text"
                        placeholder="Search words..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="w-full pl-12 pr-4 py-3 bg-bg-elevated border-none rounded-2xl text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-primary/50 outline-none text-base shadow-sm"
                    />
                </div>
            </div>

            {!embedded && (
                <div className="hidden md:flex mb-8 flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Logo size="small" />
                        <Link to="/dashboard" className="p-2 bg-bg-elevated rounded-full hover:bg-bg-elevated-hover transition-colors">
                            <ArrowLeft className="w-5 h-5 text-text-muted" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-text-primary">{activeSet.title}</h1>
                            <p className="text-text-muted">Vocabulary List • {activeSet.vocabulary?.length || 0} words</p>
                        </div>
                        <HelpButton feature="vocab" />
                    </div>
                </div>
            )}

            {/* List View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {currentItems.map((item, index) => (
                    <VocabCard key={index} item={item} index={index} />
                ))}
            </div>

            {/* Empty State */}
            {filteredVocab.length === 0 && (
                <div className="flex flex-col items-center justify-center text-center p-12">
                    <div className="w-20 h-20 bg-bg-elevated rounded-full flex items-center justify-center mb-4">
                        <Search size={32} className="text-text-muted" />
                    </div>
                    <p className="text-text-muted">No words found for "{searchTerm}"</p>
                </div>
            )}

            {/* Full Screen Detail Modal (Mobile Native Style) */}
            {selectedItem && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6 bg-bg-overlay backdrop-blur-sm" onClick={() => setSelectedWordIndex(null)}>
                    <div
                        className="w-full h-[85vh] sm:h-auto sm:max-w-2xl bg-bg-surface border-t sm:border border-border-default rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-300"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-border-subtle bg-bg-surface sticky top-0 z-10">
                            <div className="flex-1">
                                <h2 className="text-2xl font-black text-text-primary">{selectedItem.word}</h2>
                                <p className="text-lg text-text-secondary">{selectedItem.translation}</p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={(e) => handleSpeak(selectedItem.word, e)}
                                    className="p-3 rounded-full bg-primary text-white hover:bg-primary-hover shadow-lg shadow-primary/20 active:scale-95 transition-all"
                                >
                                    <Volume2 size={24} />
                                </button>
                                <button
                                    onClick={() => setSelectedWordIndex(null)}
                                    className="p-3 rounded-full bg-bg-elevated text-text-muted hover:text-text-primary transition-colors"
                                >
                                    <ChevronDown size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Modal Content - Scrollable */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-bg-base/50">

                            {/* Example Section */}
                            <div className="p-5 rounded-2xl bg-bg-surface border border-border-default shadow-sm">
                                <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                                    <Sparkles size={14} /> Usage
                                </h4>
                                <p className="text-lg text-text-primary italic font-serif leading-relaxed">"{selectedItem.exampleSentence}"</p>
                                {selectedItem.pronunciation && (
                                    <div className="mt-4 pt-4 border-t border-border-subtle flex items-center gap-2">
                                        <span className="text-xs font-bold text-text-muted uppercase">IPA</span>
                                        <span className="font-mono text-primary-light">/{selectedItem.pronunciation}/</span>
                                    </div>
                                )}
                            </div>

                            {/* Deep Dive Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {selectedItem.etymology && (
                                    <div className="p-5 rounded-2xl bg-info/10 border border-info/20">
                                        <h4 className="text-xs font-bold text-info uppercase tracking-wider mb-2">Etymology</h4>
                                        <p className="text-sm text-text-secondary leading-relaxed">{selectedItem.etymology}</p>
                                    </div>
                                )}
                                {selectedItem.mnemonic && (
                                    <div className="p-5 rounded-2xl bg-warning/10 border border-warning/20">
                                        <h4 className="text-xs font-bold text-warning uppercase tracking-wider mb-2">Memory Hack</h4>
                                        <p className="text-sm text-text-secondary leading-relaxed">{selectedItem.mnemonic}</p>
                                    </div>
                                )}
                            </div>

                            {/* Morphology - Full Width */}
                            {selectedItem.morphology && (
                                <div className="p-5 rounded-2xl bg-accent/10 border border-accent/20">
                                    <h4 className="text-xs font-bold text-accent uppercase tracking-wider mb-4">Morphology</h4>
                                    <MorphologyViewer segments={selectedItem.morphology} />
                                </div>
                            )}

                            {/* Context/Grammar */}
                            {(selectedItem.contextNotes || selectedItem.grammarTip) && (
                                <div className="space-y-4">
                                    {selectedItem.contextNotes && (
                                        <div className="p-5 rounded-2xl bg-bg-elevated border border-border-default">
                                            <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Context</h4>
                                            <p className="text-sm text-text-secondary">{selectedItem.contextNotes}</p>
                                        </div>
                                    )}
                                    {selectedItem.grammarTip && (
                                        <div className="p-5 rounded-2xl bg-primary/5 border border-primary/10">
                                            <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Grammar Note</h4>
                                            <p className="text-sm text-text-secondary">{selectedItem.grammarTip}</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Bottom Spacer */}
                            <div className="h-12" />
                        </div>
                    </div>
                </div>
            )}

            {/* Pagination Controls - Keeping simple for now */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8 pb-8">
                    <button
                        onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        disabled={currentPage === 1}
                        className="p-3 rounded-xl bg-bg-elevated disabled:opacity-50"
                    >
                        <ChevronDown className="w-5 h-5 rotate-90" />
                    </button>
                    <span className="text-text-muted font-medium">Page {currentPage} / {totalPages}</span>
                    <button
                        onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        disabled={currentPage === totalPages}
                        className="p-3 rounded-xl bg-bg-elevated disabled:opacity-50"
                    >
                        <ChevronDown className="w-5 h-5 -rotate-90" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default VocabTable;
