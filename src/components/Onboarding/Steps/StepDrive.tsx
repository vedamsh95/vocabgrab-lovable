import React from 'react';
import { Briefcase, Plane, Heart, Globe } from 'lucide-react';
import { clsx } from 'clsx';
import type { StepProps } from '../types';

const MOTIVATIONS = [
  { id: 'Culture', icon: Globe, label: 'Culture', desc: 'Understand art & history' },
  { id: 'Travel', icon: Plane, label: 'Travel', desc: 'Explore the world' },
  { id: 'Career', icon: Briefcase, label: 'Career', desc: 'Boost opportunities' },
  { id: 'Love', icon: Heart, label: 'Love', desc: 'Connect with family' },
];

const StepDrive: React.FC<StepProps> = ({ data, updateData }) => (
  <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

    <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">The Drive</h1>
    <p className="text-sm text-gray-500 mb-6">What fuels your journey?</p>

    <div className="space-y-2.5">
      {MOTIVATIONS.map((m) => {
        const selected = data.motivation === m.id;
        return (
          <button
            key={m.id}
            onClick={() => updateData({ motivation: m.id })}
            className={clsx(
              'w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left',
              selected
                ? 'bg-primary/10 border-primary/50 text-white'
                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/[0.08] hover:border-white/20 hover:text-gray-200',
            )}
          >
            <div
              className={clsx(
                'p-2.5 rounded-lg shrink-0 transition-colors',
                selected ? 'bg-primary/20 text-primary' : 'bg-white/5 text-gray-500',
              )}
            >
              <m.icon size={18} />
            </div>
            <div>
              <div
                className={clsx('text-sm font-semibold', selected ? 'text-white' : 'text-gray-300')}
              >
                {m.label}
              </div>
              <div className="text-xs text-gray-500">{m.desc}</div>
            </div>
            {selected && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
          </button>
        );
      })}
    </div>
  </div>
);

export default StepDrive;
