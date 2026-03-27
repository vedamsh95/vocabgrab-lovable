import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, X } from 'lucide-react';
import { useTTS } from '../../hooks/useTTS';
import type { VocabItem } from '../../types/schema';

interface Props {
  vocab: VocabItem;
  isOpen: boolean;
  onClose: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  targetLanguage?: string;
}

// Legacy compat helpers
const isObjForm = (f: any): f is { label: string; value: string; translation?: string } =>
  typeof f === 'object' && f !== null && 'label' in f;
const isObjCol = (c: any): c is { phrase: string; translation: string } =>
  typeof c === 'object' && c !== null && 'phrase' in c;

export const VocabDetailModal: React.FC<Props> = ({
  vocab,
  isOpen,
  onClose,
  onNext,
  onPrev,
  targetLanguage,
}) => {
  const { speak } = useTTS();

  if (!isOpen) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={vocab.word}
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -20, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl bg-bg-surface/95 backdrop-blur-xl border border-border-default rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto shadow-2xl transition-all touch-none"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            const swipeThreshold = 50;
            if (info.offset.x < -swipeThreshold && onNext) {
              onNext();
            } else if (info.offset.x > swipeThreshold && onPrev) {
              onPrev();
            }
          }}
        >
          {/* ── Drag Handle (mobile) + Close ── */}
          <div className="sticky top-0 z-10 flex items-center justify-between px-5 pt-3 pb-2 bg-bg-surface/80 backdrop-blur-md border-b border-border-subtle">
            <div className="w-10 h-1 bg-border-default rounded-full sm:hidden absolute left-1/2 -translate-x-1/2 top-1.5" />
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-[0.15em]">
              Word Detail
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-bg-elevated transition-colors text-text-muted hover:text-text-primary"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-4 sm:p-5 pb-[calc(5.5rem+var(--safe-bottom,0px))] grid grid-cols-2 gap-3">
            {/* ━━━ HERO: Vertical Word + TTS + Translation ━━━ */}
            <div className="col-span-2 bg-primary/8 border border-primary/20 rounded-2xl p-5 flex flex-col items-start gap-4">
              <div className="flex items-start gap-4 w-full">
                <button
                  onClick={() => speak(vocab.word, targetLanguage)}
                  className="w-12 h-12 rounded-full bg-primary/15 text-primary flex items-center justify-center hover:bg-primary/25 active:scale-95 transition-all shrink-0 mt-1"
                >
                  <Volume2 size={24} />
                </button>
                <div className="min-w-0 flex-1">
                  <h2 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight leading-none break-words whitespace-normal">
                    {vocab.word}
                  </h2>
                  {vocab.pronunciation && (
                    <p className="text-xs font-mono text-primary/70 dark:text-primary/60 font-semibold leading-none mt-2">
                      /{vocab.pronunciation}/
                    </p>
                  )}
                </div>
              </div>

              <div className="w-full h-px bg-primary/10 mx-auto" />

              <div className="w-full pl-1">
                <p className="text-lg sm:text-xl text-text-primary font-bold leading-tight break-words whitespace-normal opacity-90">
                  {vocab.translation}
                </p>
              </div>
            </div>

            {/* ━━━ WORD FORMS — full width, purple ━━━ */}
            {vocab.coreForms && vocab.coreForms.length > 0 && (
              <div className="col-span-2 bg-purple-500/8 border border-purple-500/20 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <h3 className="text-[11px] font-black text-purple-700 dark:text-purple-400 uppercase tracking-tight">
                    Grammatical Forms
                  </h3>
                  {vocab.partOfSpeech && (
                    <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-purple-700 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md">
                      {vocab.partOfSpeech}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0">
                  {vocab.coreForms.map((form, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between py-2 border-b border-purple-500/10 last:sm:border-b-0 [&:nth-last-child(2)]:sm:border-b-0 last:border-0 gap-4"
                    >
                      {isObjForm(form) ? (
                        <>
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            <button
                              onClick={() => speak(form.value, targetLanguage)}
                              className="mt-0.5 p-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 transition-colors shrink-0"
                            >
                              <Volume2 size={11} />
                            </button>
                            <span className="text-[10px] font-black text-purple-700 dark:text-purple-300 uppercase leading-tight pt-0.5">
                              {form.label}
                            </span>
                          </div>
                          <div className="text-right flex-1 min-w-0">
                            <span className="text-sm font-bold text-text-primary block leading-none break-words">
                              {form.value}
                            </span>
                            {form.translation && (
                              <span className="text-[10px] font-semibold text-text-muted block mt-1 opacity-70 leading-tight break-words">
                                {form.translation}
                              </span>
                            )}
                          </div>
                        </>
                      ) : (
                        <span className="text-sm font-bold text-text-primary">
                          {form as unknown as string}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ━━━ COMMON PHRASES — full width, teal ━━━ */}
            {vocab.collocations && vocab.collocations.length > 0 && (
              <div className="col-span-2 bg-teal-500/8 border border-teal-500/20 rounded-2xl p-4">
                <h3 className="text-[11px] font-black text-teal-700 dark:text-teal-400 uppercase tracking-tight mb-2.5">
                  Common Phrases
                </h3>
                <div className="space-y-0">
                  {vocab.collocations.map((col, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-4 py-2 border-b border-teal-500/10 last:border-0"
                    >
                      {isObjCol(col) ? (
                        <>
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            <button
                              onClick={() => speak(col.phrase, targetLanguage)}
                              className="mt-0.5 p-1 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 hover:bg-teal-500/20 transition-colors shrink-0"
                            >
                              <Volume2 size={12} />
                            </button>
                            <span className="text-sm font-bold text-text-primary leading-tight break-words">
                              {col.phrase}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-text-secondary text-right flex-1 leading-tight break-words pt-0.5">
                            {col.translation}
                          </span>
                        </>
                      ) : (
                        <span className="text-sm font-bold text-text-primary">
                          {col as unknown as string}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ━━━ DON'T CONFUSE — half width, rose ━━━ */}
            {vocab.contextClash && (
              <div className="col-span-1 bg-rose-500/8 border border-rose-500/20 rounded-2xl p-4">
                <h3 className="text-[11px] font-black text-rose-700 dark:text-rose-400 uppercase tracking-tight mb-2">
                  Don't Confuse
                </h3>
                <div className="flex items-center gap-2 mb-1">
                  <button
                    onClick={() => speak(vocab.contextClash!.relatedWord, targetLanguage)}
                    className="p-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors shrink-0"
                  >
                    <Volume2 size={11} />
                  </button>
                  <p className="text-sm font-black text-rose-700 dark:text-rose-400">
                    {vocab.contextClash.relatedWord}
                  </p>
                </div>
                <p className="text-xs font-medium text-text-secondary leading-relaxed">
                  {vocab.contextClash.difference}
                </p>
              </div>
            )}

            {/* ━━━ EXAMPLE — half or full width, amber ━━━ */}
            {vocab.exampleSentence && (
              <div
                className={`${vocab.contextClash ? 'col-span-1' : 'col-span-2'} bg-amber-500/8 border border-amber-500/20 rounded-2xl p-4`}
              >
                <h3 className="text-[11px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-tight mb-2">
                  Example
                </h3>
                <div className="flex items-start gap-2">
                  <button
                    onClick={() => speak(vocab.exampleSentence!, targetLanguage)}
                    className="mt-0.5 p-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition-colors shrink-0"
                  >
                    <Volume2 size={12} />
                  </button>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-text-primary leading-snug">
                      {vocab.exampleSentence}
                    </p>
                    {vocab.exampleTranslation && (
                      <p className="text-xs font-medium text-text-secondary mt-1.5">
                        {vocab.exampleTranslation}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};
