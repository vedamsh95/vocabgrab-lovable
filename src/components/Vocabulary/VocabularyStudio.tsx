import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Table, Layers, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { getActiveSet } from '../../lib/storage';
import HelpButton from '../Common/HelpButton';
import VocabTable from '../Vocab/VocabTable';
import FlashcardDeck from '../Flashcards/FlashcardDeck';
import PracticeArena from '../Practice/PracticeArena';
import StandardAppShell from '../Layout/StandardAppShell';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';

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
      <StandardAppShell>
        <div className="min-h-full w-full max-w-7xl mx-auto flex flex-col items-center justify-center text-center px-4 md:px-6 lg:px-8">
          <div className="max-w-xl">
            <h1 className="text-3xl font-bold text-text-primary mb-4">No Study Set Selected</h1>
            <Link
              to="/import"
              className="text-primary hover:text-primary-hover underline underline-offset-4"
            >
              Select or Import a Set
            </Link>
          </div>
        </div>
      </StandardAppShell>
    );
  }

  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar title="Vocabulary Studio" actions={<HelpButton feature="studio" />} />
          <PageHeader
            title={`VOCAB // ${activeSet.title}`}
            subtitle={
              <div className="flex gap-4 text-[10px] text-text-muted font-mono">
                <span>ITEMS: {activeSet.vocabulary?.length || 0}</span>
                <span>LANG: {activeSet.targetLanguage.toUpperCase()}</span>
              </div>
            }
            actions={<HelpButton feature="studio" />}
          />

          <div className="w-full bg-transparent">
            <div className="max-w-7xl mx-auto border-b border-border-default overflow-x-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center py-2 gap-2 no-scrollbar shrink-0">
                <button
                  onClick={() => handleTabChange('lexicon')}
                  className={clsx(
                    'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border',
                    activeTab === 'lexicon'
                      ? 'bg-primary/10 text-primary border-primary/20'
                      : 'text-text-muted hover:text-text-primary border-transparent bg-bg-elevated',
                  )}
                >
                  <Table size={14} />
                  Lexicon
                </button>
                <button
                  onClick={() => handleTabChange('flashcards')}
                  className={clsx(
                    'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border',
                    activeTab === 'flashcards'
                      ? 'bg-primary/10 text-primary border-primary/20'
                      : 'text-text-muted hover:text-text-primary border-transparent bg-bg-elevated',
                  )}
                >
                  <Layers size={14} />
                  Flashcards
                </button>
                <button
                  onClick={() => handleTabChange('practice')}
                  className={clsx(
                    'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border',
                    activeTab === 'practice'
                      ? 'bg-primary/10 text-primary border-primary/20'
                      : 'text-text-muted hover:text-text-primary border-transparent bg-bg-elevated',
                  )}
                >
                  <Zap size={14} />
                  Arena
                </button>
              </div>
            </div>
          </div>
        </>
      }
      contentClassName="overflow-x-hidden"
    >
      <div className="max-w-7xl mx-auto pb-12 animate-in fade-in duration-500">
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
    </StandardAppShell>
  );
};

export default VocabularyStudio;
