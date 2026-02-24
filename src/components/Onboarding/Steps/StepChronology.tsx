import React from 'react';
import { Calendar } from 'lucide-react';
import type { StepProps } from '../types';

const StepChronology: React.FC<StepProps> = ({ data, updateData }) => {
  const getTrivia = (lang: string) => {
    switch (lang) {
      case 'German':
        return "Did you know? In Germany, wishing someone 'Happy Birthday' before the actual day is considered bad luck (a bad omen)!";
      case 'Korean':
        return "In Korea, everyone turns one year older on New Year's Day, regardless of their actual birth date!";
      case 'Japanese':
        return 'In Japan, the 60th birthday (Kanreki) is a rebirth. You wear red to symbolize returning to childhood.';
      default:
        return 'Every language structures time differently. You are about to view the world through a new lens.';
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">The Chronology</h1>
      <p className="text-sm text-gray-500 mb-6">When did your story begin?</p>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-[0.08em]">
            Date of Birth
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Calendar className="h-4 w-4 text-gray-500 group-focus-within:text-primary transition-colors" />
            </div>
            <input
              type="date"
              value={data.birthDate}
              onChange={(e) => updateData({ birthDate: e.target.value })}
              className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-primary/50 focus:bg-white/[0.08] transition-all font-mono [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Cultural Insight */}
        <div className="flex gap-3 p-4 rounded-xl bg-primary/[0.08] border border-primary/20">
          <span className="text-lg shrink-0">💡</span>
          <div>
            <p className="text-[11px] font-semibold text-primary uppercase tracking-[0.08em] mb-1">
              Cultural Insight
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              {getTrivia(data.targetLanguage)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StepChronology;
