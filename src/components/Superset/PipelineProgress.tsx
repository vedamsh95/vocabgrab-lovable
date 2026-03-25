import React from 'react';
import { clsx } from 'clsx';
import { AlertCircle, Check, Circle, Loader2 } from 'lucide-react';
import type { SupersetPipelineStep, SupersetProgressEvent } from '../../types/superset';

interface PipelineProgressProps {
  currentStep: SupersetPipelineStep | null;
  progressPercent: number;
  events: SupersetProgressEvent[];
  isRunning?: boolean;
  className?: string;
}

type StepStatus = 'idle' | 'running' | 'succeeded' | 'failed';

const STEP_ORDER: SupersetPipelineStep[] = [
  'vocab',
  'cheat_codes',
  'reading',
  'blueprints',
  'assemble',
  'save',
];

const STEP_LABELS: Record<SupersetPipelineStep, string> = {
  vocab: 'Vocabulary Seed',
  cheat_codes: 'Grammar Spine',
  reading: 'Reading World',
  blueprints: 'Applied Blueprints',
  assemble: 'Assemble Set',
  save: 'Save',
};

function getLatestEventForStep(
  events: SupersetProgressEvent[],
  step: SupersetPipelineStep,
): SupersetProgressEvent | undefined {
  for (let i = events.length - 1; i >= 0; i -= 1) {
    if (events[i].step === step) return events[i];
  }
  return undefined;
}

function getStepStatus(
  step: SupersetPipelineStep,
  currentStep: SupersetPipelineStep | null,
  events: SupersetProgressEvent[],
): StepStatus {
  const latest = getLatestEventForStep(events, step);

  if (latest?.status === 'failed') return 'failed';
  if (latest?.status === 'succeeded') return 'succeeded';
  if (latest?.status === 'running') return 'running';
  if (currentStep === step) return 'running';

  return 'idle';
}

function StatusIcon({ status }: { status: StepStatus }) {
  if (status === 'running') {
    return <Loader2 size={14} className="animate-spin" />;
  }

  if (status === 'succeeded') {
    return <Check size={14} />;
  }

  if (status === 'failed') {
    return <AlertCircle size={14} />;
  }

  return <Circle size={12} />;
}

export const PipelineProgress: React.FC<PipelineProgressProps> = ({
  currentStep,
  progressPercent,
  events,
  isRunning = false,
  className,
}) => {
  const latestMessage = events.length > 0 ? events[events.length - 1]?.message : null;
  const latestError =
    [...events].reverse().find((event) => event.status === 'failed')?.error || null;

  return (
    <div
      className={clsx(
        'rounded-2xl border border-border-default bg-bg-surface/80 backdrop-blur-sm',
        className,
      )}
    >
      <div className="p-5 border-b border-border-default">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
              Superset Pipeline
            </p>
            <h3 className="mt-1 text-base font-bold text-text-primary">
              Connected study-set generation
            </h3>
            <p className="mt-1 text-sm text-text-muted">
              {latestError
                ? latestError
                : latestMessage ||
                  'Your vocab, grammar, reading, and blueprint layers will build in sequence.'}
            </p>
          </div>

          <div
            className={clsx(
              'shrink-0 rounded-full px-3 py-1 text-xs font-bold border',
              latestError
                ? 'border-error/30 bg-error/10 text-error'
                : isRunning
                  ? 'border-primary/30 bg-primary/10 text-primary'
                  : 'border-border-default bg-bg-elevated text-text-muted',
            )}
          >
            {Math.max(0, Math.min(100, Math.round(progressPercent)))}%
          </div>
        </div>

        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-bg-elevated">
            <div
              className={clsx(
                'h-full rounded-full transition-all duration-500',
                latestError ? 'bg-error' : 'bg-primary',
              )}
              style={{
                width: `${Math.max(0, Math.min(100, progressPercent))}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {STEP_ORDER.map((step, index) => {
            const status = getStepStatus(step, currentStep, events);
            const latest = getLatestEventForStep(events, step);

            return (
              <div
                key={step}
                className={clsx(
                  'rounded-xl border p-4 transition-all',
                  status === 'succeeded' &&
                    'border-primary/30 bg-linear-to-br from-primary/10 to-emerald-500/5',
                  status === 'running' && 'border-primary/40 bg-primary/5',
                  status === 'failed' && 'border-error/30 bg-error/5',
                  status === 'idle' && 'border-border-default bg-bg-base/40',
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={clsx(
                      'flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold',
                      status === 'succeeded' && 'border-primary/30 bg-primary/10 text-primary',
                      status === 'running' && 'border-primary/40 bg-primary/10 text-primary',
                      status === 'failed' && 'border-error/30 bg-error/10 text-error',
                      status === 'idle' && 'border-border-default bg-bg-elevated text-text-muted',
                    )}
                  >
                    {status === 'idle' ? index + 1 : <StatusIcon status={status} />}
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-bold text-text-primary">{STEP_LABELS[step]}</div>
                    <div className="text-xs text-text-muted">
                      {status === 'running'
                        ? 'In progress'
                        : status === 'succeeded'
                          ? 'Completed'
                          : status === 'failed'
                            ? 'Failed'
                            : 'Waiting'}
                    </div>
                  </div>
                </div>

                {latest?.message && (
                  <p className="mt-3 text-xs leading-relaxed text-text-muted">{latest.message}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PipelineProgress;
