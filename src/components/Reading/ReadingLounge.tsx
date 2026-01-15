import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { BookOpen, MessageCircle, Newspaper, Eye, EyeOff, Play, Pause, Loader2, Check, Maximize2, Minimize2, Clock, Volume2, VolumeX } from 'lucide-react';
import { TranslationClient } from '../../lib/translationClient';
import { GrammarClient } from '../../lib/grammarClient';
import { useProgressStore } from '../../store/useProgressStore';
import type { ReadingContent, AnalyzedSentence } from '../../types/schema';
import Logo from '../Common/Logo';
import HelpButton from '../Common/HelpButton';

import { useReadStore } from '../../store/useReadStore';
import { getLanguageCode, getBestVoice, getNLLBCode } from '../../lib/languages';
import { lookupWord } from '../../lib/dictionary';
import { InteractiveSegment } from './InteractiveSegment';
import { ReadingInspector } from './ReadingInspector';
import { ReadingLab } from './ReadingLab';
import { ReadingMobileNav } from './ReadingMobileNav'; // NEW

interface ReadingLoungeProps {
    content: ReadingContent;
}

const ReadingLounge: React.FC<ReadingLoungeProps> = ({ content }) => {
    // --- State ---
    const [selectedSentence, setSelectedSentence] = useState<AnalyzedSentence | null>(null);
    // --- State: View Modes ---
    const [xRayMode, setXRayMode] = useState(false);
    const [isMissingInkMode, setIsMissingInkMode] = useState(false);
    const [focusMode, setFocusMode] = useState(false);
    const [autoPlay, setAutoPlay] = useState(false); // New: Toggle for Auto-TTS
    const [selectionMode, setSelectionMode] = useState<'sentence' | 'word'>('sentence');
    const [selectedWord, setSelectedWord] = useState<{ word: string; translation: string; grammarTip?: string } | null>(null);

    // --- State: Gamification ---
    const { streak, dailyGoal, addReadingTime, checkStreak } = useProgressStore();
    const [, setElapsedTime] = useState(0);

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
    const progressPercent = Math.min((dailyGoal.currentMinutes / dailyGoal.targetMinutes) * 100, 100);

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
        synthRef.current = window.speechSynthesis;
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
        const dictEntry = lookupWord(word);
        if (dictEntry) {
            setSelectedWord({ word: dictEntry.word, translation: dictEntry.definition, grammarTip: dictEntry.pos || "Dictionary" });
            return;
        }

        setSelectedWord({ word: word, translation: "Translating...", grammarTip: "Neural AI" });
        try {
            if (translationClientRef.current) {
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
        <div className="relative h-[calc(100vh-80px)] lg:h-[calc(100vh-100px)] flex flex-col lg:flex-row gap-6 overflow-hidden">

            {/* 1. READER PANEL (Visible if tab='reader' OR desktop) */}
            <div className={clsx(
                "flex-1 glass-panel rounded-2xl p-6 overflow-y-auto relative transition-all duration-300",
                activeTab !== 'reader' ? "hidden lg:block" : "block"
            )}>
                <div className="flex items-center justify-between mb-6 sticky top-0 bg-bg-surface/80 backdrop-blur-md py-2 z-10 border-b border-border-default">
                    <Logo size="small" />
                    <div className="flex items-center gap-3">
                        {/* Streak & Daily Goal Display */}
                        <div className="flex items-center gap-4 mr-4">
                            <div className="flex items-center gap-1 text-warning" title="Daily Streak">
                                <div className="relative">
                                    <Clock size={20} className={clsx(streak.count > 0 ? "fill-warning/20" : "")} />
                                </div>
                                <span className="font-bold font-mono">{streak.count}</span>
                            </div>

                            {/* Daily Goal Ring */}
                            <div className="flex items-center gap-2 group cursor-help" title={`Daily Goal: ${dailyGoal.currentMinutes}/${dailyGoal.targetMinutes} min`}>
                                <div className="relative w-6 h-6">
                                    <svg className="w-full h-full -rotate-90">
                                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="transparent" className="text-border-subtle" />
                                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="transparent"
                                            className="text-primary transition-all duration-1000"
                                            strokeDasharray="63"
                                            strokeDashoffset={63 - (63 * progressPercent) / 100}
                                        />
                                    </svg>
                                </div>
                                <span className="text-xs font-bold text-text-muted group-hover:text-primary-hover transition-colors">
                                    {dailyGoal.currentMinutes}/{dailyGoal.targetMinutes}m
                                </span>
                            </div>
                        </div>

                        <div className="p-2 rounded-lg bg-primary/20 text-primary hidden sm:block">
                            {content.mode === 'Conversation' && <MessageCircle size={24} />}
                            {content.mode === 'Story' && <BookOpen size={24} />}
                            {content.mode === 'News' && <Newspaper size={24} />}
                        </div>
                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold text-text-primary truncate max-w-[200px] sm:max-w-md">{content.title}</h2>
                            <div className="flex gap-2 mt-1">
                                <button
                                    onClick={() => { setSelectionMode('sentence'); setSelectedWord(null); }}
                                    className={clsx("text-xs px-2 py-0.5 rounded transition-colors", selectionMode === 'sentence' ? "bg-bg-elevated-hover text-text-primary" : "text-text-secondary hover:text-text-primary")}
                                >
                                    Sentence Mode
                                </button>
                                <button
                                    onClick={() => { setSelectionMode('word'); setSelectedSentence(null); }}
                                    className={clsx("text-xs px-2 py-0.5 rounded transition-colors", selectionMode === 'word' ? "bg-bg-elevated-hover text-text-primary" : "text-text-secondary hover:text-text-primary")}
                                >
                                    Word Mode
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Mobile: Compact Controls */}
                        <div className="flex lg:hidden gap-2">
                            <button
                                onClick={handleTogglePlay}
                                className="p-2 rounded-full bg-primary hover:bg-primary-hover text-white shadow-lg"
                            >
                                {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                            </button>
                        </div>

                        {/* Desktop: Status Indicators Only (Controls moved to bottom) */}
                        <div className="hidden lg:flex items-center gap-3">
                            <HelpButton feature="reading" />
                            {modelLoading && (
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-info/10 text-info text-xs font-medium border border-info/20">
                                    <Loader2 size={14} className="animate-spin" />
                                    {modelProgress ? `Loading AI: ${Math.round(modelProgress.progress || 0)}%` : "Loading AI..."}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* X-Ray Legend */}
                <AnimatePresence>
                    {xRayMode && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="mb-6 flex flex-wrap gap-3 p-3 rounded-xl bg-bg-elevated border border-border-default text-xs"
                        >
                            <span className="flex items-center gap-1.5 text-info-light"><span className="w-2 h-2 rounded-full bg-info"></span>Subject</span>
                            <span className="flex items-center gap-1.5 text-error-light"><span className="w-2 h-2 rounded-full bg-error"></span>Verb</span>
                            <span className="flex items-center gap-1.5 text-primary-light"><span className="w-2 h-2 rounded-full bg-primary"></span>Object/Place</span>
                            <span className="flex items-center gap-1.5 text-warning-light"><span className="w-2 h-2 rounded-full bg-warning"></span>Adj/Adv</span>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className={clsx("max-w-3xl mx-auto pb-24 lg:pb-8", isChat ? "space-y-6 px-2" : "px-4 sm:px-8 py-4 leading-loose")}>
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
                                    if (autoPlay && !isPlaying) play(); // Only auto-play if enabled
                                }
                            }}
                            onWordClick={handleWordClick}
                        />
                    ))}

                    {/* Finish Button */}
                    <div className="mt-12 mb-8 flex justify-center">
                        <button
                            onClick={() => {
                                useProgressStore.getState().addXP(50);
                                alert("Story Completed! +50 XP");
                            }}
                            className="px-8 py-4 bg-gradient-to-r from-primary to-primary-hover rounded-xl font-bold text-white shadow-lg hover:scale-105 transition-transform flex items-center gap-2"
                        >
                            <Check size={24} />
                            Finish Story (+50 XP)
                        </button>
                    </div>
                </div>

                {/* Floating Control Bar (Desktop) */}
                <div className="hidden lg:flex sticky bottom-6 left-0 right-0 justify-center z-50 pointer-events-none">
                    <div className="flex items-center gap-2 p-2 bg-bg-surface/80 backdrop-blur-xl border border-border-default rounded-full shadow-2xl pointer-events-auto transition-all hover:bg-bg-surface/90 hover:border-border-default hover:scale-105">
                        {/* Play/Pause */}
                        <button
                            onClick={handleTogglePlay}
                            className="p-3 rounded-full bg-primary hover:bg-primary-hover text-white shadow-lg transition-transform hover:scale-110 active:scale-95"
                            title={isPlaying ? "Pause" : "Listen"}
                        >
                            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                        </button>

                        {/* Divider */}
                        <div className="w-px h-6 bg-border-subtle mx-1"></div>

                        {/* Auto-TTS */}
                        <button
                            onClick={() => setAutoPlay(!autoPlay)}
                            className={clsx(
                                "p-2.5 rounded-full transition-all relative group",
                                autoPlay ? "text-accent-light bg-accent/20" : "text-text-muted hover:text-text-primary hover:bg-bg-elevated-hover"
                            )}
                            title="Auto-TTS Mode"
                        >
                            {autoPlay ? <Volume2 size={20} /> : <VolumeX size={20} />}
                            {/* Tooltip */}
                            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/90 text-xs rounded text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                {autoPlay ? "Auto-TTS: ON" : "Auto-TTS: OFF"}
                            </span>
                        </button>

                        {/* X-Ray */}
                        <button
                            onClick={() => setXRayMode(!xRayMode)}
                            className={clsx(
                                "p-2.5 rounded-full transition-all relative group",
                                xRayMode ? "text-indigo-300 bg-indigo-500/20" : "text-text-muted hover:text-text-primary hover:bg-bg-elevated-hover"
                            )}
                            title="X-Ray Grammer"
                        >
                            {xRayMode ? <Eye size={20} /> : <EyeOff size={20} />}
                            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/90 text-xs rounded text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                X-Ray Mode
                            </span>
                        </button>

                        {/* Missing Ink */}
                        <button
                            onClick={() => setIsMissingInkMode(!isMissingInkMode)}
                            className={clsx(
                                "p-2.5 rounded-full transition-all relative group",
                                isMissingInkMode ? "text-warning-light bg-warning/20" : "text-text-muted hover:text-text-primary hover:bg-bg-elevated-hover"
                            )}
                            title="Missing Ink"
                        >
                            <div className={clsx("w-5 h-5 border-2 rounded-full flex items-center justify-center transition-colors", isMissingInkMode ? "border-warning" : "border-current")}>
                                <div className={clsx("w-2.5 h-2.5 rounded-full transition-all", isMissingInkMode ? "bg-warning" : "bg-transparent")} />
                            </div>
                            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/90 text-xs rounded text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                Missing Ink
                            </span>
                        </button>

                        {/* Divider */}
                        <div className="w-px h-6 bg-border-subtle mx-1"></div>

                        {/* Focus Mode */}
                        <button
                            onClick={() => setFocusMode(!focusMode)}
                            className={clsx(
                                "p-2.5 rounded-full transition-all relative group",
                                focusMode ? "text-info-light bg-info/20" : "text-text-muted hover:text-text-primary hover:bg-bg-elevated-hover"
                            )}
                            title="Focus Mode"
                        >
                            {focusMode ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/90 text-xs rounded text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                {focusMode ? "Exit Focus" : "Focus Mode"}
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* 2. REFERENCE PANEL */}
            <div className={clsx(
                activeTab !== 'reference' ? "hidden lg:block h-full" : "block h-full flex-1",
                focusMode && "lg:hidden"
            )}>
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

            {/* 3. LAB PANEL */}
            <div className={clsx(
                activeTab !== 'lab' ? "hidden xl:block h-full" : "block h-full flex-1",
                focusMode && "xl:hidden"
            )}>
                <ReadingLab
                    selectedSentence={selectedSentence}
                    content={content}
                    targetLanguage={content.targetLanguage || 'German'}
                />
            </div>

            {/* MOBILE NAVIGATION Bar */}
            <ReadingMobileNav
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                hasSelection={!!selectedWord || !!selectedSentence}
            />

        </div>
    );
};

export default ReadingLounge;
