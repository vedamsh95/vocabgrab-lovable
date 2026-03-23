import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  LayoutGrid,
  Type,
  ListChecks,
  Zap,
  Puzzle,
  Ear,
  Eye,
  Sparkles,
} from 'lucide-react';
import { getActiveSet } from '../../lib/storage';
import { supabase } from '../../lib/auth';
import { useProgressStore } from '../../store/useProgressStore';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
// Logo import removed
import HelpButton from '../Common/HelpButton';
import { shuffleArray } from '../../utils/secureRandom';

import ClozeInput from './ClozeInput';
import ChoiceGroup from './ChoiceGroup';
import SpeedMatchGame from './SpeedMatchGame';
import SentenceBuilderGame from './SentenceBuilderGame';
import AudioMatchGame from './AudioMatchGame';
import RunwayReader from './RunwayReader';

type Tab = 'vocab' | 'fill' | 'choice' | 'speed' | 'builder' | 'audio' | 'rsvp';

import type { StudySet } from '../../types/schema';

const PracticeArena: React.FC<{ embedded?: boolean; activeSet?: StudySet }> = ({
  embedded,
  activeSet: propSet,
}) => {
  const [userId, setUserId] = useState<string | undefined>();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUserId(data.user.id);
    });
  }, []);

  const activeSet = propSet || (userId ? getActiveSet(userId) : null);
  const [activeTab, setActiveTab] = useState<Tab>('vocab');
  const [progress, setProgress] = useState(0);
  const addXP = useProgressStore((state) => state.addXP);
  const [resetKey, setResetKey] = useState(0);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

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
          <h1 className="text-4xl md:text-5xl font-black text-text-primary mb-6">Skill Arena</h1>
          <p className="text-xl text-text-muted mb-10 leading-relaxed">
            Sharpen your skills with targeted exercises. Engage in{' '}
            <span className="text-warning font-bold">
              Fill-in-Blanks, Listening Drills, and Speed Contests
            </span>{' '}
            to lock in your knowledge.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/import"
              className="px-8 py-4 bg-warning hover:bg-warning/80 text-bg-base rounded-xl font-bold text-lg shadow-lg shadow-warning/20 transition-all hover:scale-105 flex items-center gap-2"
            >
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

  // Calculate total for current tab
  const getTotalQuestions = () => {
    switch (activeTab) {
      case 'vocab':
        return shuffledVocab.length;
      case 'fill':
        return fillInBlanks.length;
      case 'choice':
        return multipleChoice.length;
      default:
        return 0; // Games handle their own progress
    }
  };

  const handleQuestionComplete = (isCorrect: boolean = true) => {
    // Defaults to true if passed from components that only submit correct
    if (isCorrect) {
      setProgress((prev) => Math.min(prev + 1, getTotalQuestions()));
      addXP(10);
    }
  };

  const handleResetAll = () => {
    setResetKey((prev) => prev + 1);
    setProgress(0);
    setRevealedAnswers({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleRevealAnswer = (key: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const tabs: { id: Tab; label: string; icon: typeof LayoutGrid }[] = [
    { id: 'vocab', label: 'Vocabulary', icon: LayoutGrid },
    { id: 'fill', label: 'Fill Blanks', icon: Type },
    { id: 'choice', label: 'Multiple Choice', icon: ListChecks },
    { id: 'speed', label: 'Speed Match', icon: Zap },
    { id: 'builder', label: 'Builder', icon: Puzzle },
    { id: 'audio', label: 'Audio Match', icon: Ear },
    { id: 'rsvp', label: 'RSVP Reader', icon: Eye },
  ];

  return (
    <div
      className={clsx(embedded ? 'pb-0 p-0' : 'pb-32 min-h-screen p-6 md:p-8 max-w-5xl mx-auto')}
    >
      {/* Header */}
      <header
        className={clsx(
          'z-20 border-b border-border-subtle bg-bg-base/95 backdrop-blur-xl',
          embedded
            ? 'sticky top-0 pt-2 pb-2'
            : 'mb-8 sticky top-0 py-4 -mx-6 px-6 md:-mx-8 md:px-8',
        )}
      >
        {!embedded && (
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              {/* Logo removed */}
              <Link
                to="/dashboard"
                className="p-2 bg-bg-elevated rounded-full hover:bg-bg-surface transition-colors"
              >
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
                    <div className="text-sm text-text-primary font-bold">
                      {progress} / {getTotalQuestions()}
                    </div>
                    <div className="text-xs text-text-muted">Completed</div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-bg-elevated p-1">
                    <div
                      className="w-full h-full rounded-full border-4 border-primary/20 flex items-center justify-center relative"
                      style={{
                        background: `conic-gradient(var(--color-primary) ${(progress / getTotalQuestions()) * 360}deg, transparent 0deg)`,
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
            <h2 className="text-sm font-bold text-text-muted uppercase tracking-wider">
              Skill Exercises
            </h2>
            <div className="flex items-center gap-4">
              <span className="text-xs text-text-muted">
                {progress} / {getTotalQuestions()} Completed
              </span>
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
                onClick={() => {
                  setActiveTab(tab.id as Tab);
                  setProgress(0);
                }}
                className={clsx(
                  'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap',
                  isActive
                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                    : 'bg-bg-elevated text-text-muted hover:bg-bg-surface hover:text-text-primary',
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
            {/* VOCABULARY TAB */}
            {activeTab === 'vocab' && (
              <div className="space-y-2">
                {shuffledVocab.map((word, i) =>
                  (() => {
                    const revealKey = `vocab-${i}-${word.word}`;
                    const isRevealed = Boolean(revealedAnswers[revealKey]);

                    return (
                      <div key={i} className="glass-card p-3 border-l-2 border-l-indigo-500/40">
                        <div className="flex flex-col gap-2 md:flex-row md:items-start md:gap-4">
                          <div className="flex items-start gap-3 md:gap-4 md:shrink-0">
                            <span className="w-7 shrink-0 text-xs font-mono text-text-muted text-right pt-0.5">
                              {i + 1}.
                            </span>
                            <div className="min-w-0 flex-1 md:flex-none md:min-w-[14rem] md:max-w-[24rem] md:mr-12 text-sm md:text-base font-medium text-text-secondary whitespace-normal break-words leading-snug">
                              {word.translation}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 min-w-0 md:flex-1">
                            <div className="min-w-0 flex-1">
                              <ClozeInput
                                answer={word.word}
                                onComplete={handleQuestionComplete}
                                size="sm"
                              />
                            </div>
                            <button
                              onClick={() => toggleRevealAnswer(revealKey)}
                              className="shrink-0 px-2 py-1 rounded-md text-xs font-medium bg-bg-elevated text-text-muted hover:text-text-primary hover:bg-bg-surface transition-colors"
                            >
                              {isRevealed ? 'Hide' : 'Reveal'}
                            </button>
                          </div>
                        </div>
                        {isRevealed ? (
                          <div className="mt-2 pl-10 md:pl-11 text-xs text-primary font-mono">
                            Answer: {word.word}
                          </div>
                        ) : null}
                      </div>
                    );
                  })(),
                )}
              </div>
            )}

            {/* FILL IN BLANKS TAB */}
            {activeTab === 'fill' && (
              <div className="space-y-3">
                {activeSet.exercises?.fillInBlanks?.length > 0 ? (
                  activeSet.exercises.fillInBlanks.map((ex, i) => {
                    const revealKey = `fill-${ex.id || i}`;
                    const isRevealed = Boolean(revealedAnswers[revealKey]);

                    return (
                      <div
                        key={ex.id || i}
                        className="glass-card p-3 md:p-4 border-l-2 border-l-purple-500/40"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-text-muted bg-bg-elevated px-2 py-1 rounded-md">
                            #{i + 1}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleRevealAnswer(revealKey)}
                              className="px-2 py-1 rounded-md text-xs font-medium bg-bg-elevated text-text-muted hover:text-text-primary hover:bg-bg-surface transition-colors"
                            >
                              {isRevealed ? 'Hide' : 'Reveal'}
                            </button>
                          </div>
                        </div>
                        <p className="text-sm md:text-base font-medium text-text-primary leading-relaxed">
                          {ex.question.split('___').map((part, index, arr) => (
                            <React.Fragment key={index}>
                              {part}
                              {index < arr.length - 1 && (
                                <span className="inline-block mx-1 align-middle">
                                  <ClozeInput
                                    answer={ex.answer}
                                    hint={activeSet.vocabulary?.find(v => v.word.toLowerCase() === ex.answer.toLowerCase())?.translation}
                                    onComplete={handleQuestionComplete}
                                    size="sm"
                                  />
                                </span>
                              )}
                            </React.Fragment>
                          ))}
                        </p>
                        {isRevealed ? (
                          <div className="mt-2 text-xs text-primary font-mono">
                            Answer: {ex.answer}
                          </div>
                        ) : null}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center p-10 text-text-muted">
                    No fill-in-the-blank exercises found.
                  </div>
                )}
              </div>
            )}

            {/* MULTIPLE CHOICE TAB */}
            {activeTab === 'choice' && (
              <div className="space-y-3">
                {activeSet.exercises?.multipleChoice?.length > 0 ? (
                  activeSet.exercises.multipleChoice.map((ex, i) => {
                    const revealKey = `choice-${ex.id || i}`;
                    const isRevealed = Boolean(revealedAnswers[revealKey]);

                    return (
                      <div
                        key={ex.id || i}
                        className="glass-card p-3 md:p-4 border-l-2 border-l-sky-500/40"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-text-muted bg-bg-elevated px-2 py-1 rounded-md">
                            #{i + 1}
                          </span>
                          <button
                            onClick={() => toggleRevealAnswer(revealKey)}
                            className="px-2 py-1 rounded-md text-xs font-medium bg-bg-elevated text-text-muted hover:text-text-primary hover:bg-bg-surface transition-colors"
                          >
                            {isRevealed ? 'Hide' : 'Reveal'}
                          </button>
                        </div>
                        <h3 className="text-sm md:text-base font-semibold text-text-primary mb-3 leading-snug">
                          {ex.question}
                        </h3>
                        <ChoiceGroup
                          options={ex.options}
                          correctAnswer={ex.answer}
                          onComplete={handleQuestionComplete}
                        />
                        {isRevealed ? (
                          <div className="mt-2 text-xs text-primary font-mono">
                            Answer: {ex.answer}
                          </div>
                        ) : null}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center p-10 text-text-muted">
                    No multiple choice exercises found.
                  </div>
                )}
              </div>
            )}

            {/* OTHER TABS */}
            {activeTab === 'speed' && (
              <div className="glass-card p-4 md:p-8">
                <SpeedMatchGame vocabulary={activeSet.vocabulary} />
              </div>
            )}

            {activeTab === 'builder' && (
              <div className="glass-card p-4 md:p-8">
                <SentenceBuilderGame vocabulary={activeSet.vocabulary} />
              </div>
            )}

            {activeTab === 'audio' && (
              <div className="glass-card p-4 md:p-8">
                <AudioMatchGame vocabulary={activeSet.vocabulary} />
              </div>
            )}

            {activeTab === 'rsvp' && (
              <div className="glass-card p-4 md:p-8 min-h-[400px]">
                <RunwayReader
                  text={
                    activeSet.readingSections?.[0]?.content.map((s) => s.sentence).join(' ') ||
                    activeSet.vocabulary.map((v) => v.exampleSentence).join('. ')
                  }
                  initialWpm={300}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PracticeArena;
