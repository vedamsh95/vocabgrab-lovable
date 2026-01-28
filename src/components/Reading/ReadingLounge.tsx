import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, Clock, Eye, EyeOff, BarChart3, CheckCircle, Share2 } from 'lucide-react';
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
    const [autoPlay, setAutoPlay] = useState(false); // New: Toggle for Auto-TTS
    const [selectionMode, setSelectionMode] = useState<'sentence' | 'word'>('sentence');
    const [selectedWord, setSelectedWord] = useState<{ word: string; translation: string; grammarTip?: string } | null>(null);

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
        <div className="relative h-[calc(100vh-80px)] lg:h-[calc(100vh-100px)] flex flex-col w-full">

            {/* MOBILE LAYOUT */}
            <div className="lg:hidden flex-1 flex flex-col relative overflow-hidden bg-bg-base">
                {/* 1. TOP TABS */}
                <div className="flex items-center justify-between px-3 py-2 bg-bg-surface/95 backdrop-blur z-30 border-b border-border-default">
                    <div className="flex flex-1 p-1 bg-bg-elevated rounded-lg shadow-inner text-center">
                        {['reader', 'reference', 'lab'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={clsx(
                                    "flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all",
                                    activeTab === tab ? "bg-bg-surface text-primary shadow-sm ring-1 ring-black/5" : "text-text-muted hover:text-text-primary"
                                )}
                            >
                                {tab === 'reader' && 'Reader'}
                                {tab === 'reference' && 'Inspector'}
                                {tab === 'lab' && 'Lab'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 2. SETTINGS PANEL (Below Tabs) */}
                <div className="px-4 py-3 bg-bg-surface/90 border-b border-border-subtle z-20 overflow-x-auto flex items-center justify-between shadow-sm">
                    {/* Listen */}
                    <button onClick={handleTogglePlay} className="flex flex-col items-center gap-1 group min-w-[50px]">
                        <div className={clsx("p-2 rounded-full transition-all", isPlaying ? "bg-primary text-white" : "bg-bg-elevated text-text-muted group-hover:bg-bg-elevated-hover")}>
                            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                        </div>
                        <span className="text-[10px] font-bold text-text-muted">Listen</span>
                    </button>

                    {/* Missing Ink */}
                    <button onClick={() => setIsMissingInkMode(!isMissingInkMode)} className="flex flex-col items-center gap-1 group min-w-[50px]">
                        <div className={clsx("p-2 rounded-full transition-all", isMissingInkMode ? "bg-warning/20 text-warning" : "bg-bg-elevated text-text-muted group-hover:bg-bg-elevated-hover")}>
                            <div className={clsx("w-4.5 h-4.5 border-2 rounded-full flex items-center justify-center transition-colors", isMissingInkMode ? "border-warning" : "border-current")}>
                                <div className={clsx("w-2 h-2 rounded-full", isMissingInkMode ? "bg-warning" : "bg-transparent")} />
                            </div>
                        </div>
                        <span className="text-[10px] font-bold text-text-muted">Ink</span>
                    </button>

                    {/* X-Ray */}
                    <button onClick={() => setXRayMode(!xRayMode)} className="flex flex-col items-center gap-1 group min-w-[50px]">
                        <div className={clsx("p-2 rounded-full transition-all", xRayMode ? "bg-info/20 text-info" : "bg-bg-elevated text-text-muted group-hover:bg-bg-elevated-hover")}>
                            {xRayMode ? <Eye size={18} /> : <EyeOff size={18} />}
                        </div>
                        <span className="text-[10px] font-bold text-text-muted">X-Ray</span>
                    </button>

                    {/* Focus */}
                    <button onClick={() => setFocusMode(!focusMode)} className="flex flex-col items-center gap-1 group min-w-[50px]">
                        <div className={clsx("p-2 rounded-full transition-all", focusMode ? "bg-accent/20 text-accent" : "bg-bg-elevated text-text-muted group-hover:bg-bg-elevated-hover")}>
                            {focusMode ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                        </div>
                        <span className="text-[10px] font-bold text-text-muted">Focus</span>
                    </button>

                    {/* Voice */}
                    <button onClick={() => setAutoPlay(!autoPlay)} className="flex flex-col items-center gap-1 group min-w-[50px]">
                        <div className={clsx("p-2 rounded-full transition-all", autoPlay ? "bg-emerald-500/20 text-emerald-500" : "bg-bg-elevated text-text-muted group-hover:bg-bg-elevated-hover")}>
                            {autoPlay ? <Volume2 size={18} /> : <VolumeX size={18} />}
                        </div>
                        <span className="text-[10px] font-bold text-text-muted">Voice</span>
                    </button>
                </div>

                {/* 3. SWIPEABLE CONTENT */}
                <motion.div
                    className="flex-1 relative overflow-hidden touch-pan-y"
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.1}
                    onDragEnd={(_, { offset }) => {
                        const swipeThreshold = 50;
                        if (Math.abs(offset.x) > swipeThreshold) {
                            if (offset.x > 0) {
                                // Right Swipe -> Go Left
                                if (activeTab === 'reference') setActiveTab('reader');
                                if (activeTab === 'lab') setActiveTab('reference');
                            } else {
                                // Left Swipe -> Go Right
                                if (activeTab === 'reader') setActiveTab('reference');
                                if (activeTab === 'reference') setActiveTab('lab');
                            }
                        }
                    }}
                >
                    {/* Reader Panel */}
                    <div className={clsx(
                        "absolute inset-0 transition-transform duration-300 overflow-y-auto p-4 pb-20",
                        activeTab === 'reader' ? "translate-x-0 z-20 opacity-100 bg-bg-surface" : activeTab === 'reference' ? "-translate-x-full z-10 opacity-0" : "-translate-x-[200%] z-0"
                    )}>
                        <div className={clsx("leading-loose pb-12", isChat ? "space-y-4" : "space-y-2")}>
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
                        </div>
                    </div>

                    {/* Reference Panel */}
                    <div className={clsx(
                        "absolute inset-0 transition-transform duration-300 overflow-y-auto p-0 pb-0 bg-bg-surface",
                        activeTab === 'reference' ? "translate-x-0 z-20 opacity-100" : activeTab === 'reader' ? "translate-x-full z-10 opacity-0" : "-translate-x-full z-0"
                    )}>
                        <div className="h-full flex flex-col">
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

                    {/* Lab Panel */}
                    <div className={clsx(
                        "absolute inset-0 transition-transform duration-300 overflow-y-auto p-0 pb-0 bg-bg-surface",
                        activeTab === 'lab' ? "translate-x-0 z-20 opacity-100" : "translate-x-full z-0 opacity-0"
                    )}>
                        <div className="h-full flex flex-col">
                            <ReadingLab
                                selectedSentence={selectedSentence}
                                content={content}
                                targetLanguage={content.targetLanguage || 'German'}
                            />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* DESKTOP LAYOUT - STANDARD 3-COLUMN GRID */}
            <div className="hidden lg:flex flex-row gap-6 h-full max-w-[1920px] mx-auto w-full px-6 lg:px-8 pb-8">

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
                                {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" ml-1 />}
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
        </div>
    );
};

export default ReadingLounge;
