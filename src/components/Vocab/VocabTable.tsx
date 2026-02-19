import React, { useState, useEffect } from 'react';
import { Volume2, ChevronDown, ArrowLeft, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getActiveSet } from '../../lib/storage';
import { supabase } from '../../lib/auth';
import { clsx } from 'clsx';
import { Logo } from '../Common/Logo';
import HelpButton from '../Common/HelpButton';
import { useTTS } from '../../hooks/useTTS';
import MorphologyViewer from '../Grammar/MorphologyViewer';

import type { StudySet } from '../../types/schema';

// Extracted Detail View for reuse in both Mobile (Inline) and Desktop (Side Panel)
const VocabDetailView = ({ item }: { item: any }) => (
    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
        {/* Example */}
        <div className="p-5 rounded-2xl bg-bg-surface border border-border-default shadow-sm">
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                <Sparkles size={14} /> Usage
            </h4>
            <p className="text-lg text-text-primary italic font-serif leading-relaxed">"{item.exampleSentence}"</p>
            {item.pronunciation && (
                <div className="mt-4 pt-4 border-t border-border-subtle flex items-center gap-2">
                    <span className="text-xs font-bold text-text-muted uppercase">IPA</span>
                    <span className="font-mono text-primary-light">/{item.pronunciation}/</span>
                </div>
            )}
        </div>

        {/* Etymology & Mnemonics Grid */}
        {(item.etymology || item.mnemonic) && (
            <div className="grid grid-cols-1 gap-4">
                {item.etymology && (
                    <div className="p-5 rounded-2xl bg-info/10 border border-info/20">
                        <h4 className="text-xs font-bold text-info uppercase tracking-wider mb-2">Etymology</h4>
                        <p className="text-sm text-text-secondary leading-relaxed">{item.etymology}</p>
                    </div>
                )}
                {item.mnemonic && (
                    <div className="p-5 rounded-2xl bg-warning/10 border border-warning/20">
                        <h4 className="text-xs font-bold text-warning uppercase tracking-wider mb-2">Memory Hack</h4>
                        <p className="text-sm text-text-secondary leading-relaxed">{item.mnemonic}</p>
                    </div>
                )}
            </div>
        )}

        {/* Morphology */}
        {item.morphology && (
            <div className="p-5 rounded-2xl bg-accent/10 border border-accent/20">
                <h4 className="text-xs font-bold text-accent uppercase tracking-wider mb-4">Morphology</h4>
                <MorphologyViewer segments={item.morphology} />
            </div>
        )}

        {/* Notes */}
        {(item.contextNotes || item.grammarTip) && (
            <div className="space-y-4">
                {item.contextNotes && (
                    <div className="p-5 rounded-2xl bg-bg-elevated border border-border-default">
                        <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Context</h4>
                        <p className="text-sm text-text-secondary">{item.contextNotes}</p>
                    </div>
                )}
                {item.grammarTip && (
                    <div className="p-5 rounded-2xl bg-primary/5 border border-primary/10">
                        <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Grammar Note</h4>
                        <p className="text-sm text-text-secondary">{item.grammarTip}</p>
                    </div>
                )}
            </div>
        )}
    </div>
);

const VocabTable: React.FC<{ embedded?: boolean; activeSet?: StudySet }> = ({ embedded, activeSet: propSet }) => {
    const [userId, setUserId] = useState<string | undefined>();
    const [selectedWordIndex, setSelectedWordIndex] = useState<number | null>(null);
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



    // Card Component
    const VocabCard = ({ item, index }: { item: any, index: number }) => {
        const isSelected = selectedWordIndex === index;

        return (
            <div
                className={clsx(
                    "group relative flex flex-col p-4 bg-bg-elevated/50 border border-border-default rounded-2xl transition-all duration-300",
                    isSelected ? "ring-2 ring-primary/20 bg-bg-elevated shadow-lg z-10" : "hover:bg-bg-elevated cursor-pointer active:scale-[0.98]",
                    isSelected && "border-primary/50" // Highligh border on desktop
                )}
                onClick={() => setSelectedWordIndex(isSelected ? null : index)} // Mobile toggle
            >
                {/* Header Row */}
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={(e) => handleSpeak(item.word, e)}
                            className={clsx(
                                "p-3 rounded-full transition-colors shrink-0",
                                isSelected ? "bg-primary text-white shadow-md" : "bg-primary/10 text-primary hover:bg-primary/20"
                            )}
                        >
                            <Volume2 size={20} />
                        </button>
                        <div>
                            <h3 className={clsx("text-lg font-bold transition-colors", isSelected ? "text-primary" : "text-text-primary")}>
                                {item.word}
                            </h3>
                            <p className="text-sm text-text-muted">{item.translation}</p>
                        </div>
                    </div>
                    {/* Only show Chevron on Mobile */}
                    <div className={clsx("md:hidden text-text-disabled transition-transform duration-300", isSelected && "rotate-180 text-primary")}>
                        <ChevronDown size={20} />
                    </div>
                    {/* Desktop Arrow Indicator */}
                    {isSelected && (
                        <div className="hidden md:block text-primary animate-in fade-in slide-in-from-left-2">
                            <Sparkles size={16} />
                        </div>
                    )}
                </div>

                {/* Mobile Inline Content */}
                {isSelected && (
                    <div className="md:hidden mt-4 pt-4 border-t border-border-default" onClick={e => e.stopPropagation()}>
                        <VocabDetailView item={item} />
                    </div>
                )}
            </div>
        );
    };



    return (
        <div className={clsx("min-h-screen", embedded ? "p-4 pb-24" : "p-6 pb-24 md:p-12 max-w-7xl mx-auto")}>
            {/* Header / Search */}
            <div className="sticky top-0 z-30 bg-bg-base/95 backdrop-blur-xl py-4 -mx-4 px-4 mb-8 border-b border-border-custom md:static md:bg-transparent md:border-none md:p-0 md:m-0">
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
                        className="w-full pl-12 pr-4 py-3 bg-bg-elevated border-none rounded-2xl text-text-primary placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-primary/50 outline-none text-base shadow-sm"
                    />
                </div>
            </div>

            {!embedded && (
                <div className="hidden md:flex mb-8 flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Logo iconClassName="w-6 h-6" />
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

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-hidden rounded-3xl border border-border-default bg-bg-surface shadow-sm mb-8 transition-all">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-bg-elevated border-b border-border-default text-xs font-bold uppercase tracking-wider text-text-muted">
                            <th className="p-5">Word</th>
                            <th className="p-5">Translation</th>
                            <th className="p-5">Pronunciation</th>
                            <th className="p-5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border-default">
                        {currentItems.map((item, index) => {
                            const isExpanded = selectedWordIndex === index;
                            return (
                                <React.Fragment key={index}>
                                    <tr
                                        onClick={() => setSelectedWordIndex(isExpanded ? null : index)}
                                        className={clsx(
                                            "cursor-pointer transition-colors hover:bg-bg-elevated/50 group",
                                            isExpanded ? "bg-bg-elevated/80" : "bg-transparent"
                                        )}
                                    >
                                        <td className="p-5">
                                            <span className={clsx("font-bold text-lg transition-colors", isExpanded ? "text-primary" : "text-text-primary")}>
                                                {item.word}
                                            </span>
                                        </td>
                                        <td className="p-5 text-base text-text-secondary">{item.translation}</td>
                                        <td className="p-5 font-mono text-sm text-text-muted">
                                            {item.pronunciation ? (
                                                <span className="bg-bg-elevated px-2 py-1 rounded-md">/{item.pronunciation}/</span>
                                            ) : (
                                                <span className="opacity-30">-</span>
                                            )}
                                        </td>
                                        <td className="p-5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={(e) => handleSpeak(item.word, e)}
                                                    className="p-2.5 rounded-full hover:bg-primary/10 text-text-muted hover:text-primary transition-all active:scale-95"
                                                    title="Listen"
                                                >
                                                    <Volume2 size={18} />
                                                </button>
                                                <div className={clsx("transition-transform duration-300 text-text-disabled", isExpanded ? "rotate-180 text-primary" : "group-hover:text-text-muted")}>
                                                    <ChevronDown size={18} />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                    {isExpanded && (
                                        <tr className="bg-bg-elevated/30 animate-in fade-in duration-200">
                                            <td colSpan={4} className="p-0 border-b border-border-default shadow-inner">
                                                <div className="p-8 max-w-4xl mx-auto">
                                                    <VocabDetailView item={item} />
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden flex flex-col gap-3">
                {currentItems.map((item, index) => (
                    <VocabCard key={index} item={item} index={index} />
                ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8 pb-8">
                    <button
                        onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        disabled={currentPage === 1}
                        className="p-3 rounded-xl bg-bg-elevated disabled:opacity-50 hover:bg-bg-elevated-hover transition-colors"
                    >
                        <ChevronDown className="w-5 h-5 rotate-90" />
                    </button>
                    <span className="text-text-muted font-medium">Page {currentPage} / {totalPages}</span>
                    <button
                        onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        disabled={currentPage === totalPages}
                        className="p-3 rounded-xl bg-bg-elevated disabled:opacity-50 hover:bg-bg-elevated-hover transition-colors"
                    >
                        <ChevronDown className="w-5 h-5 -rotate-90" />
                    </button>
                </div>
            )}

            {/* Empty State */}
            {filteredVocab.length === 0 && (
                <div className="flex flex-col items-center justify-center text-center p-12">
                    <p className="text-text-muted">No words found for "{searchTerm}"</p>
                </div>
            )}
        </div>
    );
};

export default VocabTable;
