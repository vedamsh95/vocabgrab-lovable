import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Table, Layers, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { getActiveSet } from '../../lib/storage';
import HelpButton from '../Common/HelpButton';
import { AppHeader } from '../Common/AppHeader';
import { AppEmptyState } from '../Common/AppEmptyState';
import VocabTable from '../Vocab/VocabTable';
import FlashcardDeck from '../Flashcards/FlashcardDeck';
import PracticeArena from '../Practice/PracticeArena';
import StandardAppShell from '../Layout/StandardAppShell';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { Logo } from '../Common/Logo';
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

  const hasUsableVocabulary =
    Array.isArray(activeSet?.vocabulary) && activeSet.vocabulary.length > 0;
  const isBlueprintOnlyActiveSet =
    Boolean(activeSet) &&
    !hasUsableVocabulary &&
    ((activeSet?.blueprints?.length ?? 0) > 0 || (activeSet?.childSetIds?.length ?? 0) > 0);

  // Update URL when tab changes
  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  if (!activeSet || !hasUsableVocabulary) {
    return (
      <StandardAppShell
        header={
          <>
            <MobileTopBar
              leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
              title="Vocabulary Studio"
              meta={
                isBlueprintOnlyActiveSet
                  ? 'Blueprint set active - no vocabulary set'
                  : 'No active study set'
              }
            />
            <PageHeader
              leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
              title="Vocabulary Studio"
              meta={
                isBlueprintOnlyActiveSet
                  ? 'Blueprint set active - no vocabulary set'
                  : 'No active study set'
              }
            />
          </>
        }
      >
        <div className="min-h-full w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8">
          <AppEmptyState
            title={
              isBlueprintOnlyActiveSet
                ? 'No Vocabulary In Active Blueprint Set'
                : 'No Study Set Selected'
            }
            message={
              isBlueprintOnlyActiveSet
                ? 'The current active set is blueprint-focused and has no vocabulary items. Select a vocabulary set from Library to use Vocabulary Studio.'
                : 'Select an active set from Library or create one in Import Studio.'
            }
            actions={
              <Link
                to="/library"
                className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Select Vocabulary Set
              </Link>
            }
          />
        </div>
      </StandardAppShell>
    );
  }

  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
            title="Vocabulary Studio"
            meta={`${activeSet.targetLanguage.toUpperCase()} • ${activeSet.vocabulary?.length || 0} items`}
            actions={<HelpButton feature="studio" />}
          />
          <PageHeader
            leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
            title={`VOCAB // ${activeSet.title}`}
            meta={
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
        <div className="p-4 md:p-8 pb-2 md:pb-3">
          <AppHeader
            title={activeSet.title}
            subtitle={`${activeSet.targetLanguage.toUpperCase()} • ${activeSet.vocabulary?.length || 0} items`}
            size="sm"
          />
        </div>

        {activeTab === 'lexicon' && (
          <div className="p-4 md:p-8 pt-2 md:pt-3">
            <ErrorBoundary label="Vocabulary Table" showRetry>
              <VocabTable embedded activeSet={activeSet} />
            </ErrorBoundary>
          </div>
        )}
        {activeTab === 'flashcards' && (
          <div className="p-4 md:p-8 pt-2 md:pt-3">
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
