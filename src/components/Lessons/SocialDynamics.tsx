import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, AlertTriangle, ShieldAlert, CheckCircle, ChevronRight, Brain, Ear, Activity, RefreshCw, Target } from 'lucide-react';
import { clsx } from 'clsx';
import type { BlueprintLesson, ArchetypePreview } from '../../types/schema';
import TTSButton from '../Common/TTSButton';
import { ArchetypeSwapModal } from './ArchetypeSwapModal';
import { updateStudySet } from '../../lib/storage';

interface SocialDynamicsProps {
  lesson: BlueprintLesson;
  activeSet?: any;
  activePathIndex: number;
  setActivePathIndex: (idx: number) => void;
  onComplete: () => void;
}

export const SocialDynamics: React.FC<SocialDynamicsProps> = ({
  lesson,
  activeSet,
  activePathIndex: _activePathIndex,
  setActivePathIndex,
  onComplete,
}) => {
  const targetLanguage = activeSet?.targetLanguage || 'English';
  // Legacy V1 State
  const paths = lesson.specialist_paths || [];
  const [selectedArchetypeIndex, setSelectedArchetypeIndex] = useState<number | null>(null);
  const [dilemmaAnswer, setDilemmaAnswer] = useState<string | null>(null);
  const [showUnspokenRule, setShowUnspokenRule] = useState(false);

  // V2 State
  const isV2 = !!lesson.init_data;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [revealedInsights, setRevealedInsights] = useState<Set<number>>(new Set());

  // Archetypes state (starts with generated, can be swapped)
  const [archetypes, setArchetypes] = useState<ArchetypePreview[]>(
    lesson.init_data?.archetype_previews || []
  );

  // Tone game state
  const [guessedCards, setGuessedCards] = useState<Set<string>>(new Set()); // archetype IDs that have been flipped

  // Swap Modal
  const [isSwapModalOpen, setIsSwapModalOpen] = useState(false);
  const [swappingId, setSwappingId] = useState<string | null>(null);

  // --- LEGACY V1 HANDLERS ---
  const handleSelectLegacyArchetype = (idx: number) => {
    setSelectedArchetypeIndex(idx);
    setActivePathIndex(idx);
    setDilemmaAnswer(null);
    setShowUnspokenRule(false);
  };

  const handleDilemmaSubmit = (option: string) => {
    setDilemmaAnswer(option);
    setTimeout(() => setShowUnspokenRule(true), 600);
  };

  if (!isV2) {
    // =======================================================================
    // LEGACY V1 RENDER
    // =======================================================================
    const activePath = selectedArchetypeIndex !== null ? paths[selectedArchetypeIndex] : null;

    if (paths.length === 0) {
      return (
        <div className="p-8 text-center bg-bg-surface border border-border-default rounded-2xl text-text-muted">
          No Social Dynamics data found for this scenario.
        </div>
      );
    }

    return (
      <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        {/* Context Header */}
        <div className="bg-gradient-to-r from-bg-surface-hover to-bg-surface p-6 md:p-8 rounded-3xl border border-border-default shadow-sm">
          <div className="flex items-center gap-3 text-primary mb-4">
            <span className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-bold uppercase tracking-wider">
              Phase 1
            </span>
            <span className="text-xl md:text-2xl font-bold text-text-primary">Read the Room</span>
          </div>
          <p className="text-text-secondary text-lg leading-relaxed max-w-3xl mb-4">
            Before deciding <em>how</em> to speak, you must read the room. Assess the situation and
            choose your target.
          </p>
          {lesson.situation_description && (
            <div className="p-4 bg-bg-elevated rounded-xl border border-border-subtle inline-block max-w-full">
              <span className="text-xs font-bold uppercase tracking-widest text-text-muted block mb-1">
                Current Situation
              </span>
              <span className="text-text-primary text-base font-medium">
                {lesson.situation_description}
              </span>
            </div>
          )}
        </div>

        {/* Archetype Selection */}
        {!activePath ? (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Users className="text-primary" size={20} />
              Select who you are dealing with:
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {paths.map((path, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectLegacyArchetype(idx)}
                  className="text-left group bg-bg-surface border border-border-default p-5 rounded-2xl hover:bg-bg-elevated transition-colors hover:border-primary/50 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-3 opacity-5 text-primary">
                    <Brain size={64} />
                  </div>
                  <h4 className="font-bold text-lg text-primary mb-1 relative z-10">
                    {path.archetype.name}
                  </h4>
                  <p className="text-text-secondary text-sm mb-4 relative z-10 font-medium">
                    Trait: <span className="text-text-primary">{path.archetype.trait}</span>
                  </p>
                  <div className="p-3 bg-bg-base rounded-xl border border-border-default relative z-10">
                    <span className="text-[10px] uppercase font-bold text-text-muted block mb-1 tracking-wider">
                      Opponent Opens With
                    </span>
                    <p className="text-sm text-text-primary font-medium italic">
                      "{path.archetype.opening_statement}"
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Selected Archetype Display */}
            <div className="flex flex-col md:flex-row gap-4 items-stretch">
              <div className="flex-1 bg-gradient-to-br from-primary/10 to-transparent p-6 rounded-2xl border border-primary/20 relative overflow-hidden group">
                <button
                  onClick={() => {
                    setSelectedArchetypeIndex(null);
                    setActivePathIndex(0);
                  }}
                  className="absolute top-4 right-4 text-xs font-bold text-text-muted hover:text-primary transition-colors underline"
                >
                  Change Target
                </button>
                <span className="text-primary text-[10px] uppercase tracking-widest font-bold mb-2 block">
                  Target Locked
                </span>
                <h3 className="text-3xl font-black text-white mb-2">{activePath.archetype.name}</h3>
                <p className="text-text-primary font-medium mb-4">{activePath.archetype.trait}</p>

                <div className="flex items-start gap-3 p-4 bg-bg-surface/50 rounded-xl backdrop-blur-sm border border-border-default/50">
                  <ShieldAlert className="text-warning shrink-0 mt-0.5" size={18} />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-warning block mb-1">
                      Failure Stakes
                    </span>
                    <span className="text-sm text-text-secondary leading-snug">
                      {activePath.archetype.failure_stakes}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cultural Dilemma */}
            <div className="bg-bg-surface border border-border-default rounded-3xl p-6 md:p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5">
                <Brain size={120} />
              </div>

              <div className="relative z-10 max-w-2xl mx-auto">
                <span className="text-info text-xs font-bold uppercase tracking-widest mb-3 block flex items-center justify-center gap-2">
                  <AlertTriangle size={14} /> Cultural Dilemma
                </span>
                <h4 className="text-xl md:text-2xl font-bold text-text-primary text-center mb-8 leading-relaxed">
                  {activePath.cultural_dilemma.question}
                </h4>

                <div className="space-y-3">
                  {activePath.cultural_dilemma.options.map((option, idx) => {
                    const isSelected = dilemmaAnswer === option;
                    const isCorrect = option === activePath.cultural_dilemma.correct_answer;

                    let btnClass =
                      'bg-bg-elevated border-border-default hover:border-info/50 hover:bg-bg-elevated-hover text-text-primary';

                    if (dilemmaAnswer) {
                      if (isCorrect) {
                        btnClass = 'bg-success/10 border-success text-success-light';
                      } else if (isSelected) {
                        btnClass = 'bg-danger/10 border-danger text-danger-light opacity-50';
                      } else {
                        btnClass = 'bg-bg-elevated border-border-subtle opacity-50 grayscale';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={dilemmaAnswer !== null}
                        onClick={() => handleDilemmaSubmit(option)}
                        className={clsx(
                          'w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between',
                          btnClass,
                        )}
                      >
                        <span className="font-medium text-base">{option}</span>
                        {dilemmaAnswer && isCorrect && (
                          <CheckCircle size={20} className="text-success" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {showUnspokenRule && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-8 pt-8 border-t border-border-subtle"
                    >
                      <div className="bg-info/10 border border-info/20 p-6 rounded-2xl flex gap-4">
                        <div className="shrink-0 p-3 bg-info/20 rounded-full text-info h-fit">
                          <Brain size={24} />
                        </div>
                        <div>
                          <h5 className="font-bold text-info mb-2 text-lg">The Unspoken Rule</h5>
                          <p className="text-text-primary leading-relaxed pb-4">
                            {activePath.cultural_dilemma.unspoken_rule}
                          </p>

                          <button
                            onClick={onComplete}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-info hover:bg-info-hover text-white font-bold text-sm transition-all"
                          >
                            Proceed to The Arsenal <ChevronRight size={16} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =======================================================================
  // V2 RENDER
  // =======================================================================
  const initData = lesson.init_data!;

  const toggleInsight = (idx: number) => {
    setRevealedInsights(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleToneGuess = (archetypeId: string) => {
    setGuessedCards(prev => {
      const next = new Set(prev);
      next.add(archetypeId);
      return next;
    });
  };

  const openSwapModal = (archetypeId: string) => {
    setSwappingId(archetypeId);
    setIsSwapModalOpen(true);
  };

  const handleSwapComplete = (newArch: ArchetypePreview) => {
    const updatedArchetypes = archetypes.map(a => a.id === swappingId ? newArch : a);
    setArchetypes(updatedArchetypes);

    // Persist to local storage limits
    lesson.swap_count = (lesson.swap_count || 0) + 1;
    if (lesson.init_data) {
      lesson.init_data.archetype_previews = updatedArchetypes;
    }
    if (activeSet?.userId) {
      updateStudySet(activeSet, activeSet.userId);
    }

    setIsSwapModalOpen(false);
    setSwappingId(null);
  };

  const handleSelectV2Archetype = (_arch: ArchetypePreview, idx: number) => {
    // We update local state just for visual selection
    setSelectedArchetypeIndex(idx);
    setActivePathIndex(idx); // BlueprintView listens to this 
    // Wait, BlueprintView will use the activePathIndex to find the generated data in Phase 6.
    onComplete(); // Tells BlueprintView to switch to next tab (which will trigger Stage 2 generation in BlueprintView)
  };

  // Mock tone options for the Tone Decoder game
  const TONE_OPTIONS = ["Friendly", "Impatient", "Formal", "Sarcastic", "Curious", "Dismissive"];

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">

      {/* Context Header */}
      <div className="bg-gradient-to-r from-bg-surface-hover to-bg-surface p-6 md:p-8 rounded-3xl border border-border-default shadow-sm">
        <div className="flex items-center gap-3 text-primary mb-4">
          <span className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-bold uppercase tracking-wider">
            Phase 1
          </span>
          <span className="text-xl md:text-2xl font-bold text-text-primary">Read the Room</span>
        </div>

        {step === 1 && (
          <p className="text-text-secondary text-lg leading-relaxed max-w-3xl mb-4">
            Before stepping in, listen to the locals. Pay attention to the cultural undertones.
          </p>
        )}

        {step === 2 && (
          <p className="text-text-secondary text-lg leading-relaxed max-w-3xl mb-4">
            Now identify your target. Listen to their openers and guess their tone.
          </p>
        )}

        {initData.situation_description && (
          <div className="p-4 bg-bg-elevated rounded-xl border border-border-subtle inline-block max-w-full">
            <span className="text-xs font-bold uppercase tracking-widest text-text-muted block mb-1 flex items-center gap-1">
              <Activity size={12} /> Current Situation
            </span>
            <span className="text-text-primary text-base font-medium">
              {initData.situation_description}
            </span>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">

        {/* STEP 1: EAVESDROP MODE */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Ear className="text-primary" size={24} />
              <h3 className="text-xl font-bold text-text-primary">Eavesdrop</h3>
            </div>

            <div className="bg-bg-surface border border-border-default rounded-3xl p-6 space-y-4">
              {initData.eavesdrop_dialogue.map((line, idx) => {
                const isRevealed = revealedInsights.has(idx);
                return (
                  <div key={idx} className="flex gap-4 p-4 rounded-2xl bg-bg-base border border-border-subtle hover:border-primary/30 transition-colors">
                    <div className="shrink-0 mt-1">
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold font-mono">
                        {line.speaker.charAt(0)}
                      </div>
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-text-muted uppercase tracking-wider">{line.speaker}</span>
                        <TTSButton text={line.nativeText} language={targetLanguage} />
                      </div>
                      <p className="text-lg text-text-primary font-medium">{line.nativeText}</p>
                      <p className="text-sm text-text-secondary italic">"{line.translation}"</p>

                      {line.cultural_insight && (
                        <div className="pt-2">
                          <button
                            onClick={() => toggleInsight(idx)}
                            className={clsx(
                              "text-xs font-bold px-3 py-1.5 rounded-lg border flex items-center gap-2 transition-all",
                              isRevealed
                                ? "bg-info/10 text-info border-info/30"
                                : "bg-bg-elevated text-text-muted hover:text-info hover:border-info/30 border-border-default"
                            )}
                          >
                            <Brain size={14} />
                            {isRevealed ? "Hide Insight" : "Reveal Cultural Insight"}
                          </button>

                          <AnimatePresence>
                            {isRevealed && (
                              <motion.div
                                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
                                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="p-3 bg-info/5 border-l-2 border-info text-sm text-info-light leading-relaxed">
                                  {line.cultural_insight}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setStep(2)}
                className="btn-primary flex items-center gap-2 px-8 py-4 text-base"
              >
                Continue to Tone Decoder <ChevronRight size={20} />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: TONE DECODER & ARCHETYPE SELECTION */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6"
          >
            <div className="grid md:grid-cols-2 gap-6">
              {archetypes.map((arch, idx) => {
                const isFlipped = guessedCards.has(arch.id);

                // Deterministically pick 3 tones to show, ensuring one matches the "trait" vibe loosely 
                // (In reality we'd just put the trait as one option, but here we'll mix it)
                const options = [arch.trait, TONE_OPTIONS[idx % TONE_OPTIONS.length], TONE_OPTIONS[(idx + 2) % TONE_OPTIONS.length]].sort(() => Math.random() - 0.5);

                return (
                  <div key={arch.id} className="perspective-1000 h-[380px]">
                    <motion.div
                      className="w-full h-full relative preserve-3d transition-transform duration-700"
                      initial={false}
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                    >

                      {/* FRONT OF CARD (Unrevealed) */}
                      <div className="absolute inset-0 backface-hidden bg-bg-surface border border-border-default hover:border-primary/50 transition-colors rounded-3xl p-6 flex flex-col justify-between shadow-sm">

                        <div className="space-y-6 text-center pt-8">
                          <div className="w-16 h-16 bg-bg-elevated rounded-full flex items-center justify-center mx-auto text-text-muted mb-2">
                            <Ear size={28} />
                          </div>

                          <div>
                            <span className="text-xs uppercase tracking-widest font-bold text-primary block mb-3">Listen to their opener</span>
                            <div className="inline-block p-4 bg-primary/5 rounded-2xl border border-primary/20 relative">
                              <TTSButton text={arch.opening_statement} language={targetLanguage} />
                              <p className="mt-3 text-sm italic text-text-secondary">"{arch.opening_statement}"</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-8">
                          <p className="text-sm font-bold text-center mb-3 text-text-muted">What's their tone?</p>
                          <div className="flex flex-wrap justify-center gap-2">
                            {options.map((opt, i) => (
                              <button
                                key={i}
                                onClick={() => handleToneGuess(arch.id)}
                                className="px-3 py-1.5 rounded-lg border border-border-subtle bg-bg-base hover:bg-bg-elevated hover:text-primary transition-colors text-xs font-medium"
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* BACK OF CARD (Revealed) */}
                      <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-bg-surface to-bg-elevated border border-primary/30 rounded-3xl p-6 flex flex-col justify-between shadow-lg">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-emerald-500/20 text-emerald-400 mb-2">
                                {arch.is_custom ? 'Custom Target' : 'Target Identified'}
                              </div>
                              <h3 className="text-2xl font-black text-text-primary">{arch.name}</h3>
                              <p className="text-primary font-medium">{arch.trait}</p>
                            </div>
                            <div className="p-3 bg-bg-base/50 rounded-full border border-border-default opacity-50">
                              <Brain size={24} />
                            </div>
                          </div>

                          <div className="p-3 bg-bg-base rounded-xl border border-border-default">
                            <span className="text-[10px] uppercase font-bold text-text-muted block mb-1">Opener</span>
                            <p className="text-sm text-text-secondary italic">"{arch.opening_statement}"</p>
                          </div>

                          <div className="flex gap-2 items-start p-3 bg-danger/5 border border-danger/10 rounded-xl">
                            <ShieldAlert className="text-danger shrink-0 mt-0.5" size={16} />
                            <div>
                              <span className="text-[10px] uppercase font-bold text-danger block mb-0.5">Failure Stakes</span>
                              <p className="text-xs text-text-secondary leading-snug">{arch.failure_stakes}</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-border-default flex flex-col gap-2">
                          <button
                            onClick={() => handleSelectV2Archetype(arch, idx)}
                            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-hover text-bg-base font-bold text-sm transition-colors flex items-center gap-2 justify-center"
                          >
                            <Target size={16} /> Select and Proceed
                          </button>

                          {((lesson.swap_count || 0) < 2) && (
                            <button
                              onClick={() => openSwapModal(arch.id)}
                              className="w-full py-2 rounded-xl bg-bg-surface hover:bg-bg-elevated border border-border-default text-text-muted hover:text-primary font-bold text-xs transition-colors flex items-center justify-center gap-2"
                            >
                              <RefreshCw size={14} /> Replace Archetype
                            </button>
                          )}
                        </div>
                      </div>

                    </motion.div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ArchetypeSwapModal
        isOpen={isSwapModalOpen}
        onClose={() => setIsSwapModalOpen(false)}
        onSwapComplete={handleSwapComplete}
        lesson={lesson}
        swapCount={lesson.swap_count || 0}
        activeSet={activeSet}
      />
    </div>
  );
};
