import React, { useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { clsx } from 'clsx';
import type { StepProps } from '../types';

const LANGUAGES = [
  { id: 'English', flag: '🇬🇧', label: 'English' },
  { id: 'Spanish', flag: '🇪🇸', label: 'Spanish' },
  { id: 'French', flag: '🇫🇷', label: 'French' },
  { id: 'German', flag: '🇩🇪', label: 'German' },
  { id: 'Italian', flag: '🇮🇹', label: 'Italian' },
  { id: 'Japanese', flag: '🇯🇵', label: 'Japanese' },
  { id: 'Chinese', flag: '🇨🇳', label: 'Chinese' },
  { id: 'Korean', flag: '🇰🇷', label: 'Korean' },
  { id: 'Russian', flag: '🇷🇺', label: 'Russian' },
  { id: 'Portuguese', flag: '🇵🇹', label: 'Portuguese' },
  { id: 'Hindi', flag: '🇮🇳', label: 'Hindi' },
  { id: 'Telugu', flag: '🇮🇳', label: 'Telugu' },
];

const StepPortal: React.FC<StepProps> = ({ data, updateData }) => {
  const [mode, setMode] = useState<'native' | 'target'>('native');
  const currentSelection = mode === 'native' ? data.nativeLanguage : data.targetLanguage;

  const handleSelect = (langId: string) => {
    if (mode === 'native') {
      updateData({ nativeLanguage: langId });
      setTimeout(() => setMode('target'), 300);
    } else {
      updateData({ targetLanguage: langId });
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">The Portal</h1>
      <p className="text-sm text-gray-500 mb-6">Establish your linguistic bridge.</p>

      {/* Tabs */}
      <div className="flex bg-white/5 p-1 rounded-xl mb-5 border border-white/10">
        <button
          onClick={() => setMode('native')}
          className={clsx(
            'flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all',
            mode === 'native'
              ? 'bg-white/10 text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-300',
          )}
        >
          I Start From…
        </button>
        <button
          onClick={() => setMode('target')}
          className={clsx(
            'flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all',
            mode === 'target'
              ? 'bg-primary/80 text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-300',
          )}
        >
          I Want To Learn…
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
        {LANGUAGES.map((lang) => {
          const selected = currentSelection === lang.id;
          return (
            <button
              key={lang.id}
              onClick={() => handleSelect(lang.id)}
              className={clsx(
                'flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all duration-200',
                selected
                  ? mode === 'native'
                    ? 'bg-white/10 border-white/30 text-white'
                    : 'bg-primary/10 border-primary/50 text-white'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/[0.08] hover:border-white/20 hover:text-gray-200',
              )}
            >
              <span className="text-xl">{lang.flag}</span>
              <span className="text-sm font-medium">{lang.label}</span>
              {selected && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Bridge summary */}
      <div className="mt-5 flex items-center justify-between px-4 py-3 bg-white/[0.04] rounded-xl border border-white/10 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <span>{LANGUAGES.find((l) => l.id === data.nativeLanguage)?.flag}</span>
          <span>{data.nativeLanguage || '—'}</span>
        </div>
        <ArrowRightLeft size={14} className="text-primary/50" />
        <div className="flex items-center gap-2">
          <span>{data.targetLanguage || '—'}</span>
          <span>{LANGUAGES.find((l) => l.id === data.targetLanguage)?.flag}</span>
        </div>
      </div>
    </div>
  );
};

export default StepPortal;
