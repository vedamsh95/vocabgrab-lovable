import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { Play, Pause, X, Share2, Volume2, VolumeX, Eye, EyeOff, Maximize2, Minimize2, CheckCircle, ScanSearch, Clock, BarChart3 } from 'lucide-react';
import { NativeTranslation } from '../../lib/native/translation';
import { Capacitor } from '@capacitor/core';
import { TranslationClient } from '../../lib/translationClient';
import { GrammarClient } from '../../lib/grammarClient';
import { useProgressStore } from '../../store/useProgressStore';
import type { ReadingContent, AnalyzedSentence } from '../../types/schema';
import Logo from '../Common/Logo';

import { useReadStore } from '../../store/useReadStore';
import { getLanguageCode, getBestVoice, getNLLBCode } from '../../lib/languages';
import { lookupWord } from '../../lib/dictionary';
import { InteractiveSegment } from './InteractiveSegment';
import { ReadingInspector } from './ReadingInspector';
import { ReadingLab } from './ReadingLab';
import { InfographicModal, type ShareableContent } from '../Infographics/InfographicModal';

interface ReadingLoungeProps {
    content: ReadingContent;
    onBack: () => void;
}

const ReadingLounge: React.FC<ReadingLoungeProps> = ({ content, onBack }) => {
    // --- State ---
    const [selectedSentence, setSelectedSentence] = useState<AnalyzedSentence | null>(null);
    // --- State: View Modes ---
    const [xRayMode, setXRayMode] = useState(false);
    const [isMissingInkMode, setIsMissingInkMode] = useState(false);
    const [focusMode, setFocusMode] = useState(false);
    const [isWordMode, setIsWordMode] = useState(false); // New Word Mode State
    const [autoPlay, setAutoPlay] = useState(false); // New: Toggle for Auto-TTS
    const [selectionMode, setSelectionMode] = useState<'sentence' | 'word'>('sentence');
    const [selectedWord, setSelectedWord] = useState<{ word: string; translation: string; grammarTip?: string } | null>(null);
    const [quickTranslation, setQuickTranslation] = useState<{ word: string; translation: string } | null>(null);

    // --- State: Gamification ---
    const { streak, dailyGoal, addReadingTime, checkStreak } = useProgressStore();
    const [, setElapsedTime] = useState(0);
    const [showShareModal, setShowShareModal] = useState(false);

    const getShareableContent = (): ShareableContent => {
        const rawContent = content.content || [];
        // Randomly select 5 items
        const shuffled = [...rawContent].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 5);

        const items = selected.map((s: any) => ({
            sentence: s.sentence,
            translation: s.translation,
            formationNote: s.formationNote || s.smartLesson?.construction || "Analysis Unavailable",
            grammarTags: s.grammarTags || [],
            nuanceNote: s.nuanceNote
        }));

        return {
            type: 'reading',
            title: content.title,
            items: items.length > 0 ? items : [{ sentence: "No content", translation: "-", formationNote: "-" }]
        };
    };

    // Timer: Track active reading time
    useEffect(() => {
        checkStreak(); // Ensure streak is up to date
        const timer = setInterval(() => {
            setElapsedTime(prev => {
                const newValue = prev + 1;
                // Every 60 seconds, log 1 minute to store
                if (newValue % 60 === 0) {
                    addReadingTime(1);
                }
                return newValue;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Calculate Daily Progress for Ring
    // const progressPercent = Math.min((dailyGoal.currentMinutes / dailyGoal.targetMinutes) * 100, 100);

    // Mobile Navigation State
    const [activeTab, setActiveTab] = useState<'reader' | 'reference' | 'lab'>('reader');

    // Auto-Switch Tabs on Selection (Mobile UX)
    useEffect(() => {
        if (window.innerWidth < 1024) { // Mobile Only Check
            if (selectedWord || selectedSentence) {
                // If user selects something, show Reference (unless they are already in Lab)
                if (activeTab === 'reader') setActiveTab('reference');
            }
        }
    }, [selectedSentence, selectedWord]);


    // --- Karaoke Store ---
    const { isPlaying, activeSegmentId, play, pause, setSegment } = useReadStore();
    const synthRef = useRef<SpeechSynthesis | null>(null);
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    const isChat = content.mode === 'Conversation';

    const [modelLoading, setModelLoading] = useState(false);
    const [modelProgress, setModelProgress] = useState<{ status: string; file: string; progress: number } | null>(null);
    const translationClientRef = useRef<TranslationClient | null>(null);
    const grammarClientRef = useRef<GrammarClient | null>(null);

    // --- Init ---
    useEffect(() => {
        if (typeof window !== 'undefined') {
            synthRef.current = window.speechSynthesis || null;
        }
        translationClientRef.current = new TranslationClient((data) => {
            setModelLoading(true);
            setModelProgress(data);
            if (data.status === 'ready') {
                setModelLoading(false);
                setModelProgress(null);
            }
        });
        grammarClientRef.current = new GrammarClient((data) => {
            if (data.status === 'loading') setModelLoading(true);
            else if (data.status === 'complete' || data.status === 'ready') setModelLoading(false);
        });

        return () => {
            if (synthRef.current) synthRef.current.cancel();
            translationClientRef.current?.terminate();
        };
    }, []);

    // --- Playback ---
    useEffect(() => {
        if (isPlaying && !activeSegmentId) {
            if (content.content.length > 0) setSegment(content.content[0].id);
        } else if (!isPlaying) {
            synthRef.current?.cancel();
        }
    }, [isPlaying, activeSegmentId, content.content, setSegment]);

    useEffect(() => {
        if (isPlaying && activeSegmentId && synthRef.current) {
            const segment = content.content.find(s => s.id === activeSegmentId);
            if (segment) {
                synthRef.current.cancel();
                const utterance = new SpeechSynthesisUtterance(segment.sentence);
                utteranceRef.current = utterance;
                const langCode = getLanguageCode(content.targetLanguage || 'German');
                utterance.lang = langCode;
                const voice = getBestVoice(langCode);
                if (voice) utterance.voice = voice;
                utterance.rate = 0.9;
                utterance.onend = () => {
                    const currentIndex = content.content.findIndex(s => s.id === activeSegmentId);
                    if (currentIndex < content.content.length - 1) {
                        setSegment(content.content[currentIndex + 1].id);
                    } else {
                        pause();
                        setSegment(null);
                    }
                };
                synthRef.current.speak(utterance);
            }
        }
    }, [activeSegmentId, isPlaying, content.content, setSegment, pause]);

    // Auto-scroll
    const activeRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (activeRef.current) {
            activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [activeSegmentId]);


    const handleTogglePlay = () => isPlaying ? pause() : play();

    const handleWordClick = async (word: string, e: React.MouseEvent) => {
        e.stopPropagation();

        // Mobile: strict check for Word Mode
        if (Capacitor.isNativePlatform() && !isWordMode) return;

        // If not mobile, let them click easily, OR enforce word mode if you prefer consistency.
        // User request: "when people go in to word mode" -> implies mode is required.
        // Let's enforce it generally for clarity, or at least on mobile.
        if (!isWordMode && window.innerWidth < 1024) return;

        // 1. Dictionary Check (Local)
        const dictEntry = lookupWord(word);
        if (dictEntry) {
            setSelectedWord({ word: dictEntry.word, translation: dictEntry.definition, grammarTip: dictEntry.pos || "Dictionary" });
            return;
        }

        setSelectedWord({ word: word, translation: "Translating...", grammarTip: "Neural AI" });

        // 2. Translation (Native vs Web)
        try {
            if (Capacitor.isNativePlatform()) {
                // Translate TO the user's native language (assumed English if not set, or fetch profile)
                // content.targetLanguage is the SOURCE (e.g. German)
                // We want to translate German -> English
                // TODO: Fetch user's actual native language preference if available, defaulting to English
                // Source: content.targetLanguage (e.g. German)
                // Target: User's native language (e.g. English) -> 'en'
                // We use getLanguageCode() to ensure we get a valid code (e.g. 'de-DE') then split.
                const sourceLangCode = getLanguageCode(content.targetLanguage).split('-')[0];
                const translation = await NativeTranslation.translate(word, 'en', sourceLangCode);

                if (isWordMode) {
                    // Close the "Translating..." placeholder (Inspector)
                    setSelectedWord(null);
                    setQuickTranslation({ word, translation: translation || "Offline" });
                    return; // STOP here, don't open full inspector
                }

                if (translation) {
                    setSelectedWord({ word: word, translation: translation, grammarTip: "Native Translation" });
                } else {
                    setSelectedWord({ word: word, translation: "Offline", grammarTip: "Error" });
                }
            } else if (translationClientRef.current) {
                const nllbCode = getNLLBCode(content.targetLanguage);
                const translation = await translationClientRef.current.translate(word, nllbCode, 'eng_Latn');
                setModelLoading(false);
                setModelProgress(null);
                setSelectedWord({ word: word, translation: translation, grammarTip: "Direct Translation" });
            } else {
                setSelectedWord({ word: word, translation: "Model not ready", grammarTip: "Offline" });
            }
        } catch (err) {
            console.error(err);
            setSelectedWord({ word: word, translation: "Error translating", grammarTip: "Offline Mode" });
        }
    };

    // --- RENDER ---
    return (
        <div className="relative flex flex-col w-full min-h-screen xl:min-h-0 xl:h-[calc(100vh-100px)]">

            {/* MOBILE LAYOUT (No Tabs, Just Reader + Overlays) */}
            <div className="xl:hidden flex-1 flex flex-col h-full overflow-hidden bg-bg-base">

                {/* 1. FIXED HEADER */}
                <div className="shrink-0 z-40 bg-bg-base/95 backdrop-blur-md border-b border-border-default shadow-sm">
                    {/* Row 1: Title & Actions */}
                    <div className="px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <button onClick={onBack} className="p-2 -ml-2 text-text-muted hover:text-text-primary rounded-full shrink-0">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                            </button>
                            <h1 className="text-lg font-bold text-text-primary truncate">{content.title}</h1>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                            <button onClick={() => setShowShareModal(true)} className="p-2 text-text-muted rounded-full hover:bg-bg-elevated">
                                <Share2 size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Row 2: Control Tabs */}
                    <div className="px-4 pb-3 overflow-x-auto no-scrollbar">
                        <div className="flex items-center gap-2">
                            {/* Play Toggle Tab */}
                            <button
                                onClick={handleTogglePlay}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap border",
                                    isPlaying
                                        ? "bg-primary/10 text-primary border-primary/20"
                                        : "bg-bg-elevated border-transparent text-text-muted hover:text-text-primary"
                                )}
                            >
                                {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} />}
                                {isPlaying ? "Pause" : "Listen"}
                            </button>

                            {/* Auto-Play Toggle */}
                            <button
                                onClick={() => setAutoPlay(!autoPlay)}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap border",
                                    autoPlay
                                        ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                        : "bg-bg-elevated border-transparent text-text-muted hover:text-text-primary"
                                )}
                            >
                                {autoPlay ? <Volume2 size={16} /> : <VolumeX size={16} />}
                                Auto-Play
                            </button>

                            {/* X-Ray Toggle */}
                            <button
                                onClick={() => setXRayMode(!xRayMode)}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap border",
                                    xRayMode
                                        ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                                        : "bg-bg-elevated border-transparent text-text-muted hover:text-text-primary"
                                )}
                            >
                                {xRayMode ? <Eye size={16} /> : <EyeOff size={16} />}
                                X-Ray
                            </button>

                            {/* Missing Ink Toggle */}
                            <button
                                onClick={() => setIsMissingInkMode(!isMissingInkMode)}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap border",
                                    isMissingInkMode
                                        ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                        : "bg-bg-elevated border-transparent text-text-muted hover:text-text-primary"
                                )}
                            >
                                <div className={clsx("w-3 h-3 border-2 rounded-full", isMissingInkMode ? "border-amber-500 bg-amber-500" : "border-current")} />
                                Missing Ink
                            </button>

                            {/* Word Mode Toggle */}
                            <button
                                onClick={() => {
                                    const next = !isWordMode;
                                    setIsWordMode(next);
                                    setSelectionMode(next ? 'word' : 'sentence');
                                    // Clear any existing selection to reset UI
                                    setSelectedWord(null);
                                    setSelectedSentence(null);
                                }}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap border",
                                    isWordMode
                                        ? "bg-purple-500/10 text-purple-500 border-purple-500/20"
                                        : "bg-bg-elevated border-transparent text-text-muted hover:text-text-primary"
                                )}
                            >
                                <ScanSearch size={16} />
                                Word Mode
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. SCROLLABLE CONTENT BODY */}
                <div className={clsx("flex-1 overflow-y-auto overscroll-y-contain scrollbar-hide p-4 pb-48 leading-loose", isChat ? "space-y-4" : "space-y-4")}>
                    {(content.content || []).map((item) => (
                        <InteractiveSegment
                            key={item.id}
                            segment={item}
                            isActive={activeSegmentId === item.id || selectedSentence?.id === item.id}
                            isChat={isChat}
                            xRayMode={xRayMode}
                            isMissingInkMode={isMissingInkMode}
                            selectedWord={selectedWord}
                            selectionMode={selectionMode}
                            targetLanguage={content.targetLanguage}
                            onActivate={() => {
                                if (selectionMode === 'sentence') {
                                    setSelectedSentence(item);
                                    setSegment(item.id);
                                    if (autoPlay && !isPlaying) play();
                                }
                            }}
                            onWordClick={handleWordClick}
                        />
                    ))}
                    <div className="h-32 flex items-center justify-center">
                        <button
                            onClick={() => { useProgressStore.getState().addXP(50); alert("Story Completed!"); }}
                            className="px-6 py-3 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl font-bold transition-all flex items-center gap-2"
                        >
                            <CheckCircle size={18} /> Mark Complete
                        </button>
                    </div>
                </div>

                {/* OLD FLOATING ACTIONS REMOVED - NOW IN HEADER TABS */}

                {/* MOBILE INSPECTOR SHEET (Overlay) */}
                <AnimatePresence>
                    {(selectedWord || selectedSentence) && (
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: '0%' }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed inset-x-0 bottom-0 z-[100] bg-bg-surface border-t border-border-default rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.2)] max-h-[85vh] overflow-hidden flex flex-col"
                        >
                            {/* Drag Handle */}
                            <div className="flex justify-center pt-3 pb-1" onClick={() => { setSelectedWord(null); setSelectedSentence(null); }}>
                                <div className="w-12 h-1.5 rounded-full bg-border-default/50" />
                            </div>

                            {/* Actions Header */}
                            <div className="flex items-center justify-between px-4 py-2 border-b border-border-subtle shrink-0">
                                {selectedWord ? (
                                    <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
                                        Word Analysis
                                    </span>
                                ) : (
                                    // Sentence Mode: Tabs
                                    <div className="flex bg-bg-elevated rounded-lg p-1">
                                        <button
                                            onClick={() => setActiveTab('reference')}
                                            className={clsx(
                                                "px-3 py-1 rounded-md text-xs font-bold transition-all",
                                                activeTab !== 'lab' ? "bg-bg-surface shadow text-primary" : "text-text-muted"
                                            )}
                                        >
                                            Analysis
                                        </button>
                                        <button
                                            onClick={() => setActiveTab('lab')}
                                            className={clsx(
                                                "px-3 py-1 rounded-md text-xs font-bold transition-all",
                                                activeTab === 'lab' ? "bg-bg-surface shadow text-primary" : "text-text-muted"
                                            )}
                                        >
                                            Practice
                                        </button>
                                    </div>
                                )}

                                <button onClick={() => { setSelectedWord(null); setSelectedSentence(null); }} className="p-2 bg-bg-elevated rounded-full text-text-muted hover:text-text-primary">
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="overflow-y-auto p-4 pb-12">
                                {selectedWord ? (
                                    <ReadingInspector
                                        selectedWord={selectedWord}
                                        selectedSentence={null}
                                        onCloseWord={() => setSelectedWord(null)}
                                        onCloseSentence={() => setSelectedSentence(null)}
                                        targetLanguage={content.targetLanguage || 'German'}
                                        modelLoading={modelLoading}
                                        modelProgress={modelProgress}
                                    />
                                ) : (
                                    <>
                                        {/* Mobile Tab Switching for Sentence */}
                                        <div className={activeTab === 'lab' ? 'hidden' : 'block'}>
                                            <ReadingInspector
                                                selectedWord={null}
                                                selectedSentence={selectedSentence}
                                                onCloseWord={() => setSelectedWord(null)}
                                                onCloseSentence={() => setSelectedSentence(null)}
                                                targetLanguage={content.targetLanguage || 'German'}
                                                modelLoading={modelLoading}
                                                modelProgress={modelProgress}
                                            />
                                        </div>
                                        <div className={activeTab === 'lab' ? 'block' : 'hidden'}>
                                            <ReadingLab
                                                selectedSentence={selectedSentence}
                                                content={content}
                                                targetLanguage={content.targetLanguage || 'German'}
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Quick Translation Sheet (Word Mode) */}
                <AnimatePresence>
                    {quickTranslation && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setQuickTranslation(null)}
                                className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm"
                            />
                            <motion.div
                                initial={{ y: '100%' }}
                                animate={{ y: '0%' }}
                                exit={{ y: '100%' }}
                                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                className="fixed inset-x-0 bottom-0 z-[101] bg-bg-surface border-t border-border-default rounded-t-3xl shadow-xl flex flex-col p-6"
                            >
                                <div className="flex justify-center -mt-2 mb-4" onClick={() => setQuickTranslation(null)}>
                                    <div className="w-12 h-1.5 rounded-full bg-border-default/50" />
                                </div>

                                <div className="text-center">
                                    <h3 className="text-2xl font-bold text-text-primary mb-2">{quickTranslation.word}</h3>
                                    <div className="h-px w-16 bg-border-default mx-auto mb-4" />
                                    <p className="text-xl text-primary font-medium">{quickTranslation.translation}</p>
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

                {/* Backdrop for Sheet */}
                <AnimatePresence>
                    {(selectedWord || selectedSentence) && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => { setSelectedWord(null); setSelectedSentence(null); }}
                            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
                        />
                    )}
                </AnimatePresence>

            </div>

            {/* DESKTOP LAYOUT - STANDARD 3-COLUMN GRID */}
            <div className="hidden xl:flex flex-row gap-6 h-full max-w-[1920px] mx-auto w-full px-6 lg:px-8 pb-8">

                {/* 1. READER PANEL (Visible if tab='reader' OR desktop) */}
                <div className={clsx(
                    "flex-1 glass-panel rounded-2xl p-6 overflow-y-auto relative transition-all duration-300 block"
                )}>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6 sticky top-0 bg-bg-surface/80 backdrop-blur-md py-2 z-10 border-b border-border-default">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={onBack}
                                className="mr-2 p-2 hover:bg-bg-elevated rounded-lg text-text-muted hover:text-text-primary transition-colors"
                                title="Back to Anthology"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
                            </button>
                            <Logo size="small" />
                            <div className="flex flex-col">
                                <h2 className="text-lg font-bold text-text-primary truncate max-w-sm">{content.title}</h2>
                                <div className="flex items-center gap-3 text-xs text-text-muted">
                                    <div className="flex items-center gap-1">
                                        <Clock size={12} /> {streak.count} Day Streak
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <BarChart3 size={12} /> Goal: {dailyGoal.currentMinutes}/{dailyGoal.targetMinutes}m
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setShowShareModal(true)}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary text-xs font-bold transition-all border border-border-subtle hover:border-primary/30 mr-2"
                            >
                                <Share2 size={14} /> Share
                            </button>

                            <div className="flex bg-bg-elevated rounded-lg p-1 border border-border-subtle">
                                <button
                                    onClick={() => { setSelectionMode('sentence'); setSelectedWord(null); }}
                                    className={clsx("px-3 py-1 rounded-md text-xs font-bold transition-all", selectionMode === 'sentence' ? "bg-primary/20 text-primary shadow-sm" : "hover:bg-bg-surface text-text-muted hover:text-text-primary")}
                                >
                                    Sentence
                                </button>
                                <button
                                    onClick={() => { setSelectionMode('word'); setSelectedSentence(null); }}
                                    className={clsx("px-3 py-1 rounded-md text-xs font-bold transition-all", selectionMode === 'word' ? "bg-primary/20 text-primary shadow-sm" : "hover:bg-bg-surface text-text-muted hover:text-text-primary")}
                                >
                                    Word
                                </button>
                            </div>
                        </div>
                    </div>


                    {/* Content Scroll Area */}
                    <div className={clsx("max-w-3xl mx-auto pb-24 lg:pb-8", isChat ? "space-y-6 px-2" : "px-4 sm:px-8 py-4 leading-loose")}>
                        {/* X-Ray Legend */}
                        <AnimatePresence>
                            {xRayMode && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mb-8 flex flex-wrap gap-4 p-4 rounded-xl bg-indigo-900/10 border border-indigo-500/20 text-xs"
                                >
                                    <div className="font-bold text-indigo-400 uppercase tracking-wider mr-2 self-center">X-Ray Active</div>
                                    <span className="flex items-center gap-1.5 text-text-secondary"><span className="w-2 h-2 rounded-full bg-info"></span>Subject</span>
                                    <span className="flex items-center gap-1.5 text-text-secondary"><span className="w-2 h-2 rounded-full bg-error"></span>Verb</span>
                                    <span className="flex items-center gap-1.5 text-text-secondary"><span className="w-2 h-2 rounded-full bg-primary"></span>Object</span>
                                    <span className="flex items-center gap-1.5 text-text-secondary"><span className="w-2 h-2 rounded-full bg-warning"></span>Desc</span>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className={clsx("duration-500", focusMode ? "max-w-4xl" : "")}>
                            {(content.content || []).map((item) => (
                                <InteractiveSegment
                                    key={item.id}
                                    segment={item}
                                    isActive={activeSegmentId === item.id || selectedSentence?.id === item.id}
                                    isChat={isChat}
                                    xRayMode={xRayMode}
                                    isMissingInkMode={isMissingInkMode}
                                    selectedWord={selectedWord}
                                    selectionMode={selectionMode}
                                    targetLanguage={content.targetLanguage}
                                    onActivate={() => {
                                        if (selectionMode === 'sentence') {
                                            setSelectedSentence(item);
                                            setSegment(item.id);
                                            if (autoPlay && !isPlaying) play();
                                        }
                                    }}
                                    onWordClick={handleWordClick}
                                />
                            ))}
                            <div className="h-32 flex items-center justify-center">
                                <button
                                    onClick={() => { useProgressStore.getState().addXP(50); alert("Story Completed!"); }}
                                    className="px-6 py-3 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl font-bold transition-all flex items-center gap-2"
                                >
                                    <CheckCircle size={18} /> Mark Complete
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Floating Control Bar (Desktop) */}
                    <div className="hidden lg:flex sticky bottom-6 left-0 right-0 justify-center z-50 pointer-events-none">
                        <div className="flex items-center gap-2 p-2 bg-bg-surface/80 backdrop-blur-xl border border-border-default rounded-full shadow-2xl pointer-events-auto transition-all hover:bg-bg-surface/90 hover:border-border-default hover:scale-105">
                            <button onClick={handleTogglePlay} className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:scale-105 transition-all">
                                {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
                            </button>
                            <div className="w-px h-6 bg-border-subtle mx-2" />

                            <button onClick={() => setAutoPlay(!autoPlay)} className={clsx("p-2.5 rounded-full transition-all", autoPlay ? "bg-emerald-500/10 text-emerald-500" : "hover:bg-bg-elevated text-text-muted hover:text-text-primary")} title="Auto-Play">
                                {autoPlay ? <Volume2 size={20} /> : <VolumeX size={20} />}
                            </button>
                            <button onClick={() => setXRayMode(!xRayMode)} className={clsx("p-2.5 rounded-full transition-all", xRayMode ? "bg-indigo-500/10 text-indigo-400" : "hover:bg-bg-elevated text-text-muted hover:text-text-primary")} title="X-Ray">
                                {xRayMode ? <Eye size={20} /> : <EyeOff size={20} />}
                            </button>
                            <button onClick={() => setIsMissingInkMode(!isMissingInkMode)} className={clsx("p-2.5 rounded-full transition-all", isMissingInkMode ? "bg-amber-500/10 text-amber-500" : "hover:bg-bg-elevated text-text-muted hover:text-text-primary")} title="Missing Ink">
                                <div className={clsx("w-4 h-4 border-2 rounded-full", isMissingInkMode ? "border-amber-500 bg-amber-500" : "border-current")} />
                            </button>
                            <div className="w-px h-6 bg-border-subtle mx-2" />
                            <button onClick={() => setFocusMode(!focusMode)} className={clsx("p-2.5 rounded-full transition-all", focusMode ? "bg-primary/10 text-primary" : "hover:bg-bg-elevated text-text-muted hover:text-text-primary")} title="Focus Mode">
                                {focusMode ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. INSPECTOR PANEL (Center - 25%) */}
                <div className={clsx(
                    "hidden lg:block w-[320px] shrink-0 h-full transition-all duration-500",
                    focusMode ? "hidden" : "block"
                )}>
                    <div className="h-full flex flex-col glass-panel rounded-2xl overflow-hidden">
                        <ReadingInspector
                            selectedWord={selectedWord}
                            selectedSentence={selectedSentence}
                            onCloseWord={() => setSelectedWord(null)}
                            onCloseSentence={() => setSelectedSentence(null)}
                            targetLanguage={content.targetLanguage || 'German'}
                            modelLoading={modelLoading}
                            modelProgress={modelProgress}
                        />
                    </div>
                </div>

                {/* 3. LAB PANEL (Right - 25%) */}
                <div className={clsx(
                    "hidden xl:block w-[400px] shrink-0 h-full transition-all duration-500",
                    focusMode ? "hidden" : "block"
                )}>
                    <div className="h-full flex flex-col glass-panel rounded-2xl overflow-hidden">
                        <ReadingLab
                            selectedSentence={selectedSentence}
                            content={content}
                            targetLanguage={content.targetLanguage || 'German'}
                        />
                    </div>
                </div>

            </div>

            {/* Mobile Nav Removed - Replaced by Top Tabs */}
            {showShareModal && (
                <InfographicModal
                    isOpen={showShareModal}
                    onClose={() => setShowShareModal(false)}
                    content={getShareableContent()}
                />
            )}

            {/* Mobile Action Sheet Drawer */}
            <AnimatePresence>
                {(selectedWord || selectedSentence) && (
                    <div className="xl:hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm pointer-events-auto"
                            onClick={() => { setSelectedWord(null); setSelectedSentence(null); }}
                        />

                        {/* Sheet */}
                        <motion.div
                            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="pointer-events-auto bg-bg-surface w-full sm:w-[500px] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col"
                        >
                            {/* Handle Bar */}
                            <div className="h-1.5 w-12 bg-border-active rounded-full mx-auto my-3 opacity-50 block sm:hidden" />

                            <div className="p-4 overflow-y-auto">
                                <ReadingInspector
                                    selectedWord={selectedWord}
                                    selectedSentence={selectedSentence}
                                    onCloseWord={() => setSelectedWord(null)}
                                    onCloseSentence={() => setSelectedSentence(null)}
                                    targetLanguage={content.targetLanguage || 'German'}
                                    modelLoading={modelLoading}
                                    modelProgress={modelProgress}
                                />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            {/* Quick Translation Sheet (Word Mode) */}
            <AnimatePresence>
                {quickTranslation && (
                    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/30 backdrop-blur-sm pointer-events-auto"
                            onClick={() => setQuickTranslation(null)}
                        />
                        <motion.div
                            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="pointer-events-auto bg-bg-surface w-full sm:w-[400px] rounded-t-2xl sm:rounded-2xl shadow-2xl p-6 pb-8 flex flex-col gap-4"
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-text-secondary text-sm font-medium mb-1">Translation</p>
                                    <h3 className="text-2xl font-bold text-text-primary">{quickTranslation.word}</h3>
                                </div>
                                <button onClick={() => setQuickTranslation(null)} className="p-2 bg-bg-elevated rounded-full hover:bg-bg-elevated-hover">
                                    <X size={20} className="text-text-muted" />
                                </button>
                            </div>

                            <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
                                <p className="text-xl font-bold text-primary">{quickTranslation.translation}</p>
                            </div>

                            <button
                                onClick={() => {
                                    // Add to flashcards logic here if needed, for now just close
                                    setQuickTranslation(null);
                                }}
                                className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 active:scale-95 transition-transform"
                            >
                                Got it
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ReadingLounge;
