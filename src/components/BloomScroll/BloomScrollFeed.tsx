// BloomScroll - Main Feed Component

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { clsx } from 'clsx';
import { Loader2, ChevronUp, ChevronDown, Flame, Zap, Target, RotateCcw, Upload, Clock, Plus, ArrowRight } from 'lucide-react';
import { useBloomStore } from '../../store/useBloomStore';
import BloomCardRenderer from './BloomCardRenderer';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/auth';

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
    const [touchStartY, setTouchStartY] = useState<number | null>(null);
    const [isRevealed, setIsRevealed] = useState(false);

    // Load cards on mount
    useEffect(() => {
        loadCards();
    }, [loadCards]);

    // Navigate to next card
    const goNext = useCallback(() => {
        if (currentIndex < cards.length - 1) {
            nextCard();
            setIsRevealed(false);
        }
    }, [currentIndex, cards.length, nextCard]);

    // Navigate to previous card
    const goPrev = useCallback(() => {
        if (currentIndex > 0) {
            prevCard();
            setIsRevealed(false);
        }
    }, [currentIndex, prevCard]);

    // Handle keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Prevent navigation if user is typing in an input
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return;
            }

            if (e.key === 'ArrowUp' || e.key === 'k') {
                e.preventDefault();
                goPrev();
            } else if (e.key === 'ArrowDown' || e.key === 'j') {
                e.preventDefault();
                goNext();
            } else if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                if (isRevealed) {
                    goNext();
                } else {
                    setIsRevealed(true);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [goNext, goPrev, isRevealed]);

    // Handle mouse wheel
    useEffect(() => {
        const handleWheel = (e: WheelEvent) => {
            // Debounce wheel events
            if (Math.abs(e.deltaY) < 30) return;

            if (e.deltaY > 0) {
                goNext();
            } else {
                goPrev();
            }
        };

        const container = containerRef.current;
        if (container) {
            container.addEventListener('wheel', handleWheel, { passive: true });
            return () => container.removeEventListener('wheel', handleWheel);
        }
    }, [goNext, goPrev]);

    // Handle touch/swipe
    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStartY(e.touches[0].clientY);
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartY === null) return;

        const touchEndY = e.changedTouches[0].clientY;
        const diff = touchStartY - touchEndY;

        // Minimum swipe distance of 50px
        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                goNext();
            } else {
                goPrev();
            }
        }

        setTouchStartY(null);
    };

    // Handle tap to reveal (only on card area, not buttons)
    const handleCardClick = (e: React.MouseEvent) => {
        // Don't trigger if clicking a button or link
        if ((e.target as HTMLElement).closest('button, a')) {
            return;
        }
        setIsRevealed(!isRevealed);
    };

    // Handle answer marking (for multiple choice)
    const handleAnswer = (isCorrect: boolean) => {
        markAnswer(isCorrect);
        setTimeout(() => {
            goNext();
        }, 600);
    };

    const currentCard = cards[currentIndex];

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

    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        // Check admin status for UI visibility
        supabase.auth.getUser().then(({ data }) => {
            const isMetaAdmin = data.user?.user_metadata?.is_admin === true;
            setIsAdmin(isMetaAdmin);

            // Allow double check against admins table if needed, but metadata is usually sufficient for UI hiding
            if (!isMetaAdmin && data.user) {
                supabase.from('admins').select('user_id').eq('user_id', data.user.id).maybeSingle()
                    .then(({ data: admin }) => {
                        if (admin) setIsAdmin(true);
                    });
            }
        });
    }, []);

    if (cards.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-bg-surface p-6">
                <div className="text-center space-y-6 max-w-md">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                        <Zap className="w-10 h-10 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold text-text-primary">No Cards Yet!</h2>
                    <p className="text-text-muted">
                        Create some study sets in the Library{isAdmin ? ' or import a BloomScroll pack' : ''} to get started.
                    </p>
                    {isAdmin && (
                        <Link
                            to="/bloom/import"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-hover transition-all"
                        >
                            <Upload size={20} />
                            Import Pack
                        </Link>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className="fixed inset-0 bg-bg-surface overflow-hidden select-none z-0"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {/* Stats Bar */}
            <div className="fixed top-0 left-0 right-0 z-50 bg-bg-surface/90 backdrop-blur-lg border-b border-border-subtle">
                <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-sm">
                            <Target size={16} className="text-accent" />
                            <span className="text-text-primary font-bold">{viewed}</span>
                            <span className="text-text-muted">viewed</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm">
                            <Zap size={16} className="text-success" />
                            <span className="text-text-primary font-bold">{correct}</span>
                            <span className="text-text-muted">correct</span>
                        </div>
                        {schedulerStats && (
                            <div className="flex items-center gap-1.5 text-sm">
                                <Clock size={16} className="text-warning" />
                                <span className="text-text-primary font-bold">{schedulerStats.dueCards}</span>
                                <span className="text-text-muted">due</span>
                            </div>
                        )}
                    </div>

                    {streak > 0 && (
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning/10 border border-warning/20">
                            <Flame size={16} className="text-warning" />
                            <span className="text-warning font-bold">{streak}</span>
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        {/* SRS Toggle - Text Format */}
                        <button
                            onClick={toggleSRSScheduling}
                            className={clsx(
                                "px-3 py-1.5 rounded-lg transition-all text-xs font-bold uppercase tracking-wide",
                                useSRSScheduling
                                    ? "text-success bg-success/10 border border-success/30"
                                    : "text-accent bg-accent/10 border border-accent/20"
                            )}
                            title={useSRSScheduling ? "Showing due cards (SRS)" : "Showing all cards"}
                        >
                            {useSRSScheduling ? "📚 Due" : "∞ All"}
                        </button>
                        <Link
                            to="/bloom/import"
                            className="p-2 text-text-muted hover:text-text-primary transition-colors"
                            title="Import Pack"
                        >
                            <Plus size={18} />
                        </Link>
                        <button
                            onClick={resetSession}
                            className="p-2 text-text-muted hover:text-text-primary transition-colors"
                            title="Reset Session"
                        >
                            <RotateCcw size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="fixed top-[52px] left-0 right-0 h-1 bg-bg-elevated z-40">
                <div
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300"
                    style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
                />
            </div>

            {/* Main Card Area - Fixed viewport height, no page scroll */}
            <div
                className="fixed inset-0 top-[52px] bottom-[120px] flex items-center justify-center pointer-events-none [&::-webkit-scrollbar]:hidden"
                style={{ scrollbarWidth: 'none' }}
            >
                {/* 
                   Card Container: 
                   - Fits within available height
                   - Aspect ratio controls width naturally (9:16 approx) or max-width
                   - Vertical margins for safe area 
                */}
                <div
                    className="w-full h-full max-w-sm sm:max-w-md md:max-w-lg max-h-[70vh] flex flex-col pointer-events-auto"
                    onClick={handleCardClick}
                >
                    {currentCard && (
                        <ErrorBoundary label="Bloom Card" compact showRetry onRetry={() => setIsRevealed(false)}>
                            <BloomCardRenderer
                                card={currentCard}
                                isRevealed={isRevealed}
                                onReveal={() => setIsRevealed(true)}
                                onAnswer={handleAnswer}
                            />
                        </ErrorBoundary>
                    )}
                </div>
            </div>

            {/* Navigation Controls - Larger and more prominent - Raised for Dock Safety */}
            <div className="fixed bottom-32 lg:bottom-6 left-1/2 -translate-x-1/2 z-50">
                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-bg-surface/90 backdrop-blur-lg border border-border-default shadow-xl">
                    {/* Previous Button */}
                    <button
                        onClick={(e) => { e.stopPropagation(); goPrev(); }}
                        className="p-3 rounded-xl transition-all text-text-primary bg-bg-elevated hover:bg-bg-elevated-hover active:scale-95"
                    >
                        <ChevronUp size={28} />
                    </button>

                    {/* Counter */}
                    <div className="text-center min-w-[100px] px-4">
                        <span className="text-text-primary font-bold text-lg">{currentIndex + 1}</span>
                        <span className="text-text-muted text-lg"> / {cards.length}</span>
                    </div>

                    {/* Next Button */}
                    <button
                        onClick={(e) => { e.stopPropagation(); goNext(); }}
                        className="p-3 rounded-xl transition-all text-white bg-primary hover:bg-primary-hover active:scale-95 shadow-lg shadow-primary/20"
                    >
                        <ChevronDown size={28} />
                    </button>
                </div>
            </div>

            {/* Quick Next Button (on card) - appears after reveal */}
            {isRevealed && (
                <button
                    onClick={(e) => { e.stopPropagation(); goNext(); }}
                    className="fixed right-6 top-1/2 -translate-y-1/2 z-40 p-4 rounded-full bg-primary text-white shadow-xl shadow-primary/30 hover:bg-primary-hover active:scale-95 transition-all animate-pulse"
                >
                    <ArrowRight size={24} />
                </button>
            )}

            {/* Hint */}
            {currentIndex === 0 && !isRevealed && (
                <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-40">
                    <div className="px-4 py-2 rounded-full bg-bg-elevated text-text-muted text-sm animate-bounce border border-border-subtle">
                        👆 Tap card to reveal • Use buttons below to navigate
                    </div>
                </div>
            )}
        </div>
    );
};

export default BloomScrollFeed;
