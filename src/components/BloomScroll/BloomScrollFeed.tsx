// BloomScroll - Main Feed Component

import React, { useEffect } from 'react';
import { clsx } from 'clsx';
import { Loader2, Flame, Zap, Target, RotateCcw, Upload } from 'lucide-react';
import { useBloomStore } from '../../store/useBloomStore';
import InfinityDeck from './InfinityDeck';
import { Link } from 'react-router-dom';
import ImmersiveShell from '../Layout/ImmersiveShell';
import { AppButton } from '../Common/AppButton';

const BloomScrollFeed: React.FC = () => {
  const {
    cards,
    isLoading,
    viewed,
    correct,
    streak,
    useSRSScheduling,
    loadCards,
    toggleSRSScheduling,
    resetSession,
  } = useBloomStore();

  // Load cards on mount
  useEffect(() => {
    loadCards();
  }, [loadCards]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-surface">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
          <p className="text-text-muted">Loading your learning feed...</p>
        </div>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-surface p-6">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Zap className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-text-primary">No Sets Generated Yet!</h2>
          <p className="text-text-muted">Generate some study sets using AI to get started.</p>
          <Link
            to="/import?mode=ai"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-hover transition-all"
          >
            <Upload size={20} />
            Generate Sets
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ImmersiveShell
      topBar={
        <div className="pointer-events-none p-4 pb-0">
          <div className="max-w-md mx-auto pointer-events-auto">
            <div className="flex items-center justify-between bg-bg-surface/80 backdrop-blur-md border border-border-default rounded-full px-4 py-2 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Target size={14} className="text-accent" />
                  <span className="text-text-primary">{viewed}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Zap size={14} className="text-success" />
                  <span className="text-text-primary">{correct}</span>
                </div>
                {streak > 0 && (
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500">
                    <Flame size={12} className="fill-orange-500" />
                    <span className="text-xs font-bold">{streak}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <AppButton
                  onClick={toggleSRSScheduling}
                  className={clsx(
                    'px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all',
                    useSRSScheduling
                      ? 'bg-success/10 text-success border border-success/20'
                      : 'bg-text-muted/10 text-text-muted border border-text-muted/20',
                  )}
                  variant="unstyled"
                >
                  {useSRSScheduling ? 'Smart Feed' : 'Shuffle'}
                </AppButton>
                <AppButton
                  onClick={resetSession}
                  className="p-1.5 hover:bg-bg-elevated rounded-full text-text-muted transition-colors"
                  variant="unstyled"
                >
                  <RotateCcw size={14} />
                </AppButton>
              </div>
            </div>
          </div>
        </div>
      }
      className="bg-bg-surface"
      contentClassName="overflow-hidden"
    >
      <div className="h-full w-full">
        <InfinityDeck />
      </div>
    </ImmersiveShell>
  );
};

export default BloomScrollFeed;
