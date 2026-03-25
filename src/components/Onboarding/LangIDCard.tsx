import React from 'react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import type { OnboardingData } from './types';
import { Logo } from '../Common/Logo';

interface LangIDCardProps {
  data: OnboardingData;
  className?: string;
}

const LangIDCard: React.FC<LangIDCardProps> = ({ data, className }) => {
  // Helper for Flags
  const getFlag = (lang: string) => {
    if (lang === 'German') return '🇩🇪';
    if (lang === 'Japanese') return '🇯🇵';
    if (lang === 'Korean') return '🇰🇷';
    if (lang === 'Spanish') return '🇪🇸';
    if (lang === 'English') return '🇬🇧';
    if (lang === 'French') return '🇫🇷';
    if (lang === 'Russian') return '🇷🇺';
    if (lang === 'Chinese') return '🇨🇳';
    if (lang === 'Italian') return '🇮🇹';
    if (lang === 'Portuguese') return '🇵🇹';
    if (lang === 'Hindi') return '🇮🇳';
    if (lang === 'Telugu') return '🇮🇳';
    return '🌍';
  };

  return (
    <div className={clsx('relative group perspective-1000', className)}>
      {/* The Card Container with Tilt (CSS or Motion) */}
      <motion.div
        className="relative w-full aspect-[1.58/1] rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 transform hover:scale-[1.02]"
        initial={{ rotateY: 0, rotateX: 0 }}
        whileHover={{ rotateY: 5, rotateX: -5 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* 1. Emerald Glass Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/90 via-emerald-600/80 to-teal-900/90 backdrop-blur-3xl border border-white/20"></div>

        {/* 2. Holographic Foil Overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none mix-blend-overlay bg-[length:200%_200%] animate-holo-shift"></div>

        {/* 3. Noise Texture */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-noise"></div>

        {/* Content Layer */}
        <div className="relative z-10 h-full flex flex-col justify-between text-white font-sans p-5">
          {/* ── Row 1: Header ── */}
          <div className="flex items-center justify-between">
            <Logo
              iconClassName="w-6 h-6"
              textClassName="text-sm"
              className="flex items-center gap-1.5"
              primaryTextColor="text-white"
              accentTextColor="text-emerald-200"
            />
            <div className="text-right">
              <div className="text-[9px] uppercase opacity-50 tracking-widest mb-0.5">Target</div>
              <div className="text-xl leading-none">{getFlag(data.targetLanguage)}</div>
            </div>
          </div>

          {/* ── Row 2: Identity ── */}
          <div className="flex items-center gap-4 flex-1 py-3">
            {/* Photo */}
            <div className="w-16 h-16 shrink-0 bg-gradient-to-b from-white/15 to-white/5 border border-white/15 rounded-xl flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 flex items-end justify-center opacity-40">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-14 h-14 text-emerald-100">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </div>
              <div className="absolute top-0 w-full h-0.5 bg-emerald-400/50 blur-[2px] animate-scan-vertical opacity-50"></div>
            </div>

            {/* Name + fields */}
            <div className="flex-1 min-w-0 space-y-2">
              <div>
                <div className="text-[9px] uppercase opacity-50 tracking-widest mb-0.5">
                  Name / Nom / Name
                </div>
                <div className="font-mono text-lg font-bold tracking-wide truncate">
                  {data.name || 'UNREGISTERED'}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <div>
                  <div className="text-[9px] uppercase opacity-50 tracking-widest mb-0.5">
                    Origin
                  </div>
                  <div className="font-mono text-xs font-medium">
                    {getFlag(data.nativeLanguage)}{' '}
                    {data.nativeLanguage.substring(0, 3).toUpperCase()}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase opacity-50 tracking-widest mb-0.5">DOB</div>
                  <div className="font-mono text-xs font-medium">
                    {data.birthDate || 'YYYY-MM-DD'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Row 3: Footer ── */}
          <div className="flex items-center justify-between pt-3 border-t border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-6 rounded bg-gradient-to-br from-yellow-200 to-yellow-500 border border-yellow-600/30 flex items-center justify-center shadow-sm">
                <span className="block w-4 h-4 rounded-full border border-yellow-700/30 opacity-50" />
              </div>
              <div className="font-mono text-[10px] opacity-60 tracking-wide">
                ID: {Math.random().toString(36).substr(2, 8).toUpperCase()}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[9px] uppercase opacity-50 tracking-widest mb-0.5">
                Motivation
              </div>
              <div className="font-serif italic text-emerald-100 text-sm">
                {data.motivation || '—'}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LangIDCard;
