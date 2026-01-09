import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { BookOpen, MessageCircle, Newspaper, Eye, EyeOff, Play, Pause, Loader2, Check } from 'lucide-react';
import { TranslationClient } from '../../lib/translationClient';
import { GrammarClient } from '../../lib/grammarClient';
import type { ReadingContent, AnalyzedSentence } from '../../types/schema';
import Logo from '../Common/Logo';
import HelpButton from '../Common/HelpButton';

import { useReadStore } from '../../store/useReadStore';
import { useProgressStore } from '../../store/useProgressStore';
import { getLanguageCode, getBestVoice, getNLLBCode } from '../../lib/languages';
// import { useTTS } from '../../hooks/useTTS'; // Unused here, moved to Inspector
import { lookupWord } from '../../lib/dictionary';
import { InteractiveSegment } from './InteractiveSegment';
import { ReadingInspector } from './ReadingInspector';
import { ReadingLab } from './ReadingLab';

interface ReadingLoungeProps {
    content: ReadingContent;
}

const ReadingLounge: React.FC<ReadingLoungeProps> = ({ content }) => {
    const [selectedSentence, setSelectedSentence] = useState<AnalyzedSentence | null>(null);
    const [xRayMode, setXRayMode] = useState(false);
    const [isMissingInkMode, setIsMissingInkMode] = useState(false); // New Game Mode
    const [selectionMode, setSelectionMode] = useState<'sentence' | 'word'>('sentence');
    const [selectedWord, setSelectedWord] = useState<{ word: string; translation: string; grammarTip?: string } | null>(null);

    // Karaoke Store
    const { isPlaying, activeSegmentId, play, pause, setSegment } = useReadStore();
    const synthRef = useRef<SpeechSynthesis | null>(null);
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    const isChat = content.mode === 'Conversation';

    const [modelLoading, setModelLoading] = useState(false);
    const [modelProgress, setModelProgress] = useState<{ status: string; file: string; progress: number } | null>(null);
    const translationClientRef = useRef<TranslationClient | null>(null);
    const grammarClientRef = useRef<GrammarClient | null>(null);
    // const { speak } = useTTS(); 

    // Initialize Speech Synthesis & Translation Client
    useEffect(() => {
        synthRef.current = window.speechSynthesis;

        // Init Translation Client
        translationClientRef.current = new TranslationClient((data) => {
            setModelLoading(true);
            setModelProgress(data);
            if (data.status === 'ready') {
                setModelLoading(false);
                setModelProgress(null);
            }
        });

        // Init Grammar Client (for context explanation)
        grammarClientRef.current = new GrammarClient((data) => {
            if (data.status === 'loading') {
                setModelLoading(true);
            } else if (data.status === 'complete' || data.status === 'ready') {
                setModelLoading(false);
            }
        });

        return () => {
            if (synthRef.current) {
                synthRef.current.cancel();
            }
            translationClientRef.current?.terminate();
        };
    }, []);

    // Handle Playback Logic
    useEffect(() => {
        if (isPlaying && !activeSegmentId) {
            // Start from beginning if nothing selected
            if (content.content.length > 0) {
                setSegment(content.content[0].id);
            }
        } else if (!isPlaying) {
            synthRef.current?.cancel();
        }
    }, [isPlaying, activeSegmentId, content.content, setSegment]);

    // Speak Active Segment
    useEffect(() => {
        if (isPlaying && activeSegmentId && synthRef.current) {
            const segment = content.content.find(s => s.id === activeSegmentId);
            if (segment) {
                // Cancel previous
                synthRef.current.cancel();

                const utterance = new SpeechSynthesisUtterance(segment.sentence);
                utteranceRef.current = utterance;

                // Set Language based on content
                const langCode = getLanguageCode(content.targetLanguage || 'German'); // Fallback for old sets
                utterance.lang = langCode;

                const voice = getBestVoice(langCode);
                if (voice) utterance.voice = voice;

                utterance.rate = 0.9; // Slightly slower for learning

                utterance.onend = () => {
                    // Move to next segment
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

    // Auto-scroll to active segment
    const activeRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (activeRef.current) {
            activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [activeSegmentId]);


    const handleTogglePlay = () => {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    };

    const handleWordClick = async (word: string, e: React.MouseEvent) => {
        e.stopPropagation();

        // Priority 1: Check Local Dictionary (Instant, Reliable)
        const dictEntry = lookupWord(word);
        if (dictEntry) {
            setSelectedWord({
                word: dictEntry.word,
                translation: dictEntry.definition,
                grammarTip: dictEntry.pos || "Dictionary"
            });
            return;
        }

        // Priority 2: Fallback to AI (Slow, Flexible)
        setSelectedWord({
            word: word,
            translation: "Translating...",
            grammarTip: "Neural AI"
        });

        try {
            // Revert to TranslationClient (NLLB) for better accuracy
            if (translationClientRef.current) {
                const nllbCode = getNLLBCode(content.targetLanguage);
                const translation = await translationClientRef.current.translate(word, nllbCode, 'eng_Latn');
                setModelLoading(false);
                setModelProgress(null);

                setSelectedWord({
                    word: word,
                    translation: translation,
                    grammarTip: "Direct Translation"
                });
            } else {
                // Fallback
                setSelectedWord({
                    word: word,
                    translation: "Model not ready",
                    grammarTip: "Offline"
                });
            }
        } catch (err) {
            console.error(err);
            setSelectedWord({
                word: word,
                translation: "Error translating",
                grammarTip: "Offline Mode"
            });
        }
    };

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-6">
            {/* Main Reader Area */}
            <div className="flex-1 glass-panel rounded-2xl p-6 overflow-y-auto relative">
                <div className="flex items-center justify-between mb-6 sticky top-0 bg-[#02040a]/80 backdrop-blur-md py-2 z-10 border-b border-white/5">
                    <Logo size="small" />
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                            {content.mode === 'Conversation' && <MessageCircle size={24} />}
                            {content.mode === 'Story' && <BookOpen size={24} />}
                            {content.mode === 'News' && <Newspaper size={24} />}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">{content.title}</h2>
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

                    <div className="flex items-center gap-3">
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
                                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ml-2",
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

                <div className={clsx("max-w-3xl mx-auto", isChat ? "space-y-6 px-2" : "px-8 py-4 leading-loose")}>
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

            {/* Reference Panel (Middle) - Shows Translation etc. */}
            <ReadingInspector
                selectedWord={selectedWord}
                selectedSentence={selectedSentence}
                onCloseWord={() => setSelectedWord(null)}
                onCloseSentence={() => setSelectedSentence(null)}
                targetLanguage={content.targetLanguage || 'German'}
                modelLoading={modelLoading}
                modelProgress={modelProgress}
            />

            {/* Lab Panel (Right) - Shows Deconstruction & Syntax */}
            <ReadingLab
                selectedSentence={selectedSentence}
                targetLanguage={content.targetLanguage || 'German'}
            />
        </div>
    );
};

export default ReadingLounge;
