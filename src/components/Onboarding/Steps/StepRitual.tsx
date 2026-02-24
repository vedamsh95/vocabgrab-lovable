import React from 'react';
import type { StepProps } from '../types';
import { clsx } from 'clsx';
import { Clock, Zap, Coffee } from 'lucide-react';

const StepRitual: React.FC<StepProps> = ({ data, updateData }) => {
  const options = [
    { id: '15min', icon: Zap, label: 'Casual (15m)', desc: 'A quick daily spark.' },
    { id: '30min', icon: Coffee, label: 'Steady (30m)', desc: 'The perfect coffee break.' },
    { id: '1h', icon: Clock, label: 'Intense (1h)', desc: 'Deep dive mastery.' },
  ];

  return (
    <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">The Ritual</h1>
      <p className="text-sm text-gray-500 mb-6">How much time can you dedicate?</p>

      <div className="space-y-2.5">
        {options.map((opt) => {
          const selected = data.timeCommitment === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => updateData({ timeCommitment: opt.id })}
              className={clsx(
                'w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left',
                selected
                  ? 'bg-primary/10 border-primary/50'
                  : 'bg-white/5 border-white/10 hover:bg-white/[0.08] hover:border-white/20',
              )}
            >
              <div
                className={clsx(
                  'p-2.5 rounded-lg shrink-0 transition-colors',
                  selected ? 'bg-primary/20 text-primary' : 'bg-white/5 text-gray-500',
                )}
              >
                <opt.icon size={18} />
              </div>
              <div className="flex-1">
                <div
                  className={clsx(
                    'text-sm font-semibold',
                    selected ? 'text-white' : 'text-gray-300',
                  )}
                >
                  {opt.label}
                </div>
                <div className="text-xs text-gray-500">{opt.desc}</div>
              </div>
              <div
                className={clsx(
                  'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all',
                  selected ? 'border-primary bg-primary' : 'border-white/20',
                )}
              >
                {selected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex gap-3 p-4 rounded-xl bg-amber-500/[0.08] border border-amber-500/20">
        <span className="text-sm shrink-0">⚡</span>
        <p className="text-xs text-gray-400 leading-relaxed">
          Consistency beats intensity — 15 minutes daily beats 2 hours once a week.
        </p>
      </div>
    </div>
  );
};

export default StepRitual;
