import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useProgressStore } from '../../store/useProgressStore';
import { Table, Layers, Zap } from 'lucide-react';
import { clsx } from 'clsx';

import VocabTable from '../Vocab/VocabTable';
import FlashcardDeck from '../Flashcards/FlashcardDeck';
import PracticeArena from '../Practice/PracticeArena';
import StandardAppShell from '../Layout/StandardAppShell';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { Logo } from '../Common/Logo';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import ModuleEntryGrid from '../Common/ModuleEntryGrid';

type Tab = 'lexicon' | 'flashcards' | 'practice';

import { supabase } from '../../lib/auth';
import { getActiveSet, setActiveSetId } from '../../lib/storage';

const VocabularyStudio: React.FC = () => {
  const [activeSet, setActiveSet] = useState<any>(null);
  const [showGrid, setShowGrid] = useState<boolean | null>(null);
  const navigate = useNavigate();

  const userId = useProgressStore((state) => state.userId);

  const handleBack = () => {
    if (activeSet?.isSuperset) {
      navigate(`/superset/${activeSet.id}`);
    } else {
      if (userId) setActiveSetId(null, userId);
      setShowGrid(true);
    }
  };

  const loadVocab = (set: any) => {
    setActiveSet(set);
    setShowGrid(false);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const uid = data.user?.id;
      if (uid) {
        const active = getActiveSet(uid);
        if (active) {
          setActiveSet(active);
          setShowGrid(false);
        } else {
          setShowGrid(true);
        }
      } else {
        setShowGrid(true);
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

  if (showGrid === null) return null;

  if (showGrid || !activeSet) {
    return (
      <StandardAppShell
        header={
          <>
            <MobileTopBar
              leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
              title="Vocabulary Lounge"
              meta="Master your lexicon through tactical repetition"
            />
            <PageHeader
              leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
              title="Vocabulary Lounge"
              meta="Master your lexicon through tactical repetition"
            />
          </>
        }
      >
        <ModuleEntryGrid
          contentType="vocabulary"
          title="Vocabulary Lounge"
          subtitle="Master your lexicon through tactical repetition and immersive practice."
          onSelect={loadVocab}
        />
      </StandardAppShell>
    );
  }

  return (
    <StandardAppShell
      header={
        <>
          <PageHeader
            leading={
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 p-2 hover:bg-bg-elevated rounded-lg transition-colors text-text-muted hover:text-text-primary"
                >
                  <Layers size={18} />
                </button>
                <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
              </div>
            }
            title={activeSet?.title || 'Vocabulary Studio'}
            meta={
              activeSet ? (
                <span className="flex items-center gap-2">
                  <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide">
                    {activeSet.targetLanguage}
                  </span>
                  <span>{activeSet.vocabulary?.length || 0} items</span>
                </span>
              ) : (
                'Vocabulary Studio'
              )
            }
          />

          <MobileTopBar
            leading={
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 p-2 hover:bg-bg-elevated rounded-lg transition-colors text-text-muted hover:text-text-primary"
                >
                  <Layers size={18} />
                </button>
                <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
              </div>
            }
            title={activeSet?.title || 'Vocabulary Studio'}
            meta={`${activeSet?.targetLanguage?.toUpperCase() || 'LANG'} • ${activeSet?.vocabulary?.length || 0} items`}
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
