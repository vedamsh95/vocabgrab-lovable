import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Scale, Shuffle, Compass, ArrowRight } from 'lucide-react';
import type {
  SyntaxBalanceScalePhase,
  ConceptBreakdownPhase,
  RealWorldPracticePhase,
  CheatCodeTransformationResult,
  CheatCodeProgress,
} from '../../types/schema';
import { AppSegmentedPills } from '../Common/AppSegmentedPills';
import { SyntaxBalanceScale } from './SyntaxBalanceScale';
import { TransformationChallenge } from './TransformationChallenge';
import { RealWorldPractice } from './RealWorldPractice';

type SubStage = 'assembly' | 'transform' | 'realworld';

interface ConfidenceCheckProps {
  syntaxData?: SyntaxBalanceScalePhase;
  conceptData?: ConceptBreakdownPhase;
  realWorldData?: RealWorldPracticePhase;
  progress?: CheatCodeProgress;
  onTransformResult?: (result: CheatCodeTransformationResult) => void;
  onComplete?: () => void;
}

const SUB_STAGE_OPTIONS: { value: SubStage; label: string }[] = [
  { value: 'assembly', label: '🔧 Assembly' },
  { value: 'transform', label: '🔀 Transform' },
  { value: 'realworld', label: '🌍 Real World' },
];

/**
 * Phase 4 — Confidence Check
 * Container that orchestrates 3 sub-stages of combined practice.
 */
export const ConfidenceCheck: React.FC<ConfidenceCheckProps> = ({
  syntaxData,
  conceptData,
  realWorldData,
  progress,
  onTransformResult,
  onComplete,
}) => {
  const [stage, setStage] = useState<'intro' | 'exercises'>('intro');
  const [currentSubStage, setCurrentSubStage] = useState<SubStage>('assembly');
  const [completedSubStages, setCompletedSubStages] = useState<SubStage[]>([]);

  const handleSubStageComplete = (completed: SubStage) => {
    const updated = [...completedSubStages, completed];
    setCompletedSubStages(updated);

    // Auto-advance to next incomplete sub-stage
    const nextStage = SUB_STAGE_OPTIONS.find((s) => !updated.includes(s.value));
    if (nextStage) {
      setCurrentSubStage(nextStage.value);
    } else {
      // All done
      onComplete?.();
    }
  };

  if (stage === 'intro') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl mx-auto flex flex-col space-y-6"
      >
        <div className="bg-bg-surface rounded-2xl p-8 border border-primary/20 shadow-lg relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-primary/20 rounded-2xl text-primary">
              <Target className="w-10 h-10" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-4">Phase 4: Confidence Check</h2>
          <p className="text-lg text-text-secondary mb-2 leading-relaxed">
            Time to practice everything you've learned. Three types of challenges await:
          </p>
          <div className="flex flex-col gap-3 text-left max-w-md mx-auto my-6">
            <div className="flex items-center gap-3 text-sm text-text-secondary">
              <Scale className="w-5 h-5 text-cyan-500 shrink-0" />
              <span>
                <strong>Assembly</strong> — Build sentences from fragments
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm text-text-secondary">
              <Shuffle className="w-5 h-5 text-amber-500 shrink-0" />
              <span>
                <strong>Transform</strong> — Apply grammar transformations
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm text-text-secondary">
              <Compass className="w-5 h-5 text-emerald-500 shrink-0" />
              <span>
                <strong>Real World</strong> — Construct responses in context
              </span>
            </div>
          </div>
          <button
            onClick={() => setStage('exercises')}
            className="btn-primary inline-flex items-center gap-2 px-8 py-3 rounded-xl font-bold"
          >
            <span>Start Practice</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6">
      {/* Sub-stage Pills */}
      <AppSegmentedPills
        options={SUB_STAGE_OPTIONS.map((o) => ({
          ...o,
          label: completedSubStages.includes(o.value) ? `✅ ${o.label}` : o.label,
        }))}
        value={currentSubStage}
        onChange={setCurrentSubStage}
      />

      {/* Sub-stage Content */}
      <AnimatePresence mode="wait">
        {currentSubStage === 'assembly' && syntaxData && (
          <motion.div
            key="assembly"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <SyntaxBalanceScale
              data={syntaxData}
              onComplete={() => handleSubStageComplete('assembly')}
            />
          </motion.div>
        )}

        {currentSubStage === 'transform' && conceptData && (
          <motion.div
            key="transform"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <TransformationChallenge
              data={conceptData}
              previousResults={progress?.transformation_results}
              onResult={onTransformResult}
              onComplete={() => handleSubStageComplete('transform')}
            />
          </motion.div>
        )}

        {currentSubStage === 'realworld' && realWorldData && (
          <motion.div
            key="realworld"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <RealWorldPractice
              data={realWorldData}
              onComplete={() => handleSubStageComplete('realworld')}
            />
          </motion.div>
        )}

        {/* Fallback for missing data */}
        {((currentSubStage === 'assembly' && !syntaxData) ||
          (currentSubStage === 'transform' && !conceptData) ||
          (currentSubStage === 'realworld' && !realWorldData)) && (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 text-text-muted"
          >
            <p className="font-bold">No data available for this practice type.</p>
            <button
              onClick={() => {
                handleSubStageComplete(currentSubStage);
              }}
              className="mt-4 text-sm text-primary font-bold hover:underline"
            >
              Skip to next →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ConfidenceCheck;
