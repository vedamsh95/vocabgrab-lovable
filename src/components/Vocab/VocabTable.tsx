import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Volume2, ChevronDown, ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getActiveSet } from '../../lib/storage';
import { supabase } from '../../lib/auth';
import { clsx } from 'clsx';
import { Logo } from '../Common/Logo';
import HelpButton from '../Common/HelpButton';
import { useTTS } from '../../hooks/useTTS';
import { VocabDetailModal } from './VocabDetailModal';

import type { StudySet, VocabItem } from '../../types/schema';

// Card Component - Moved outside to prevent remounting on every parent render
const VocabCard = ({
  item,
  onSelect,
  onSpeak,
}: {
  item: VocabItem;
  onSelect: (item: VocabItem) => void;
  onSpeak: (text: string, e: React.MouseEvent) => void;
}) => {
  return (
    <div
      className="group relative flex flex-col p-4 bg-bg-elevated/50 border border-border-default rounded-2xl transition-all duration-300 hover:bg-bg-elevated hover:border-primary/50 cursor-pointer active:scale-[0.98]"
      onClick={() => onSelect(item)}
    >
      <div className="flex items-center justify-between gap-4 w-full min-w-0">
        <div className="flex items-center gap-4 min-w-0">
          <button
            onClick={(e) => onSpeak(item.word, e)}
            className="p-3 rounded-full transition-colors shrink-0 bg-primary/10 text-primary hover:bg-primary/20"
          >
            <Volume2 size={20} />
          </button>
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-text-primary group-hover:text-primary transition-colors truncate">
              {item.word}
            </h3>
            <p className="text-sm text-text-muted truncate">{item.translation}</p>
          </div>
        </div>
        {item.partOfSpeech && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-md shrink-0">
            {item.partOfSpeech}
          </span>
        )}
      </div>
    </div>
  );
};

const VocabTable: React.FC<{ embedded?: boolean; activeSet?: StudySet }> = ({
  embedded,
  activeSet: propSet,
}) => {
  const [userId, setUserId] = useState<string | undefined>();
  const [selectedConstellationWord, setSelectedConstellationWord] = useState<any | null>(null);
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
        <Link to="/import" className="text-primary hover:underline">
          Import a set first
        </Link>
      </div>
    );
  }

  const { speak } = useTTS();

  const handleSpeak = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    speak(text, activeSet?.targetLanguage);
  };

  const vocabList = activeSet.vocabulary || [];
  const filteredVocab = vocabList.filter(
    (item) =>
      (item.word || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.translation || '').toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalPages = Math.ceil(filteredVocab.length / itemsPerPage);
  const currentItems = filteredVocab.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const scrollToTop = () => {
    const scrollRegion = document.getElementById('app-scroll-region');
    if (scrollRegion) {
      scrollRegion.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextWord = () => {
    if (!selectedConstellationWord) return;
    const currentIndex = filteredVocab.findIndex((v) => v.word === selectedConstellationWord.word);
    if (currentIndex < filteredVocab.length - 1) {
      setSelectedConstellationWord(filteredVocab[currentIndex + 1]);
    }
  };

  const handlePrevWord = () => {
    if (!selectedConstellationWord) return;
    const currentIndex = filteredVocab.findIndex((v) => v.word === selectedConstellationWord.word);
    if (currentIndex > 0) {
      setSelectedConstellationWord(filteredVocab[currentIndex - 1]);
    }
  };

  return (
    <div
      className={clsx(
        'min-h-screen',
        embedded ? 'p-4 pb-24' : 'p-6 pb-24 md:p-12 max-w-7xl mx-auto',
      )}
    >
      {/* Header / Search */}
      <div className="sticky top-0 z-30 bg-bg-base/95 backdrop-blur-xl py-4 -mx-4 px-4 mb-4 border-b border-border-custom md:static md:bg-transparent md:border-none md:p-0 md:m-0">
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
            <Link
              to="/dashboard"
              className="p-2 bg-bg-elevated rounded-full hover:bg-bg-elevated-hover transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-text-muted" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-text-primary">{activeSet.title}</h1>
              <p className="text-text-muted">
                Vocabulary List • {activeSet.vocabulary?.length || 0} words
              </p>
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
              <th className="p-5 text-right">Part of Speech</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-default">
            {currentItems.map((item, index) => {
              return (
                <tr
                  key={item.word + index}
                  onClick={() => setSelectedConstellationWord(item)}
                  className="cursor-pointer transition-colors hover:bg-bg-elevated/50 group"
                >
                  <td className="p-5">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={(e) => handleSpeak(item.word, e)}
                        className="p-2.5 rounded-full hover:bg-primary/10 text-text-muted hover:text-primary transition-all active:scale-95"
                        title="Listen"
                      >
                        <Volume2 size={18} />
                      </button>
                      <span className="font-bold text-lg text-text-primary group-hover:text-primary transition-colors">
                        {item.word}
                      </span>
                    </div>
                  </td>
                  <td className="p-5 text-base text-text-secondary">{item.translation}</td>
                  <td className="p-5 font-mono text-sm text-text-muted">
                    {item.pronunciation ? (
                      <span className="bg-bg-elevated px-2 py-1 rounded-md">
                        /{item.pronunciation}/
                      </span>
                    ) : (
                      <span className="opacity-30">-</span>
                    )}
                  </td>
                  <td className="p-5 text-right">
                    {item.partOfSpeech && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded-md">
                        {item.partOfSpeech}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="md:hidden flex flex-col gap-3">
        {currentItems.map((item, index) => (
          <VocabCard
            key={item.word + index}
            item={item}
            onSelect={setSelectedConstellationWord}
            onSpeak={handleSpeak}
          />
        ))}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8 pb-8">
          <button
            onClick={() => {
              setCurrentPage((p) => Math.max(1, p - 1));
              scrollToTop();
            }}
            disabled={currentPage === 1}
            className="p-3 rounded-xl bg-bg-elevated disabled:opacity-50 hover:bg-bg-elevated-hover transition-colors"
          >
            <ChevronDown className="w-5 h-5 rotate-90" />
          </button>
          <span className="text-text-muted font-medium">
            Page {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => {
              setCurrentPage((p) => Math.min(totalPages, p + 1));
              scrollToTop();
            }}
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

      {/* Semantic Neural Constellation Modal */}
      <AnimatePresence>
        {selectedConstellationWord && (
          <VocabDetailModal
            vocab={selectedConstellationWord}
            isOpen={!!selectedConstellationWord}
            targetLanguage={activeSet.targetLanguage}
            onClose={() => setSelectedConstellationWord(null)}
            onNext={handleNextWord}
            onPrev={handlePrevWord}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default VocabTable;
