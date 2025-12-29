// BloomScroll - Main Feed Component

import React, { useEffect, useState, useRef } from 'react';
import { clsx } from 'clsx';
import { Loader2, ChevronUp, ChevronDown, Flame, Zap, Target, RotateCcw, Upload, Clock, Star, Plus } from 'lucide-react';
import { useBloomStore } from '../../store/useBloomStore';
import BloomCardRenderer from './BloomCardRenderer';
import { Link } from 'react-router-dom';

const BloomScrollFeed: React.FC = () => {
    const {
        cards,
        currentIndex,
        isLoading,
        viewed,
        correct,
        streak,
        schedulerStats,
        useSRSScheduling,
        loadCards,
        nextCard,
        prevCard,
        markAnswer,
        toggleSRSScheduling,
        resetSession
    } = useBloomStore();

    const containerRef = useRef<HTMLDivElement>(null);
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [isRevealed, setIsRevealed] = useState(false);

    // Load cards on mount
    useEffect(() => {
        loadCards();
    }, [loadCards]);

    // Handle keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowUp' || e.key === 'k') {
                prevCard();
                setIsRevealed(false);
            } else if (e.key === 'ArrowDown' || e.key === 'j' || e.key === ' ') {
                if (isRevealed) {
                    nextCard();
                    setIsRevealed(false);
                } else {
                    setIsRevealed(true);
                }
                e.preventDefault();
            } else if (e.key === 'Enter') {
                setIsRevealed(!isRevealed);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [nextCard, prevCard, isRevealed]);

    // Handle touch/swipe
    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStart(e.touches[0].clientY);
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStart === null) return;

        const touchEnd = e.changedTouches[0].clientY;
        const diff = touchStart - touchEnd;

        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                // Swipe up
                nextCard();
                setIsRevealed(false);
            } else {
                // Swipe down
                prevCard();
                setIsRevealed(false);
            }
        }

        setTouchStart(null);
    };

    // Handle tap to reveal
    const handleTap = () => {
        setIsRevealed(!isRevealed);
    };

    // Handle answer marking
    const handleAnswer = (correct: boolean) => {
        markAnswer(correct);
        setTimeout(() => {
            nextCard();
            setIsRevealed(false);
        }, 500);
    };

    const currentCard = cards[currentIndex];

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 to-slate-900">
                <div className="text-center space-y-4">
                    <Loader2 className="w-12 h-12 animate-spin text-emerald-400 mx-auto" />
                    <p className="text-slate-400">Loading your learning feed...</p>
                </div>
            </div>
        );
    }

    if (cards.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 to-slate-900 p-6">
                <div className="text-center space-y-6 max-w-md">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto">
                        <Zap className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">No Cards Yet!</h2>
                    <p className="text-slate-400">
                        Create some study sets in the Library or import a BloomScroll pack to get started.
                    </p>
                    <Link
                        to="/bloom/import"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium hover:from-purple-500 hover:to-pink-500 transition-all"
                    >
                        <Upload size={20} />
                        Import Pack
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 overflow-hidden select-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {/* Stats Bar */}
            <div className="fixed top-0 left-0 right-0 z-50 bg-black/60 backdrop-blur-lg border-b border-white/5">
                <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-sm">
                            <Target size={16} className="text-purple-400" />
                            <span className="text-white font-bold">{viewed}</span>
                            <span className="text-slate-500">viewed</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm">
                            <Zap size={16} className="text-emerald-400" />
                            <span className="text-white font-bold">{correct}</span>
                            <span className="text-slate-500">correct</span>
                        </div>
                        {schedulerStats && (
                            <div className="flex items-center gap-1.5 text-sm">
                                <Clock size={16} className="text-amber-400" />
                                <span className="text-white font-bold">{schedulerStats.dueCards}</span>
                                <span className="text-slate-500">due</span>
                            </div>
                        )}
                    </div>

                    {streak > 0 && (
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30">
                            <Flame size={16} className="text-amber-400" />
                            <span className="text-amber-400 font-bold">{streak}</span>
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleSRSScheduling}
                            className={clsx(
                                "p-2 rounded-lg transition-colors",
                                useSRSScheduling
                                    ? "text-emerald-400 bg-emerald-500/20"
                                    : "text-slate-500 hover:text-white"
                            )}
                            title={useSRSScheduling ? "SRS Scheduling ON" : "SRS Scheduling OFF"}
                        >
                            <Star size={18} />
                        </button>
                        <Link
                            to="/bloom/import"
                            className="p-2 text-slate-500 hover:text-white transition-colors"
                            title="Import Pack"
                        >
                            <Plus size={18} />
                        </Link>
                        <button
                            onClick={resetSession}
                            className="p-2 text-slate-500 hover:text-white transition-colors"
                            title="Reset Session"
                        >
                            <RotateCcw size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="fixed top-[52px] left-0 right-0 h-1 bg-white/5 z-40">
                <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                    style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
                />
            </div>

            {/* Main Card Area */}
            <div
                className="pt-20 pb-24 px-4 min-h-screen flex items-center justify-center"
                onClick={handleTap}
            >
                <div className="w-full max-w-lg">
                    <BloomCardRenderer
                        card={currentCard}
                        isRevealed={isRevealed}
                        onReveal={() => setIsRevealed(true)}
                        onAnswer={handleAnswer}
                    />
                </div>
            </div>

            {/* Navigation Hints */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
                <div className="flex items-center gap-4 px-6 py-3 rounded-full bg-black/60 backdrop-blur-lg border border-white/10">
                    <button
                        onClick={() => { prevCard(); setIsRevealed(false); }}
                        disabled={currentIndex === 0}
                        className={clsx(
                            "p-2 rounded-full transition-all",
                            currentIndex === 0
                                ? "text-slate-700 cursor-not-allowed"
                                : "text-slate-400 hover:text-white hover:bg-white/10"
                        )}
                    >
                        <ChevronUp size={24} />
                    </button>

                    <div className="text-center min-w-[80px]">
                        <span className="text-white font-bold">{currentIndex + 1}</span>
                        <span className="text-slate-500"> / {cards.length}</span>
                    </div>

                    <button
                        onClick={() => { nextCard(); setIsRevealed(false); }}
                        disabled={currentIndex === cards.length - 1}
                        className={clsx(
                            "p-2 rounded-full transition-all",
                            currentIndex === cards.length - 1
                                ? "text-slate-700 cursor-not-allowed"
                                : "text-slate-400 hover:text-white hover:bg-white/10"
                        )}
                    >
                        <ChevronDown size={24} />
                    </button>
                </div>
            </div>

            {/* Swipe hint */}
            {currentIndex === 0 && !isRevealed && (
                <div className="fixed bottom-32 left-1/2 -translate-x-1/2 animate-bounce">
                    <div className="px-4 py-2 rounded-full bg-white/5 text-slate-500 text-sm">
                        Tap to reveal • Swipe to navigate
                    </div>
                </div>
            )}
        </div>
    );
};

export default BloomScrollFeed;
