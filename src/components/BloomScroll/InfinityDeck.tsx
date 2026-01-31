import React, { useRef, useState } from 'react';

import { useBloomStore } from '../../store/useBloomStore';
import BloomCardRenderer from './BloomCardRenderer';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Heart, RotateCcw } from 'lucide-react';

// START OF UPDATED COMPONENT
const InfinityDeck: React.FC<{
    cards?: any[]; // Allow satisfying generic cards for now or BloomCard[]
    onReload?: () => void;
    showStats?: boolean;
}> = ({ cards: propCards, onReload, showStats = true }) => {
    // Access Store
    const store = useBloomStore();

    // Determine source of truth
    const cards = propCards || store.cards;
    const loadCards = onReload || store.loadCards;
    const logInteraction = store.logInteraction;

    const containerRef = useRef<HTMLDivElement>(null);

    // Handle end of deck
    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (scrollHeight - scrollTop <= clientHeight + 50) {
            // Near bottom
        }
    };

    if (!cards || cards.length === 0) {
        if (propCards) {
            return (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-text-muted">
                    <p>No cards available.</p>
                </div>
            );
        }
        return null;
    }

    return (
        <div
            ref={containerRef}
            className="h-full w-full overflow-y-scroll snap-y snap-mandatory scroll-smooth no-scrollbar"
            onScroll={handleScroll}
            style={{ WebkitOverflowScrolling: 'touch' }}
        >
            {/* Optional Stats Overlay for Non-BloomScroll Usage */}
            {!showStats && (
                <div className="sticky top-0 z-10 p-4 bg-gradient-to-b from-bg-base/80 to-transparent pointer-events-none">
                    {/* Placeholder for custom stats if needed */}
                </div>
            )}

            {cards.map((card, index) => (
                <div
                    key={`${card.srsId || card.id || index}-${index}`}
                    className="h-full w-full snap-start snap-always flex items-center justify-center p-4 pb-20 md:pb-4"
                >
                    <InfinityCard
                        card={card}
                        logInteraction={logInteraction}
                    />
                </div>
            ))}

            {/* End of Deck Spacer / Loader */}
            <div className="h-full w-full snap-start flex flex-col items-center justify-center space-y-4 p-8 text-center text-text-muted">
                <p>You've reached the end of this deck.</p>
                <button
                    onClick={() => {
                        loadCards();
                        containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-6 py-3 bg-primary text-white rounded-xl font-bold font-lg shadow-lg hover:scale-105 transition-transform"
                >
                    <RotateCcw className="inline-block mr-2" size={20} />
                    {propCards ? 'Restart Deck' : 'Shuffle & Reload'}
                </button>
            </div>
        </div>
    );
};

// Wrapper for individual card logic (Internal for now)
const InfinityCard: React.FC<{
    card: any,
    logInteraction: (card: any, type: any, duration?: number) => void
}> = ({ card, logInteraction }) => {
    const [isRevealed, setIsRevealed] = useState(false);
    const [feedback, setFeedback] = useState<'heart' | 'reset' | null>(null);
    const controls = useAnimation();

    // Gesture Refs
    const lastTap = useRef<number>(0);
    const longPressTimer = useRef<NodeJS.Timeout | null>(null);
    const touchStartX = useRef<number | null>(null);

    // Double Tap Logic
    const handleTouchStart = (e: React.TouchEvent) => {
        const now = Date.now();
        const DOUBLE_TAP_DELAY = 300;

        touchStartX.current = e.touches[0].clientX;

        if (now - lastTap.current < DOUBLE_TAP_DELAY) {
            // DOUBLE TAP!
            handleDoubleTap();
        } else {
            // Potential Long Press
            longPressTimer.current = setTimeout(() => {
                handleLongPress();
            }, 600);
        }
        lastTap.current = now;
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (longPressTimer.current) clearTimeout(longPressTimer.current);

        // Swipe Logic
        if (touchStartX.current !== null) {
            const touchEndX = e.changedTouches[0].clientX;
            const diff = touchEndX - touchStartX.current;

            if (diff < -80) { // Swipe Left
                handleSwipeLeft();
            }
        }
        touchStartX.current = null;
    };

    const handleDoubleTap = () => {
        if (longPressTimer.current) clearTimeout(longPressTimer.current);
        setFeedback('heart');
        logInteraction(card, 'double_tap');

        // Animate
        controls.start({ scale: [1, 1.1, 1], transition: { duration: 0.2 } });

        // Auto feedback reset
        setTimeout(() => setFeedback(null), 1500);
    };

    const handleLongPress = () => {
        if (!isRevealed) {
            setIsRevealed(true);
            logInteraction(card, 'long_press');
        }
    };

    const handleSwipeLeft = () => {
        hasInteracted.current = true;
        setFeedback('reset');
        logInteraction(card, 'swipe_left');
        setTimeout(() => setFeedback(null), 1500);
    };

    // Card Renderer Callback (fallback for click based reveal)
    const toggleReveal = () => {
        setIsRevealed(!isRevealed);
    };

    // INVISIBLE SRS: Dwell Time Tracking
    const hasInteracted = useRef(false);
    const enterTime = useRef<number | null>(null);

    React.useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                const now = Date.now();
                if (entry.isIntersecting) {
                    // Entered View
                    enterTime.current = now;
                    hasInteracted.current = false;
                } else {
                    // Left View
                    if (enterTime.current && !hasInteracted.current) {
                        const duration = (now - enterTime.current) / 1000;
                        if (duration > 0.5) { // Minimum threshold
                            logInteraction(card, 'scroll_pass', duration);
                        }
                    }
                    enterTime.current = null;
                }
            },
            { threshold: 0.7 } // 70% of card must be visible
        );

        const el = document.getElementById(`card-${card.id || card.srsId}`);
        if (el) observer.observe(el);

        return () => observer.disconnect();
    }, [card, logInteraction]);

    return (
        <motion.div
            id={`card-${card.id || card.srsId}`}
            animate={controls}
            className="relative w-full max-w-md h-full max-h-[75vh] bg-bg-surface border border-border-default rounded-3xl shadow-2xl overflow-hidden touch-manipulation select-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            // Add click for desktop/mouse
            onClick={(e) => {
                // Only toggle if not clicking buttons
                if (!(e.target as HTMLElement).closest('button, a')) {
                    const now = Date.now();
                    if (now - lastTap.current > 300) { toggleReveal(); }
                }
            }}
        >
            {/* Feedback Overlay */}
            <AnimatePresence>
                {feedback === 'heart' && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1.2 }}
                        exit={{ opacity: 0, scale: 1.5 }}
                        className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none bg-black/20 backdrop-blur-sm"
                    >
                        <div className="bg-white p-6 rounded-full shadow-2xl">
                            <Heart className="text-pink-500 fill-pink-500" size={64} />
                        </div>
                    </motion.div>
                )}
                {feedback === 'reset' && (
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none bg-black/20"
                    >
                        <div className="bg-bg-elevated p-6 rounded-2xl border border-warning shadow-2xl flex flex-col items-center">
                            <RotateCcw className="text-warning mb-2" size={48} />
                            <span className="font-bold text-warning uppercase">Reviewing Soon</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Card Content */}
            <div className="h-full w-full flex flex-col relative z-10">
                <BloomCardRenderer
                    card={card}
                    isRevealed={isRevealed}
                    onReveal={() => setIsRevealed(true)}
                    // On answer maps to simplified logic if used explicitly
                    onAnswer={(correct) => {
                        setIsRevealed(true);
                        // Map explicit answer to interaction
                        logInteraction(card, correct ? 'double_tap' : 'swipe_left');
                    }}
                />
            </div>

            {/* Hint Layer (Optional) */}
            {!isRevealed && (
                <div className="absolute bottom-6 left-0 right-0 text-center pointer-events-none opacity-50">
                    <p className="text-xs font-bold uppercase tracking-widest text-text-muted">Tap to Reveal</p>
                </div>
            )}
        </motion.div>
    );
};

export default InfinityDeck;
