import React from 'react';
import { User } from 'lucide-react';
import type { StepProps } from '../types';

const StepIdentity: React.FC<StepProps> = ({ data, updateData }) => {
  return (
    <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Top edge highlight */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">The Identity</h1>
      <p className="text-sm text-gray-500 mb-8">What shall we call you?</p>

      <div className="space-y-1.5">
        <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-[0.08em]">
          Your Name
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <User className="h-4 w-4 text-gray-500 group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            placeholder="What should we call you?"
            value={data.name}
            onChange={(e) => updateData({ name: e.target.value })}
            className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-primary/50 focus:bg-white/[0.08] transition-all font-sans"
            autoFocus
          />
        </div>
      </div>

      <p className="mt-6 text-center text-gray-600 text-xs tracking-wide">
        Your digital language passport is being generated…
      </p>
    </div>
  );
};

export default StepIdentity;
