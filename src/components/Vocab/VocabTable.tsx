import React, { useState, useEffect } from 'react';
import { Volume2, ChevronDown, ChevronUp, ArrowLeft, Search, Sparkles } from 'lucide-react';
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
    const [expandedRow, setExpandedRow] = useState<number | null>(null);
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

    const toggleRow = (index: number) => {
        setExpandedRow(expandedRow === index ? null : index);
    };

    const vocabList = activeSet.vocabulary || [];
    const filteredVocab = vocabList.filter(item =>
        (item.word || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.translation || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredVocab.length / itemsPerPage);
    const currentItems = filteredVocab.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <div className={clsx("min-h-screen", embedded ? "p-0 max-w-none" : "p-6 md:p-12 max-w-6xl mx-auto")}>
            {!embedded && (
                <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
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

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                        <input
                            type="text"
                            placeholder="Search words..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1); // Reset to page 1 on search
                            }}
                            className="pl-10 pr-4 py-2 bg-bg-elevated border border-border-default rounded-xl text-text-primary focus:ring-2 focus:ring-primary/50 focus:border-transparent outline-none w-full md:w-64 transition-all"
                        />
                    </div>
                </div>
            )}

            {/* In embedded mode, we still need the search bar, but maybe styled differently or placed in the Unified Header?
                Actually, VocabularyStudio doesn't have a search bar in the header.
                So `embedded` mode SHOULD render the search bar, but maybe purely as a toolbar.
             */}
            {embedded && (
                <div className="mb-6 flex justify-end">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                        <input
                            type="text"
                            placeholder="Search words..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="pl-10 pr-4 py-2 bg-bg-elevated border border-border-default rounded-xl text-text-primary focus:ring-2 focus:ring-primary/50 focus:border-transparent outline-none w-full transition-all"
                        />
                    </div>
                </div>
            )}

            <div className="glass-panel rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-border-default bg-bg-elevated/50">
                                <th className="p-4 font-semibold text-text-muted text-sm uppercase tracking-wider">Word</th>
                                <th className="p-4 font-semibold text-text-muted text-sm uppercase tracking-wider">Translation</th>
                                <th className="p-4 font-semibold text-text-muted text-sm uppercase tracking-wider hidden md:table-cell">Example</th>
                                <th className="p-4 font-semibold text-text-muted text-sm uppercase tracking-wider hidden lg:table-cell">Morphology</th>
                                <th className="p-4 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border-subtle">
                            {currentItems.map((item, index) => (
                                <React.Fragment key={index}>
                                    <tr
                                        onClick={() => toggleRow(index)}
                                        className={clsx(
                                            "cursor-pointer transition-colors hover:bg-bg-elevated/50",
                                            expandedRow === index ? "bg-bg-elevated/50" : ""
                                        )}
                                    >
                                        <td className="p-4 font-medium text-text-primary flex items-center gap-3">
                                            <button
                                                onClick={(e) => handleSpeak(item.word, e)}
                                                className="p-2 rounded-full bg-bg-elevated hover:bg-primary/20 text-text-muted hover:text-primary transition-colors"
                                                title="Listen"
                                            >
                                                <Volume2 className="w-4 h-4" />
                                            </button>
                                            <span className="text-lg">{item.word}</span>
                                        </td>
                                        <td className="p-4 text-text-secondary">{item.translation}</td>
                                        <td className="p-4 text-text-muted hidden md:table-cell truncate max-w-xs">
                                            {item.exampleSentence}
                                        </td>
                                        <td className="p-4 text-text-muted hidden lg:table-cell">
                                            {item.morphology ? (
                                                <div className="flex gap-1">
                                                    {item.morphology.map((m, i) => (
                                                        <span key={i} className={clsx(
                                                            "text-xs px-1.5 py-0.5 rounded",
                                                            m.type === 'root' ? "bg-primary/20 text-primary" : "bg-info/20 text-info"
                                                        )}>
                                                            {m.segment}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-text-disabled text-xs italic">No data</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-text-muted">
                                            {expandedRow === index ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                        </td>
                                    </tr>

                                    {expandedRow === index && (
                                        <tr className="bg-bg-surface/50 shadow-inner">
                                            <td colSpan={4} className="p-4 md:p-6">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div className="p-4 rounded-xl bg-bg-elevated border border-border-default space-y-4">
                                                        <div>
                                                            <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Example Sentence</h4>
                                                            <p className="text-text-secondary italic">"{item.exampleSentence}"</p>
                                                        </div>

                                                        {item.pronunciation && (
                                                            <div className="pt-4 border-t border-border-default">
                                                                <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Pronunciation</h4>
                                                                <p className="font-mono text-primary-light">/{item.pronunciation}/</p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="space-y-4">
                                                        {item.etymology && (
                                                            <div className="p-4 rounded-xl bg-info/10 border border-info/20">
                                                                <h4 className="text-xs font-bold text-info uppercase tracking-wider mb-2">Origin (Etymology)</h4>
                                                                <p className="text-text-primary text-sm">{item.etymology}</p>
                                                            </div>
                                                        )}

                                                        {item.mnemonic && (
                                                            <div className="p-4 rounded-xl bg-warning/10 border border-warning/20 flex gap-3">
                                                                <Sparkles className="text-warning shrink-0" size={16} />
                                                                <div>
                                                                    <h4 className="text-xs font-bold text-warning uppercase tracking-wider mb-1">Memory Hack</h4>
                                                                    <p className="text-text-primary text-sm">{item.mnemonic}</p>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {item.contextNotes && (
                                                        <div className="md:col-span-2 p-4 rounded-xl bg-bg-elevated border border-border-default">
                                                            <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2">NATIVE CONTEXT & USAGE</h4>
                                                            <p className="text-text-secondary text-sm italic">{item.contextNotes}</p>
                                                        </div>
                                                    )}

                                                    {item.grammarTip && (
                                                        <div className="md:col-span-2 p-4 rounded-xl bg-primary/10 border border-primary/20">
                                                            <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Grammar Tip</h4>
                                                            <p className="text-text-primary text-sm">
                                                                {item.grammarTip}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {item.morphology && (
                                                        <div className="md:col-span-2 p-4 rounded-xl bg-accent/10 border border-accent/20">
                                                            <h4 className="text-xs font-bold text-accent uppercase tracking-wider mb-3">Morphological Breakdown</h4>
                                                            <MorphologyViewer segments={item.morphology} />
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredVocab.length === 0 && (
                    <div className="flex flex-col items-center justify-center text-center p-12 bg-transparent">
                        <div className="max-w-2xl animate-in fade-in zoom-in duration-700">
                            <div className="w-24 h-24 bg-info/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-info/20 shadow-2xl shadow-info/20">
                                <Search size={48} className="text-info" />
                            </div>
                            <h1 className="text-3xl font-black text-text-primary mb-6">
                                {searchTerm ? "No Matches Found" : "Your Lexicon"}
                            </h1>
                            <p className="text-xl text-text-muted mb-10 leading-relaxed">
                                {searchTerm
                                    ? `We couldn't find any words matching "${searchTerm}". Try a different query.`
                                    : (
                                        <>
                                            Building a strong <span className="text-info font-bold">Vocabulary</span> is the foundation of fluency.
                                            Track words, view morphological breakdowns, and hear native pronunciation.
                                        </>
                                    )}
                            </p>
                            {!searchTerm && (
                                <div className="flex justify-center gap-4">
                                    <Link to="/import" className="px-8 py-4 bg-info hover:bg-info-hover text-white rounded-xl font-bold text-lg shadow-lg shadow-info/20 transition-all hover:scale-105 flex items-center gap-2">
                                        <Sparkles size={20} /> Import Vocabulary
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-6">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="p-2 rounded-lg bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronDown className="w-5 h-5 rotate-90" />
                    </button>
                    <span className="text-text-muted text-sm">
                        Page <span className="text-text-primary font-bold">{currentPage}</span> of {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-lg bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronDown className="w-5 h-5 -rotate-90" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default VocabTable;
