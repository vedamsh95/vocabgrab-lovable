import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, RotateCcw, LayoutGrid, Type, ListChecks, Zap, Puzzle, Loader2, Ear, Eye, Sparkles } from 'lucide-react';
import { getActiveSet } from '../../lib/storage';
import { supabase } from '../../lib/auth';
import { useProgressStore } from '../../store/useProgressStore';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '../Common/Logo';
import HelpButton from '../Common/HelpButton';
import { shuffleArray } from '../../utils/secureRandom';


import SmartSentence from './SmartSentence';
import ClozeInput from './ClozeInput';
import ChoiceGroup from './ChoiceGroup';
import SpeedMatchGame from './SpeedMatchGame';
import SentenceBuilderGame from './SentenceBuilderGame';
import AudioMatchGame from './AudioMatchGame';
import RunwayReader from './RunwayReader';
import { TranslationClient } from '../../lib/translationClient';

type Tab = 'vocab' | 'fill' | 'choice' | 'speed' | 'builder' | 'audio' | 'rsvp';

import type { StudySet } from '../../types/schema';

const PracticeArena: React.FC<{ embedded?: boolean; activeSet?: StudySet }> = ({ embedded, activeSet: propSet }) => {
    const [userId, setUserId] = useState<string | undefined>();

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            if (data.user) setUserId(data.user.id);
        });
    }, []);

    const activeSet = propSet || (userId ? getActiveSet(userId) : null);
    const [activeTab, setActiveTab] = useState<Tab>('vocab');
    const [progress, setProgress] = useState(0);
    const addXP = useProgressStore(state => state.addXP);
    const [resetKey, setResetKey] = useState(0);
    const [translationClient, setTranslationClient] = useState<TranslationClient | null>(null);
    const [modelProgress, setModelProgress] = useState<{ status: string; file: string; progress: number } | null>(null);

    // Initialize Translation Client
    React.useEffect(() => {
        const client = new TranslationClient((data) => {
            setModelProgress(data);
            if (data.status === 'ready') {
                setModelProgress(null);
            }
        });
        setTranslationClient(client);

        return () => {
            client.terminate();
        };
    }, []);

    // Stable Vocab List (Fixes infinite loop)
    const shuffledVocab = useMemo(() => {
        if (!activeSet?.vocabulary) return [];
        return shuffleArray([...activeSet.vocabulary]);
    }, [activeSet, resetKey]);

    if (!activeSet) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-12 bg-transparent">
                <div className="max-w-2xl animate-in fade-in zoom-in duration-700">
                    <div className="w-24 h-24 bg-warning/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-warning/20 shadow-2xl shadow-warning/20">
                        <Zap size={48} className="text-warning" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-text-primary mb-6">
                        Skill Arena
                    </h1>
                    <p className="text-xl text-text-muted mb-10 leading-relaxed">
                        Sharpen your skills with targeted exercises.
                        Engage in <span className="text-warning font-bold">Fill-in-Blanks, Listening Drills, and Speed Contests</span> to lock in your knowledge.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link to="/import" className="px-8 py-4 bg-warning hover:bg-warning/80 text-bg-base rounded-xl font-bold text-lg shadow-lg shadow-warning/20 transition-all hover:scale-105 flex items-center gap-2">
                            <Sparkles size={20} /> Import Study Set
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const exercises = activeSet.exercises || {};
    const fillInBlanks = exercises.fillInBlanks || [];
    const multipleChoice = exercises.multipleChoice || [];

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 25;

    // Reset pagination on tab change
    React.useEffect(() => {
        setCurrentPage(1);
    }, [activeTab]);

    // Calculate total for current tab
    const getTotalQuestions = () => {
        switch (activeTab) {
            case 'vocab': return shuffledVocab.length;
            case 'fill': return fillInBlanks.length;
            case 'choice': return multipleChoice.length;
            default: return 0; // Games handle their own progress
        }
    };

    const handleQuestionComplete = (isCorrect: boolean) => {
        if (isCorrect) {
            setProgress(prev => Math.min(prev + 1, getTotalQuestions()));
            addXP(10);
        }
    };

    const handleResetAll = () => {
        setResetKey(prev => prev + 1);
        setProgress(0);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Helper to paginate arrays
    const paginate = <T,>(array: T[]) => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return array.slice(startIndex, startIndex + itemsPerPage);
    };

    const currentFillInBlanks = paginate(fillInBlanks);
    const currentMultipleChoice = paginate(multipleChoice);

    const tabs: { id: Tab; label: string; icon: typeof LayoutGrid }[] = [
        { id: 'vocab', label: 'Vocabulary', icon: LayoutGrid },
        { id: 'fill', label: 'Fill Blanks', icon: Type },
        { id: 'choice', label: 'Multiple Choice', icon: ListChecks },
        { id: 'speed', label: 'Speed Match', icon: Zap },
        { id: 'builder', label: 'Builder', icon: Puzzle },
        { id: 'audio', label: 'Audio Match', icon: Ear },
        { id: 'rsvp', label: 'RSVP Reader', icon: Eye },
    ];

    // Pagination Controls Component
    const PaginationControls = ({ totalItems }: { totalItems: number }) => {
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        if (totalPages <= 1) return null;

        return (
            <div className="flex justify-center items-center gap-4 mt-8 pt-4 border-t border-border-subtle">
                <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg bg-bg-elevated hover:bg-bg-surface text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <span className="text-text-muted text-sm">
                    Page <span className="text-text-primary font-bold">{currentPage}</span> of {totalPages}
                </span>
                <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg bg-bg-elevated hover:bg-bg-surface text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 rotate-180" />
                </button>
            </div>
        );
    };

    return (
        <div className={clsx("pb-32", embedded ? "" : "min-h-screen p-6 md:p-8 max-w-5xl mx-auto")}>
            {/* Header */}
            <header className={clsx(
                "mb-8 sticky top-0 bg-bg-base/95 backdrop-blur-xl z-20 border-b border-border-subtle",
                embedded ? "py-4 top-[64px]" : "py-4 -mx-6 px-6 md:-mx-8 md:px-8"
            )}>
                {!embedded && (
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <Logo size="small" showText={false} />
                            <Link to="/dashboard" className="p-2 bg-bg-elevated rounded-full hover:bg-bg-surface transition-colors">
                                <ArrowLeft className="w-5 h-5 text-text-muted" />
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold text-text-primary">{activeSet.title}</h1>
                                <p className="text-text-muted text-sm">Practice Arena</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <HelpButton feature="practice" />
                            <button
                                onClick={handleResetAll}
                                className="p-2 bg-bg-elevated hover:bg-bg-surface rounded-full text-text-muted hover:text-text-primary transition-colors"
                                title="Reset All Exercises"
                            >
                                <RotateCcw className="w-5 h-5" />
                            </button>

                            {['vocab', 'fill', 'choice'].includes(activeTab) && (
                                <div className="flex items-center gap-3">
                                    <div className="text-right hidden sm:block">
                                        <div className="text-sm text-text-primary font-bold">{progress} / {getTotalQuestions()}</div>
                                        <div className="text-xs text-text-muted">Completed</div>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-bg-elevated p-1">
                                        <div
                                            className="w-full h-full rounded-full border-4 border-primary/20 flex items-center justify-center relative"
                                            style={{
                                                background: `conic-gradient(var(--color-primary) ${progress / getTotalQuestions() * 360}deg, transparent 0deg)`
                                            }}
                                        >
                                            <div className="absolute inset-1 bg-bg-base rounded-full flex items-center justify-center">
                                                <CheckCircle2 className="w-4 h-4 text-primary" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {embedded && ['vocab', 'fill', 'choice'].includes(activeTab) && (
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-sm font-bold text-text-muted uppercase tracking-wider">Skill Exercises</h2>
                        <div className="flex items-center gap-4">
                            <span className="text-xs text-text-muted">{progress} / {getTotalQuestions()} Completed</span>
                            <button onClick={handleResetAll} className="p-1 hover:bg-bg-elevated rounded">
                                <RotateCcw size={14} className="text-text-muted" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => { setActiveTab(tab.id as Tab); setProgress(0); }}
                                className={clsx(
                                    "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                                    isActive
                                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                                        : "bg-bg-elevated text-text-muted hover:bg-bg-surface hover:text-text-primary"
                                )}
                            >
                                <Icon size={16} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </header>

            <div className="min-h-[400px]" key={resetKey}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {/* Tab Content */}
                        {activeTab === 'vocab' && (
                            <div className="glass-card overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-border-default bg-bg-elevated">
                                            <th className="p-4 text-sm font-medium text-text-muted w-1/3">Definition / Native</th>
                                            <th className="p-4 text-sm font-medium text-text-muted">Target Word</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {shuffledVocab.map((word, i) => (
                                            <tr key={i} className="border-b border-border-subtle last:border-0 hover:bg-white/5 transition-colors">
                                                <td className="p-4 text-text-secondary font-medium">
                                                    {word.translation}
                                                </td>
                                                <td className="p-4">
                                                    <ClozeInput
                                                        answer={word.word}
                                                        onComplete={handleQuestionComplete}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'fill' && (
                            <div className="space-y-6">
                                {fillInBlanks.length === 0 ? (
                                    <div className="text-center text-text-muted py-10">No Fill-in-Blank exercises available.</div>
                                ) : (
                                    <>
                                        {currentFillInBlanks.map((ex, i) => {
                                            const parts = ex.question.split('___');
                                            const globalIndex = (currentPage - 1) * itemsPerPage + i;
                                            return (
                                                <div key={ex.id} className="glass-card p-6 border-l-4 border-l-primary/50">
                                                    <div className="flex items-baseline flex-wrap gap-1 text-lg leading-relaxed">
                                                        <span className="text-text-muted font-mono text-sm mr-2">{globalIndex + 1}.</span>
                                                        <SmartSentence sentence={parts[0]} translationClient={translationClient} />
                                                        <ClozeInput answer={ex.answer} onComplete={handleQuestionComplete} />
                                                        {parts[1] && <SmartSentence sentence={parts[1]} translationClient={translationClient} />}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <PaginationControls totalItems={fillInBlanks.length} />
                                    </>
                                )}
                            </div>
                        )}

                        {activeTab === 'choice' && (
                            <div className="space-y-6">
                                {multipleChoice.length === 0 ? (
                                    <div className="text-center text-text-muted py-10">No Multiple Choice exercises available.</div>
                                ) : (
                                    <>
                                        {currentMultipleChoice.map((ex, i) => {
                                            const globalIndex = (currentPage - 1) * itemsPerPage + i;
                                            return (
                                                <div key={ex.id} className="glass-card p-6 border-l-4 border-l-info/50">
                                                    <div className="flex items-start gap-3">
                                                        <span className="text-text-muted font-mono text-sm mt-1">{globalIndex + 1}.</span>
                                                        <div className="flex-1">
                                                            <SmartSentence sentence={ex.question} className="mb-4" translationClient={translationClient} />
                                                            <ChoiceGroup
                                                                options={ex.options}
                                                                correctAnswer={ex.answer}
                                                                onComplete={handleQuestionComplete}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                        <PaginationControls totalItems={multipleChoice.length} />
                                    </>
                                )}
                            </div>
                        )}

                        {activeTab === 'speed' && (
                            <SpeedMatchGame vocabulary={activeSet.vocabulary} />
                        )}

                        {activeTab === 'builder' && (
                            <SentenceBuilderGame vocabulary={activeSet.vocabulary} />
                        )}

                        {activeTab === 'audio' && (
                            <AudioMatchGame vocabulary={activeSet.vocabulary} />
                        )}

                        {activeTab === 'rsvp' && (
                            <div className="glass-card p-6 border-none bg-transparent shadow-none">
                                {activeSet.readingSections && activeSet.readingSections.length > 0 ? (
                                    <RunwayReader
                                        text={activeSet.readingSections
                                            .flatMap(s => s.content.map(c => c.sentence))
                                            .join(' ')
                                        }
                                    />
                                ) : (
                                    <div className="text-center text-text-muted py-20 flex flex-col items-center">
                                        <Eye size={48} className="mb-4 opacity-50" />
                                        <p className="text-lg">No reading content available in this set.</p>
                                        <p className="text-sm">Add a reading section (or generate one with AI) to unlock Speed Reading.</p>
                                    </div>
                                )}
                            </div>
                        )}

                    </motion.div>
                </AnimatePresence>
            </div>
            {/* Model Download Progress Toast */}
            {modelProgress && (modelProgress.status === 'progress' || modelProgress.status === 'initiate') && (
                <div className="fixed bottom-6 right-6 bg-bg-surface border border-primary-border p-4 rounded-xl shadow-2xl z-50 flex items-center gap-3 animate-in slide-in-from-bottom-5 fade-in duration-300 backdrop-blur-md">
                    <Loader2 className="animate-spin text-primary w-5 h-5" />
                    <div>
                        <p className="text-sm font-bold text-text-primary">Downloading AI Model</p>
                        <p className="text-xs text-text-muted">
                            {modelProgress.status === 'progress'
                                ? `${Math.round(modelProgress.progress || 0)}% completed`
                                : 'Initializing...'}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PracticeArena;
