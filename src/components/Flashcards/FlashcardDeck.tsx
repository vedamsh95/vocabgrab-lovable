import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Check, X, Layers, Volume2, ArrowRightLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getActiveSet } from '../../lib/storage';
import { supabase } from '../../lib/auth';
import Logo from '../Common/Logo';
import HelpButton from '../Common/HelpButton';
import { useTTS } from '../../hooks/useTTS';
import { clsx } from 'clsx';

import type { StudySet } from '../../types/schema';

const FlashcardDeck: React.FC<{ embedded?: boolean; activeSet?: StudySet }> = ({ embedded, activeSet: propSet }) => {
    const [userId, setUserId] = useState<string | undefined>();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [score, setScore] = useState({ correct: 0, incorrect: 0 });
    const [invertCards, setInvertCards] = useState(false);
    const { speak } = useTTS();

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            if (data.user) setUserId(data.user.id);
        });
    }, []);

    const activeSet = propSet || (userId ? getActiveSet(userId) : null);

    if (!activeSet) {
        return (
            <div className="p-10 text-center">
                <h2 className="text-xl font-bold text-text-primary">No Study Set Selected</h2>
                <Link to="/import" className="text-primary hover:underline">Import a set first</Link>
            </div>
        );
    }

    const cards = activeSet.flashcards;

    const handleNext = (isCorrect: boolean) => {
        setScore(prev => ({
            ...prev,
            [isCorrect ? 'correct' : 'incorrect']: prev[isCorrect ? 'correct' : 'incorrect'] + 1
        }));

        setIsFlipped(false);

        setTimeout(() => {
            if (currentIndex < cards.length - 1) {
                setCurrentIndex(prev => prev + 1);
            } else {
                setCompleted(true);
            }
        }, 300);
    };

    const handleReset = () => {
        setCurrentIndex(0);
        setIsFlipped(false);
        setCompleted(false);
        setScore({ correct: 0, incorrect: 0 });
    };

    if (cards.length === 0) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-transparent">
                <div className="max-w-2xl animate-in fade-in zoom-in duration-700">
                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-primary/20 shadow-2xl shadow-primary/20">
                        <Layers size={48} className="text-primary" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-text-primary mb-6">
                        Active Recall
                    </h1>
                    <p className="text-xl text-text-muted mb-10 leading-relaxed">
                        Master vocabulary through <span className="text-primary font-bold">Spaced Repetition</span>.
                        Flip cards, test your memory, and let the algorithm handle the scheduling for maximum retention.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link to="/import" className="px-8 py-4 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold text-lg shadow-lg shadow-primary/20 transition-all hover:scale-105 flex items-center gap-2">
                            <Sparkles size={20} /> Add Flashcards
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={clsx("flex flex-col overflow-hidden", embedded ? "min-h-[600px]" : "min-h-screen p-6 md:p-12")}>
            <div className="max-w-md mx-auto w-full flex-1 flex flex-col relative">
                {!embedded && (
                    <div className="mb-8 flex items-center justify-between z-10">
                        <Logo size="small" />
                        <Link to="/dashboard" className="p-2 bg-bg-elevated rounded-full hover:bg-bg-elevated-hover transition-colors">
                            <ArrowLeft className="w-5 h-5 text-text-muted" />
                        </Link>
                        <div className="text-center">
                            <h1 className="text-xl font-bold text-text-primary">{activeSet.title}</h1>
                            <p className="text-text-muted text-sm">Card {currentIndex + 1} of {cards.length}</p>
                        </div>

                        <div className="flex items-center gap-2">
                            <HelpButton feature="flashcards" />
                            <button
                                onClick={() => setInvertCards(!invertCards)}
                                className={clsx(
                                    "p-2 rounded-full transition-colors",
                                    invertCards ? "bg-primary/20 text-primary" : "bg-bg-elevated text-text-muted hover:bg-bg-elevated-hover"
                                )}
                                title="Invert Cards"
                            >
                                <ArrowRightLeft className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}

                {embedded && (
                    <div className="mb-8 flex items-center justify-between z-10">
                        <div className="text-text-primary font-bold text-lg">Card {currentIndex + 1} of {cards.length}</div>
                        <button
                            onClick={() => setInvertCards(!invertCards)}
                            className={clsx(
                                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors border",
                                invertCards
                                    ? "bg-primary/20 text-primary border-primary/20"
                                    : "bg-bg-elevated text-text-muted border-bg-elevated hover:bg-bg-elevated-hover"
                            )}
                        >
                            <ArrowRightLeft className="w-4 h-4" />
                            {invertCards ? "Target First" : "Native First"}
                        </button>
                    </div>
                )}

                {completed ? (
                    <div className="flex-1 flex flex-col items-center justify-center glass-card p-8 text-center z-10">
                        <h2 className="text-3xl font-bold text-text-primary mb-4">Session Complete!</h2>
                        <div className="flex gap-8 mb-8">
                            <div className="text-center">
                                <div className="text-4xl font-bold text-primary">{score.correct}</div>
                                <div className="text-text-secondary text-sm uppercase tracking-wide">Correct</div>
                            </div>
                            <div className="text-center">
                                <div className="text-4xl font-bold text-error">{score.incorrect}</div>
                                <div className="text-text-secondary text-sm uppercase tracking-wide">Incorrect</div>
                            </div>
                        </div>
                        <button
                            onClick={handleReset}
                            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-full hover:bg-primary-hover transition-colors font-medium shadow-lg shadow-primary/20"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Restart Deck
                        </button>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center">
                        {/* Explicit Controls */}
                        <div className="flex gap-4 w-full max-w-xs mb-8">
                            <button
                                onClick={() => handleNext(false)}
                                className="flex-1 py-4 rounded-xl bg-error/10 border border-error/20 text-error font-bold hover:bg-error/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                <X className="w-5 h-5" />
                                Incorrect
                            </button>
                            <button
                                onClick={() => handleNext(true)}
                                className="flex-1 py-4 rounded-xl bg-primary/10 border border-primary/20 text-primary font-bold hover:bg-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                <Check className="w-5 h-5" />
                                Correct
                            </button>
                        </div>

                        <div className="relative w-full aspect-[3/4] perspective-1000 mb-8">
                            <motion.div
                                className="w-full h-full relative preserve-3d transition-all duration-500"
                                animate={{ rotateY: isFlipped ? 180 : 0 }}
                                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                            >
                                {/* Front */}
                                <div
                                    className="absolute w-full h-full backface-hidden glass-card border border-border-default flex flex-col items-center justify-center p-8 text-center bg-bg-surface/80 backdrop-blur-xl cursor-pointer hover:bg-bg-elevated/50 transition-colors"
                                    onClick={() => setIsFlipped(true)}
                                >
                                    <div className="w-16 h-16 rounded-full bg-bg-elevated flex items-center justify-center mb-8 border border-border-default">
                                        <Layers className="w-8 h-8 text-primary" />
                                    </div>
                                    <span className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4">Tap to flip</span>
                                    <div className="text-center">
                                        <h3 className="text-4xl font-bold text-text-primary mb-4">
                                            {invertCards ? cards[currentIndex].front : cards[currentIndex].back}
                                        </h3>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                speak(
                                                    invertCards ? cards[currentIndex].front : cards[currentIndex].back,
                                                    invertCards ? activeSet.targetLanguage : 'en-US'
                                                );
                                            }}
                                            className="p-3 rounded-full bg-bg-elevated hover:bg-bg-elevated-hover transition-colors text-primary inline-flex"
                                        >
                                            <Volume2 size={24} />
                                        </button>
                                    </div>
                                </div>

                                {/* Back */}
                                <div
                                    className="absolute w-full h-full backface-hidden glass-card border border-primary/30 flex flex-col items-center justify-center p-8 text-center bg-primary/10 backdrop-blur-xl cursor-pointer"
                                    style={{ transform: 'rotateY(180deg)' }}
                                    onClick={() => setIsFlipped(false)}
                                >
                                    <span className="text-xs font-bold text-primary uppercase tracking-wider mb-4">
                                        {invertCards ? "Target" : "Meaning"}
                                    </span>
                                    <h3 className="text-4xl font-bold text-text-primary mb-4">
                                        {invertCards ? cards[currentIndex].back : cards[currentIndex].front}
                                    </h3>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            speak(
                                                invertCards ? cards[currentIndex].back : cards[currentIndex].front,
                                                invertCards ? 'en-US' : activeSet.targetLanguage
                                            );
                                        }}
                                        className="p-3 rounded-full bg-bg-elevated hover:bg-bg-elevated-hover transition-colors text-primary inline-flex"
                                    >
                                        <Volume2 size={24} />
                                    </button>
                                </div>
                            </motion.div>
                        </div>


                    </div>
                )}
            </div>
        </div>
    );
};

export default FlashcardDeck;
