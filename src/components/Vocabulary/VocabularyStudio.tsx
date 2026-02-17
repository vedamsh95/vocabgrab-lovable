import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Table, Layers, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { getActiveSet } from '../../lib/storage';
import HelpButton from '../Common/HelpButton';
import VocabTable from '../Vocab/VocabTable';
import FlashcardDeck from '../Flashcards/FlashcardDeck';
import PracticeArena from '../Practice/PracticeArena';
import { PageLayout } from '../Layout/PageLayout';
import { ErrorBoundary } from '../Common/ErrorBoundary';

type Tab = 'lexicon' | 'flashcards' | 'practice';

import { supabase } from '../../lib/auth';

const VocabularyStudio: React.FC = () => {
    const [activeSet, setActiveSet] = useState<any>(null); // Use state to trigger re-render

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            const uid = data.user?.id;
            if (uid) {
                setActiveSet(getActiveSet(uid));
            }
        });
    }, []);
    const [searchParams, setSearchParams] = useSearchParams();

    // Initialize tab from URL or default to lexicon
    const initialTab = (searchParams.get('tab') as Tab) || 'lexicon';
    const [activeTab, setActiveTab] = useState<Tab>(initialTab);

    // Update URL when tab changes
    const handleTabChange = (tab: Tab) => {
        setActiveTab(tab);
        setSearchParams({ tab });
    };

    if (!activeSet) {
        return (
            <PageLayout variant="centered">
                <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
                    <div className="max-w-xl">
                        <h1 className="text-3xl font-bold text-text-primary mb-4">No Study Set Selected</h1>
                        <Link to="/import" className="text-primary hover:text-primary-hover underline underline-offset-4">
                            Select or Import a Set
                        </Link>
                    </div>
                </div>
            </PageLayout>
        );
    }

    return (
        <PageLayout variant="full" noPadding className="min-h-screen bg-bg-base">
            {/* 1. FIXED HEADER & TABS GROUP */}
            <div className="fixed top-0 left-0 right-0 z-50 bg-bg-base shadow-sm pt-[max(20px,env(safe-area-inset-top))]">

                {/* Header Title Row */}
                {/* Header Title Row */}
                <div className="max-w-7xl mx-auto w-full bg-bg-elevated">
                    <div className="p-4 border-b border-border-default flex items-center justify-between backdrop-blur-md shrink-0 h-[72px]">
                        <div className="flex items-center gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => window.history.back()} className="mr-2 text-text-muted hover:text-text-primary">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                                    </button>
                                    <div className="inline-flex items-center gap-2 text-primary">
                                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                                        <h1 className="font-mono text-primary text-sm tracking-wider uppercase truncate max-w-[200px]">
                                            VOCAB // {activeSet.title}
                                        </h1>
                                    </div>
                                </div>
                                <div className="flex gap-4 text-[10px] text-text-muted font-mono mt-1 pl-8">
                                    <span>ITEMS: {activeSet.vocabulary?.length || 0}</span>
                                    <span>LANG: {activeSet.targetLanguage.toUpperCase()}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <HelpButton feature="studio" />
                        </div>
                    </div>

                    {/* Navigation Tabs (Horizontal Scroll) */}
                    <div className="w-full border-b border-border-default bg-bg-elevated overflow-x-auto flex items-center px-4 py-2 gap-2 no-scrollbar shrink-0 z-40 h-[52px]">
                        <button
                            onClick={() => handleTabChange('lexicon')}
                            className={clsx(
                                "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border",
                                activeTab === 'lexicon'
                                    ? "bg-primary/10 text-primary border-primary/20"
                                    : "text-text-muted hover:text-text-primary border-transparent bg-bg-elevated"
                            )}
                        >
                            <Table size={14} />
                            Lexicon
                        </button>
                        <button
                            onClick={() => handleTabChange('flashcards')}
                            className={clsx(
                                "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border",
                                activeTab === 'flashcards'
                                    ? "bg-primary/10 text-primary border-primary/20"
                                    : "text-text-muted hover:text-text-primary border-transparent bg-bg-elevated"
                            )}
                        >
                            <Layers size={14} />
                            Flashcards
                        </button>
                        <button
                            onClick={() => handleTabChange('practice')}
                            className={clsx(
                                "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border",
                                activeTab === 'practice'
                                    ? "bg-primary/10 text-primary border-primary/20"
                                    : "text-text-muted hover:text-text-primary border-transparent bg-bg-elevated"
                            )}
                        >
                            <Zap size={14} />
                            Arena
                        </button>
                    </div>
                </div>
            </div>

            {/* 2. SCROLLABLE CONTENT BODY (Native Scroll) */}
            <div className="max-w-7xl mx-auto pt-[calc(130px+max(20px,env(safe-area-inset-top)))] pb-12 animate-in fade-in duration-500">
                {activeTab === 'lexicon' && (
                    <div className="p-4 md:p-8">
                        <ErrorBoundary label="Vocabulary Table" showRetry>
                            <VocabTable embedded activeSet={activeSet} />
                        </ErrorBoundary>
                    </div>
                )}
                {activeTab === 'flashcards' && (
                    <div className="p-4 md:p-8">
                        <ErrorBoundary label="Flashcard Deck" showRetry>
                            <FlashcardDeck embedded activeSet={activeSet} />
                        </ErrorBoundary>
                    </div>
                )}
                {activeTab === 'practice' && (
                    <ErrorBoundary label="Practice Arena" showRetry>
                        <PracticeArena embedded activeSet={activeSet} />
                    </ErrorBoundary>
                )}
            </div>
        </PageLayout>
    );
};

export default VocabularyStudio;
