import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { Brain, Volume2, RotateCcw, X, Puzzle, Heart, Target, ScanSearch } from 'lucide-react';
import { useProgressStore } from '../../store/useProgressStore';
import { useTTS } from '../../hooks/useTTS';
import { useUIStore } from '../../store/useUIStore';
import type { ReadingContent, AnalyzedSentence, VocabItem } from '../../types/schema';
import { ReadingInspector } from './ReadingInspector';
import { ReadingLab } from './ReadingLab';
import { InfographicModal, type ShareableContent } from '../Infographics/InfographicModal';
import { AppDrawer } from '../Common/AppDrawer';
import { VocabDetailModal } from '../Vocab/VocabDetailModal';

interface ReadingLoungeProps {
  content: ReadingContent;
  onBack: () => void;
  sourceVocabulary?: VocabItem[];
  formulaLinks?: {
    sentenceId: string;
    blueprintId: string;
    blueprintName: string;
    structureFormula?: string;
    linkStrength?: 'explicit' | 'supporting';
    rationale?: string;
  }[];
}

const ReadingLounge: React.FC<ReadingLoungeProps> = ({
  content,
  sourceVocabulary = [],
  formulaLinks = [],
}) => {
  // --- State ---
  const [selectedSentence, setSelectedSentence] = useState<AnalyzedSentence | null>(null);
  const [showQuizDrawer, setShowQuizDrawer] = useState(false);
  const [activeDesktopTab, setActiveDesktopTab] = useState<'analysis' | 'quiz'>('analysis');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1280);
  const [showShareModal, setShowShareModal] = useState(false);

  // NEW: UI Overhaul States
  const { readingSelectionMode: selectionMode, setReadingSelectionMode } = useUIStore();
  const [isAutoplay, setIsAutoplay] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [selectedWord, setSelectedWord] = useState<{
    word: string;
    translation: string;
    grammarTip?: string;
  } | null>(null);
  const [selectedVocabWord, setSelectedVocabWord] = useState<VocabItem | null>(null);

  // --- Refs & Context ---
  const { speak, stop, isSpeaking } = useTTS();

  const vocabularyMap = useMemo(() => {
    const map = new Map<string, VocabItem>();
    sourceVocabulary.forEach((item) => {
      if (item?.word) {
        map.set(item.word.toLowerCase(), item);
      }
    });
    return map;
  }, [sourceVocabulary]);

  const matchedFormulaLinks = useMemo(() => {
    if (!selectedSentence) return [];
    return formulaLinks.filter((link) => link.sentenceId === selectedSentence.id);
  }, [formulaLinks, selectedSentence]);
  const elapsedRef = useRef(0);
  const [currentPlaybackIndex, setCurrentPlaybackIndex] = useState<number | null>(null);
  const { checkStreak, addReadingTime } = useProgressStore();

  // --- Logic: Timer ---
  useEffect(() => {
    checkStreak();
    const timer = setInterval(() => {
      elapsedRef.current += 1;
      if (elapsedRef.current % 60 === 0) {
        addReadingTime(1);
      }
    }, 1000);
    const handleResize = () => setIsMobile(window.innerWidth < 1280);
    window.addEventListener('resize', handleResize);
    return () => {
      clearInterval(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [addReadingTime, checkStreak]);

  // --- Logic: Full Playback ---
  const previousIsSpeaking = useRef(isSpeaking);

  useEffect(() => {
    // Only proceed to next if we WERE speaking and now we STOPPED (sentence finished)
    if (
      currentPlaybackIndex !== null &&
      previousIsSpeaking.current === true &&
      isSpeaking === false
    ) {
      if (currentPlaybackIndex < content.content.length - 1) {
        const nextIdx = currentPlaybackIndex + 1;
        setCurrentPlaybackIndex(nextIdx);
        speak(content.content[nextIdx].sentence, content.targetLanguage);
      } else {
        // Finished
        setCurrentPlaybackIndex(null);
      }
    }
    previousIsSpeaking.current = isSpeaking;
  }, [isSpeaking, currentPlaybackIndex, content.content, content.targetLanguage, speak]);

  const handleListenToggle = () => {
    if (currentPlaybackIndex !== null || isSpeaking) {
      stop();
      setCurrentPlaybackIndex(null);
    } else {
      let startIdx = 0;
      if (selectedSentence) {
        startIdx = content.content.findIndex((s) => s.id === selectedSentence.id);
        if (startIdx === -1) startIdx = 0;
      }
      setCurrentPlaybackIndex(startIdx);
      speak(content.content[startIdx].sentence, content.targetLanguage);
    }
  };

  const getShareableContent = (): ShareableContent => {
    const rawContent = content.content || [];
    const items = rawContent.slice(0, 5).map((s: any) => ({
      sentence: s.sentence,
      translation: s.translation,
      formationNote: s.formationNote || 'Analysis Unavailable',
      grammarTags: s.grammarTags || [],
    }));

    return {
      type: 'reading',
      title: content.title,
      items,
    };
  };

  // --- Sub-components ---
  const StoryContent = () => {
    const renderSentence = (sentence: AnalyzedSentence, sIdx: number) => {
      const isSelected = selectedSentence?.id === sentence.id;

      if (selectionMode === 'word') {
        const words = sentence.sentence.split(/(\s+)/); // Preserve spaces
        return (
          <span key={sIdx} className="inline group/sentence">
            {words.map((part, wIdx) => {
              if (part === ' ' || !part.trim()) return part;
              // Clean word for lookup (remove punctuation)
              const cleanWord = part.replace(/[.,!?;:]/g, '');

              const vocabMatch = vocabularyMap.get(cleanWord.toLowerCase());

              return (
                <motion.span
                  key={wIdx}
                  onClick={(e) => {
                    e.stopPropagation();

                    if (vocabMatch) {
                      setSelectedVocabWord(vocabMatch);
                      setSelectedWord(null);
                      return;
                    }

                    const glossaryMatch = content.conversationContext?.keyVocabulary?.find(
                      (kv) => kv.word.toLowerCase() === cleanWord.toLowerCase(),
                    );
                    setSelectedWord({
                      word: cleanWord,
                      translation: glossaryMatch?.translation || 'Tap to translate...',
                      grammarTip: glossaryMatch?.context,
                    });
                  }}
                  className={clsx(
                    'cursor-pointer inline px-0.5 rounded-md transition-all duration-200',
                    vocabMatch
                      ? 'bg-warning/15 text-warning border-b border-warning/40 hover:bg-warning/25 hover:text-warning'
                      : selectedWord?.word === cleanWord
                        ? 'bg-primary/30 text-text-primary ring-1 ring-primary/40'
                        : 'hover:bg-primary/10 text-text-secondary hover:text-text-primary',
                  )}
                >
                  {part}
                </motion.span>
              );
            })}
          </span>
        );
      }

      return (
        <motion.span
          key={sIdx}
          layoutId={sentence.id}
          onClick={() => {
            setSelectedSentence(sentence);
            setSelectedWord(null);
            if (isAutoplay) {
              speak(sentence.sentence, content.targetLanguage);
            }
          }}
          className={clsx(
            'cursor-pointer inline px-1.5 py-0.5 rounded-xl transition-all duration-300',
            isSelected
              ? 'bg-primary/20 ring-2 ring-primary/40 shadow-lg shadow-primary/10 text-text-primary'
              : 'hover:bg-primary/5 text-text-secondary hover:text-text-primary',
          )}
        >
          {sentence.sentence}{' '}
        </motion.span>
      );
    };

    return (
      <div className="space-y-10 leading-[3.2rem] text-text-primary tracking-wide transition-all select-none">
        <div className="max-w-none px-2">
          <p className="text-[22px] sm:text-[24px] font-medium text-text-secondary/90 text-justify">
            {content.content.map((sentence, idx) => renderSentence(sentence, idx))}
          </p>
        </div>

        {/* End of Story CTA for Mobile */}
        <div className="xl:hidden pt-8 pb-12 text-center">
          <button
            onClick={() => setShowQuizDrawer(true)}
            className="w-full max-w-sm mx-auto flex items-center justify-center gap-3 px-8 py-5 rounded-[2rem] bg-emerald-500 text-white shadow-2xl shadow-emerald-500/30 active:scale-95 transition-all text-sm font-black uppercase tracking-[0.2em]"
          >
            <Brain size={20} fill="currentColor" />
            Check Understanding
          </button>
          <p className="mt-4 text-xs font-bold text-text-muted uppercase tracking-widest opacity-60">
            Ready for the Reading Lab?
          </p>
        </div>
      </div>
    );
  };

  const MobileControlStrip = () => (
    <div className="shrink-0 z-40 bg-bg-base/95 backdrop-blur-xl border-b border-border-default px-4 py-3 overflow-x-auto no-scrollbar scroll-smooth shadow-sm sticky top-0">
      <div className="flex items-center gap-3">
        {/* Quiz First (as requested) */}
        <button
          onClick={() => setShowQuizDrawer(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 active:scale-95 shrink-0"
        >
          <Brain size={14} fill="currentColor" /> Quiz
        </button>

        <div className="flex bg-bg-surface p-1 rounded-xl border border-border-default overflow-hidden shadow-inner shrink-0">
          <button
            onClick={() => setReadingSelectionMode('sentence')}
            className={clsx(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all',
              selectionMode === 'sentence'
                ? 'bg-bg-elevated text-primary shadow-sm border border-primary/20'
                : 'text-text-muted hover:text-text-secondary',
            )}
          >
            <Target size={12} /> Sentence
          </button>
          <button
            onClick={() => setReadingSelectionMode('word')}
            className={clsx(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all',
              selectionMode === 'word'
                ? 'bg-bg-elevated text-primary shadow-sm border border-primary/20'
                : 'text-text-muted hover:text-text-secondary',
            )}
          >
            <ScanSearch size={12} /> Word
          </button>
        </div>

        <div className="w-px h-6 bg-border-subtle shrink-0" />

        {/* Action Buttons: Listen (now Play/Pause Full) */}
        <button
          onClick={handleListenToggle}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border shadow-sm active:scale-95',
            currentPlaybackIndex !== null || isSpeaking
              ? 'bg-primary text-white border-primary'
              : 'bg-bg-elevated text-text-muted border-border-default',
          )}
        >
          <Volume2 size={14} /> {currentPlaybackIndex !== null || isSpeaking ? 'Stop' : 'Listen'}
        </button>

        <button
          onClick={() => setIsAutoplay(!isAutoplay)}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border shadow-sm active:scale-95',
            isAutoplay
              ? 'bg-orange-500 text-white border-orange-500'
              : 'bg-bg-elevated text-text-muted border-border-default',
          )}
        >
          <RotateCcw size={14} className={isAutoplay ? 'animate-spin-slow' : ''} /> Autoplay
        </button>

        <button
          onClick={() => setIsLiked(!isLiked)}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border shadow-sm active:scale-95',
            isLiked
              ? 'bg-rose-500 text-white border-rose-500'
              : 'bg-bg-elevated text-text-muted border-border-default',
          )}
        >
          <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />{' '}
          {isLiked ? 'Collected' : 'Collect'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col w-full xl:h-full xl:overflow-hidden bg-bg-base">
      {/* MOBILE UI (hidden on XL) */}
      <div className="xl:hidden w-full flex flex-col">
        <MobileControlStrip />

        {/* Scrollable Story Panel */}
        <div className="p-6 pb-40 scroll-smooth">
          <StoryContent />
        </div>

        {/* Mobile Drawers (Only if mobile breakpoint) */}
        <AnimatePresence mode="wait">
          {isMobile && selectedWord && (
            <AppDrawer isOpen={true} onClose={() => setSelectedWord(null)} anchor="bottom">
              <div className="flex flex-col max-h-[60vh] bg-bg-base rounded-t-3xl overflow-hidden shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.3)] border-t border-border-default pb-8">
                {/* Decorative handle */}
                <div className="w-12 h-1.5 bg-border-default rounded-full mx-auto mt-3 mb-4 shrink-0" />

                {/* Native Translate Style Content */}
                <div className="px-6 space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider">
                      Translated to {content.targetLanguage}
                    </h3>
                    <button
                      onClick={() => setSelectedWord(null)}
                      className="p-2 -mr-2 text-text-muted hover:text-text-primary bg-bg-elevated rounded-full"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-bg-elevated rounded-xl border border-border-subtle">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-text-secondary text-sm italic mb-1">Original</p>
                          <p className="text-xl font-bold text-text-primary">{selectedWord.word}</p>
                        </div>
                        <button
                          onClick={() => speak(selectedWord.word, content.targetLanguage)}
                          className="p-2 bg-primary/10 text-primary rounded-full hover:bg-primary/20"
                        >
                          <Volume2 size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <div className="w-0.5 h-6 bg-border-default" />
                    </div>

                    <div className="p-5 bg-primary/5 border border-primary/20 rounded-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-12 bg-primary/10 blur-2xl rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                      <p className="text-primary/60 text-sm italic mb-1 shrink-0">Translation</p>
                      <p className="text-[22px] font-black text-primary leading-tight">
                        {selectedWord.translation}
                      </p>
                    </div>

                    {/* Optional Grammar Tip (Compact) */}
                    {selectedWord.grammarTip && (
                      <div className="mt-2 p-3 bg-info/10 border border-info/20 rounded-xl flex items-start gap-3">
                        <Puzzle size={16} className="text-info shrink-0 mt-0.5" />
                        <p className="text-sm text-info leading-relaxed font-medium">
                          {selectedWord.grammarTip}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </AppDrawer>
          )}

          {isMobile && !selectedWord && selectedSentence && (
            <AppDrawer
              isOpen={true}
              onClose={() => {
                setSelectedSentence(null);
                setSelectedWord(null);
              }}
              anchor="bottom"
            >
              <div className="flex flex-col h-[85vh] bg-bg-base rounded-t-3xl overflow-hidden shadow-2xl">
                {/* Decorative handle for mobile drawer */}
                <div className="w-12 h-1.5 bg-border-default rounded-full mx-auto mt-3 mb-1 shrink-0" />
                <ReadingInspector
                  selectedSentence={selectedSentence}
                  selectedWord={null} // Don't pass selectedWord here anymore to avoid rendering the word panel in the main inspector
                  onCloseSentence={() => {
                    setSelectedSentence(null);
                    setSelectedWord(null);
                    setSelectedVocabWord(null);
                  }}
                  onCloseWord={() => setSelectedWord(null)}
                  targetLanguage={content.targetLanguage}
                  matchedFormulaLinks={matchedFormulaLinks}
                />
              </div>
            </AppDrawer>
          )}
        </AnimatePresence>

        {/* Mobile Quiz Drawer */}
        <AnimatePresence>
          {isMobile && showQuizDrawer && (
            <AppDrawer isOpen={true} onClose={() => setShowQuizDrawer(false)} anchor="bottom">
              <div className="h-[90vh] bg-bg-base rounded-t-3xl overflow-hidden shadow-2xl flex flex-col">
                {/* Decorative handle */}
                <div className="w-12 h-1.5 bg-border-default rounded-full mx-auto mt-3 mb-1 shrink-0" />
                <ReadingLab
                  content={content}
                  targetLanguage={content.targetLanguage}
                  onAllQuizzesResolved={() => {}}
                />
              </div>
            </AppDrawer>
          )}
        </AnimatePresence>
      </div>

      {/* DESKTOP UI (XL breakpoint +) */}
      <div className="hidden xl:flex flex-1 overflow-hidden h-full">
        {/* Left Side: Story */}
        <div className="flex-1 overflow-y-auto p-12 bg-bg-base border-r border-border-default scroll-smooth">
          <div className="max-w-4xl mx-auto">
            {/* REMOVED: Redundant Title (h1) */}
            <div className="flex items-center gap-3">
              <MobileControlStrip />
            </div>

            <StoryContent />
          </div>
        </div>

        {/* Right Side: Analysis / Quiz Panel */}
        <div className="w-[450px] bg-bg-base flex flex-col">
          {/* Dashboard Tab Bar */}
          <div className="flex bg-bg-surface border-b border-border-default overflow-hidden shrink-0">
            <button
              onClick={() => setActiveDesktopTab('analysis')}
              className={clsx(
                'flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all',
                activeDesktopTab === 'analysis'
                  ? 'bg-primary/10 text-primary border-b-2 border-primary'
                  : 'text-text-muted hover:text-text-secondary',
              )}
            >
              Intelligence
            </button>
            <button
              onClick={() => setActiveDesktopTab('quiz')}
              className={clsx(
                'flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all',
                activeDesktopTab === 'quiz'
                  ? 'bg-primary/10 text-primary border-b-2 border-primary'
                  : 'text-text-muted hover:text-text-secondary',
              )}
            >
              Reading Lab
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            {activeDesktopTab === 'analysis' ? (
              <div className="h-full overflow-y-auto no-scrollbar">
                {selectedSentence ? (
                  <ReadingInspector
                    selectedSentence={selectedSentence}
                    selectedWord={selectedWord}
                    onCloseSentence={() => {
                      setSelectedSentence(null);
                      setSelectedWord(null);
                      setSelectedVocabWord(null);
                    }}
                    onCloseWord={() => setSelectedWord(null)}
                    targetLanguage={content.targetLanguage}
                    matchedFormulaLinks={matchedFormulaLinks}
                  />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6 opacity-60">
                    <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary rotate-3">
                      <Brain size={40} />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-lg font-black text-text-primary uppercase tracking-wider">
                        Intelligence Active
                      </h4>
                      <p className="text-sm text-text-muted max-w-[240px] leading-relaxed">
                        Select any sentence to deconstruct its syntax, logic, and cultural nuance.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full overflow-hidden">
                <ReadingLab
                  content={content}
                  targetLanguage={content.targetLanguage}
                  onAllQuizzesResolved={() => {}}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Specific Modal for Word Details (REMOVED: User wanted Toast only) */}

      {/* Desktop Word Quick-Look Toast */}
      <AnimatePresence>
        {!isMobile && selectedWord && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-bg-surface border border-border-default rounded-2xl shadow-2xl p-4 flex items-center gap-6 min-w-[320px] max-w-[90vw]"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-lg font-bold text-text-primary">{selectedWord.word}</h4>
                <button
                  onClick={() => speak(selectedWord.word, content.targetLanguage)}
                  className="text-primary hover:scale-110 transition-transform"
                >
                  <Volume2 size={16} />
                </button>
              </div>
              <p className="text-emerald-400 font-medium">{selectedWord.translation}</p>
              {selectedWord.grammarTip && (
                <p className="text-xs text-text-muted mt-2 leading-relaxed border-t border-border-subtle pt-2">
                  {selectedWord.grammarTip}
                </p>
              )}
            </div>
            <button
              onClick={() => setSelectedWord(null)}
              className="p-2 bg-bg-elevated hover:bg-bg-elevated-hover rounded-full transition-colors shrink-0"
            >
              <X size={16} className="text-text-muted" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedVocabWord && (
          <VocabDetailModal
            vocab={selectedVocabWord}
            isOpen={!!selectedVocabWord}
            targetLanguage={content.targetLanguage}
            onClose={() => setSelectedVocabWord(null)}
          />
        )}
      </AnimatePresence>

      <InfographicModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        content={getShareableContent()}
      />
    </div>
  );
};

export default ReadingLounge;
