import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Table, Layers, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { getActiveSet } from '../../lib/storage';
import HelpButton from '../Common/HelpButton';
import VocabTable from '../Vocab/VocabTable';
import FlashcardDeck from '../Flashcards/FlashcardDeck';
import PracticeArena from '../Practice/PracticeArena';
import { PageLayout } from '../Layout/PageLayout';
import { PageHeader } from '../Layout/PageHeader';
import { ErrorBoundary } from '../Common/ErrorBoundary';

type Tab = 'lexicon' | 'flashcards' | 'practice';

const VocabularyStudio: React.FC = () => {
    const activeSet = getActiveSet();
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
        <PageLayout variant="centered">
            <PageHeader
                title={activeSet.title}
                subtitle={`${activeSet.targetLanguage.toUpperCase()} • ${activeSet.vocabulary?.length || 0} ITEMS`}
                backUrl="/dashboard"
                actions={<HelpButton feature="studio" />}
            />

            <div className="space-y-6">
                {/* Navigation Tabs */}
                <div className="flex items-center gap-1 bg-bg-elevated p-1 rounded-xl w-max">
                    <button
                        onClick={() => handleTabChange('lexicon')}
                        className={clsx(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                            activeTab === 'lexicon' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-text-muted hover:text-text-primary"
                        )}
                    >
                        <Table size={16} />
                        <span className="hidden sm:inline">Lexicon</span>
                    </button>
                    <button
                        onClick={() => handleTabChange('flashcards')}
                        className={clsx(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                            activeTab === 'flashcards' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-text-muted hover:text-text-primary"
                        )}
                    >
                        <Layers size={16} />
                        <span className="hidden sm:inline">Flashcards</span>
                    </button>
                    <button
                        onClick={() => handleTabChange('practice')}
                        className={clsx(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                            activeTab === 'practice' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-text-muted hover:text-text-primary"
                        )}
                    >
                        <Zap size={16} />
                        <span className="hidden sm:inline">Arena</span>
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="animate-in fade-in duration-500">
                    {activeTab === 'lexicon' && (
                        <ErrorBoundary label="Vocabulary Table" showRetry>
                            <VocabTable embedded />
                        </ErrorBoundary>
                    )}
                    {activeTab === 'flashcards' && (
                        <ErrorBoundary label="Flashcard Deck" showRetry>
                            <FlashcardDeck embedded />
                        </ErrorBoundary>
                    )}
                    {activeTab === 'practice' && (
                        <ErrorBoundary label="Practice Arena" showRetry>
                            <PracticeArena embedded />
                        </ErrorBoundary>
                    )}
                </div>
            </div>
        </PageLayout>
    );
};

export default VocabularyStudio;
