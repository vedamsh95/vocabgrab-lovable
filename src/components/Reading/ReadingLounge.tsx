import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { BookOpen, MessageCircle, Newspaper, Eye, EyeOff, Play, Pause, Loader2, Check, Maximize2, Minimize2, Clock } from 'lucide-react';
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
    const [selectionMode, setSelectionMode] = useState<'sentence' | 'word'>('sentence');
    const [selectedWord, setSelectedWord] = useState<{ word: string; translation: string; grammarTip?: string } | null>(null);

    // --- State: Gamification ---
    const { streak, dailyGoal, addReadingTime, checkStreak } = useProgressStore();
    const [elapsedTime, setElapsedTime] = useState(0);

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
                <div className="flex items-center justify-between mb-6 sticky top-0 bg-[#02040a]/80 backdrop-blur-md py-2 z-10 border-b border-white/5">
                    <Logo size="small" />
                    <div className="flex items-center gap-3">
                        {/* Streak & Daily Goal Display */}
                        <div className="flex items-center gap-4 mr-4">
                            <div className="flex items-center gap-1 text-orange-400" title="Daily Streak">
                                <div className="relative">
                                    <Clock size={20} className={clsx(streak.count > 0 ? "fill-orange-500/20" : "")} />
                                </div>
                                <span className="font-bold font-mono">{streak.count}</span>
                            </div>

                            {/* Daily Goal Ring */}
                            <div className="flex items-center gap-2 group cursor-help" title={`Daily Goal: ${dailyGoal.currentMinutes}/${dailyGoal.targetMinutes} min`}>
                                <div className="relative w-6 h-6">
                                    <svg className="w-full h-full -rotate-90">
                                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="transparent" className="text-white/10" />
                                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="transparent"
                                            className="text-emerald-400 transition-all duration-1000"
                                            strokeDasharray="63"
                                            strokeDashoffset={63 - (63 * progressPercent) / 100}
                                        />
                                    </svg>
                                </div>
                                <span className="text-xs font-bold text-slate-400 group-hover:text-emerald-300 transition-colors">
                                    {dailyGoal.currentMinutes}/{dailyGoal.targetMinutes}m
                                </span>
                            </div>
                        </div>

                        <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hidden sm:block">
                            {content.mode === 'Conversation' && <MessageCircle size={24} />}
                            {content.mode === 'Story' && <BookOpen size={24} />}
                            {content.mode === 'News' && <Newspaper size={24} />}
                        </div>
                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold text-white truncate max-w-[200px] sm:max-w-md">{content.title}</h2>
                            <div className="flex gap-2 mt-1">
                                <button
                                    onClick={() => { setSelectionMode('sentence'); setSelectedWord(null); }}
                                    className={clsx("text-xs px-2 py-0.5 rounded transition-colors", selectionMode === 'sentence' ? "bg-white/20 text-white" : "text-slate-500 hover:text-slate-300")}
                                >
                                    Sentence Mode
                                </button>
                                <button
                                    onClick={() => { setSelectionMode('word'); setSelectedSentence(null); }}
                                    className={clsx("text-xs px-2 py-0.5 rounded transition-colors", selectionMode === 'word' ? "bg-white/20 text-white" : "text-slate-500 hover:text-slate-300")}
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
                                className="p-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg"
                            >
                                {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                            </button>
                        </div>

                        {/* Desktop: Full Controls */}
                        <div className="hidden lg:flex items-center gap-3">
                            <HelpButton feature="reading" />
                            {modelLoading && (
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 text-xs font-medium border border-blue-500/20">
                                    <Loader2 size={14} className="animate-spin" />
                                    {modelProgress ? `Loading AI: ${Math.round(modelProgress.progress || 0)}%` : "Loading AI..."}
                                </div>
                            )}
                            <button
                                onClick={handleTogglePlay}
                                className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold transition-all shadow-lg shadow-emerald-500/20"
                            >
                                {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                                {isPlaying ? "Pause" : "Listen"}
                            </button>

                            <button
                                onClick={() => setFocusMode(!focusMode)}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
                                    focusMode
                                        ? "bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                                        : "bg-white/5 text-slate-400 border-white/10 hover:bg-white/10"
                                )}
                                title="Focus Mode"
                            >
                                {focusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                                {focusMode ? "Exit Focus" : "Focus"}
                            </button>

                            <button
                                onClick={() => setXRayMode(!xRayMode)}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
                                    xRayMode
                                        ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                                        : "bg-white/5 text-slate-400 border-white/10 hover:bg-white/10"
                                )}
                            >
                                {xRayMode ? <Eye size={16} /> : <EyeOff size={16} />}
                                X-Ray Mode
                            </button>

                            <button
                                onClick={() => setIsMissingInkMode(!isMissingInkMode)}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
                                    isMissingInkMode
                                        ? "bg-purple-500/20 text-purple-300 border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                                        : "bg-white/5 text-slate-400 border-white/10 hover:bg-white/10"
                                )}
                                title="Missing Ink: Predict hidden words"
                            >
                                <div className={clsx("w-3 h-3 rounded-full", isMissingInkMode ? "bg-purple-400 animate-pulse" : "bg-slate-500")} />
                                Missing Ink
                            </button>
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
                            className="mb-6 flex flex-wrap gap-3 p-3 rounded-xl bg-white/5 border border-white/10 text-xs"
                        >
                            <span className="flex items-center gap-1.5 text-blue-300"><span className="w-2 h-2 rounded-full bg-blue-400"></span>Subject</span>
                            <span className="flex items-center gap-1.5 text-red-300"><span className="w-2 h-2 rounded-full bg-red-400"></span>Verb</span>
                            <span className="flex items-center gap-1.5 text-emerald-300"><span className="w-2 h-2 rounded-full bg-emerald-400"></span>Object/Place</span>
                            <span className="flex items-center gap-1.5 text-amber-300"><span className="w-2 h-2 rounded-full bg-amber-400"></span>Adj/Adv</span>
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
                                    if (!isPlaying) play();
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
                            className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl font-bold text-white shadow-lg hover:scale-105 transition-transform flex items-center gap-2"
                        >
                            <Check size={24} />
                            Finish Story (+50 XP)
                        </button>
                    </div>
                </div>
            </div>

            {/* 2. REFERENCE PANEL (Middle Loop) */}
            <div className={clsx(
                activeTab !== 'reference' ? "hidden lg:block h-full" : "block h-full flex-1",
                focusMode && "lg:hidden" // Hide in Focus Mode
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

            {/* 3. LAB PANEL (Right Loop) */}
            <div className={clsx(
                activeTab !== 'lab' ? "hidden xl:block h-full" : "block h-full flex-1",
                focusMode && "xl:hidden" // Hide in Focus Mode
            )}>
                <ReadingLab
                    selectedSentence={selectedSentence}
                    content={content}
                    targetLanguage={content.targetLanguage || 'German'}
                />
            </div>

            {/* MOBILE NAVIGATION Bar (Always visible on mobile) */}
            <ReadingMobileNav
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                hasSelection={!!selectedWord || !!selectedSentence}
            />

        </div>
    );
};

export default ReadingLounge;
