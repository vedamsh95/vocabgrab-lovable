
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { getActiveSet, getAllSets } from '../../lib/storage';
import { Book, Brain, Globe, CheckCircle, HelpCircle, AlertTriangle, MessageCircle, MapPin, Zap, Layers, Star, ArrowLeft, LayoutGrid, Play, MessageSquare, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import type { BlueprintLesson, LessonQuiz } from '../../types/schema';
import Logo from '../Common/Logo';
import EmptyState from '../Common/EmptyState';
import TTSButton from '../Common/TTSButton';


interface LessonGroup {
    sourceTitle: string;
    blueprints: BlueprintLesson[];
}

const SmartList = ({ text, color = "emerald", className = "" }: { text: string, color?: string, className?: string }) => {
    if (!text) return null;

    // 1. Try splitting by explicit newlines or HTML breaks
    let items = text.split(/\\n|\n|<br\s*\/?>/g).filter(line => line.trim().length > 0);

    // 2. HEURISTIC FALLBACK: If we only have 1 item (a giant paragraph) and it's long, 
    // try to split by sentences (. ! ?) to create an intelligent list.
    if (items.length === 1 && items[0].length > 150) {
        items = items[0]
            // Split by punctuation followed by space, keeping the punctuation
            .replace(/([.!?])\s+(?=[A-Z])/g, "$1|")
            .split("|")
            .filter(line => line.trim().length > 0);
    }

    if (items.length <= 1) return <p className={className}>{text}</p>;

    // Map simple color names to tailwind classes
    const bulletColor = color === 'red' ? 'bg-red-400' :
        color === 'blue' ? 'bg-blue-400' :
            color === 'pink' ? 'bg-pink-400' :
                color === 'purple' ? 'bg-purple-400' :
                    color === 'emerald' ? 'bg-emerald-400' : 'bg-slate-400';

    return (
        <ul className={`space-y-2 ${className}`}>
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                    <span className={`mt-2 w-1.5 h-1.5 rounded-full ${bulletColor} shrink-0 opacity-80`} />
                    <span className="leading-relaxed">{item}</span>
                </li>
            ))}
        </ul>
    );
};

const BlueprintView: React.FC = () => {
    // Note: This component acts as both the Index and the Player. 
    // In a bigger app, we'd split them (BlueprintIndex, BlueprintPlayer).

    const navigate = useNavigate();
    const [groups, setGroups] = useState<LessonGroup[]>([]);
    const [activeLesson, setActiveLesson] = useState<BlueprintLesson | null>(null);
    const [activeLessonIndex, setActiveLessonIndex] = useState(0);
    const [activeSet, setActiveSet] = useState<any | null>(null);

    const loadData = () => {
        const currentSet = getActiveSet();
        setActiveSet(currentSet);

        if (!currentSet) {
            setGroups([]);
            return;
        }

        const allSets = getAllSets();
        const loadedGroups: LessonGroup[] = [];

        if (currentSet.childSetIds && currentSet.childSetIds.length > 0) {
            currentSet.childSetIds.forEach((childId: string) => {
                const child = allSets.find(s => s.id === childId);
                const childSet = child as any;
                if (childSet && childSet.blueprints && childSet.blueprints.length > 0) {
                    loadedGroups.push({
                        sourceTitle: childSet.title,
                        blueprints: childSet.blueprints
                    });
                }
            });
        } else {
            if (currentSet.blueprints && currentSet.blueprints.length > 0) {
                loadedGroups.push({
                    sourceTitle: currentSet.title,
                    blueprints: currentSet.blueprints
                });
            }
        }
        setGroups(loadedGroups);
    };

    React.useEffect(() => {
        loadData();
        const handleStorageUpdate = () => loadData();
        window.addEventListener('storage-update', handleStorageUpdate);
        return () => window.removeEventListener('storage-update', handleStorageUpdate);
    }, []);

    if (!activeSet) {
        return <EmptyState title="No Active Lesson" message="Select a course from the library to view blueprints." icon={Book} />;
    }

    if (activeLesson) {
        return (
            <div className="h-screen flex flex-col bg-[#0a0c14] relative">
                <div className="absolute top-6 left-6 z-[60]">
                    <button
                        onClick={() => setActiveLesson(null)}
                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-md border border-white/10 transition-all hover:pl-3"
                    >
                        <ArrowLeft size={16} /> <span className="text-sm font-bold">Campaign Map</span>
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                    <LessonDetail lesson={activeLesson} index={activeLessonIndex} targetLanguage={activeSet?.targetLanguage} />
                </div>
            </div>
        );
    }

    if (groups.length === 0) {
        // Educational Empty State
        return (
            <div className="min-h-screen bg-[#0a0c14] text-slate-200 p-6 md:p-12 flex flex-col items-center justify-center text-center">
                <div className="max-w-2xl animate-in fade-in zoom-in duration-700">
                    <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-emerald-500/20 shadow-2xl shadow-emerald-500/20">
                        <LayoutGrid size={48} className="text-emerald-400" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-6">
                        No Blueprints Yet?
                    </h1>
                    <p className="text-xl text-slate-400 mb-10 leading-relaxed">
                        A <span className="text-emerald-400 font-bold">Blueprint</span> is an immersive scenario (like ordering at a cafe or a business meeting).
                        It deconstructs the language, teaches you the "hacks", and lets you roleplay with AI.
                    </p>
                    <div className="flex justify-center gap-4">
                        <button onClick={() => navigate('/import?mode=ai')} className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 flex items-center gap-2">
                            <Sparkles size={20} /> Generate First Blueprint
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0c14] text-slate-200 p-6 md:p-12 overflow-y-auto pb-32">
            <header className="max-w-7xl mx-auto mb-16">
                <div className="flex items-center gap-4 mb-6">
                    <Logo size="small" />
                </div>
                <div>
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tight">
                        Immersion Blueprints
                    </h1>
                    <p className="text-lg text-slate-400 max-w-2xl">
                        Deep dive into real-world scenarios. Deconstruct the language, learn the rules, and activate your skills.
                    </p>
                </div>
            </header>

            <div className="max-w-7xl mx-auto space-y-20">
                {groups.map((group, groupIdx) => (
                    <section key={groupIdx} className="animate-in fade-in slide-in-from-bottom-8 duration-1000" style={{ animationDelay: `${groupIdx * 100}ms` }}>
                        <div className="flex items-end justify-between border-b border-white/10 pb-4 mb-8">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-1">{group.sourceTitle}</h2>
                                <p className="text-sm text-slate-500 font-mono">Campaign Season {groupIdx + 1}</p>
                            </div>
                            <div className="px-3 py-1 bg-white/5 rounded-full text-xs font-bold text-slate-400 border border-white/5">
                                {group.blueprints.length} Missions
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {group.blueprints.map((lesson, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        setActiveLesson(lesson);
                                        setActiveLessonIndex(idx);
                                    }}
                                    className="group relative h-64 rounded-3xl overflow-hidden border border-white/5 hover:border-emerald-500/50 transition-all hover:shadow-2xl hover:shadow-emerald-900/20 text-left flex flex-col"
                                >
                                    {/* Card Background & Gradient */}
                                    <div className="absolute inset-0 bg-[#151722] group-hover:bg-[#1a1d2b] transition-colors" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-80" />

                                    {/* Content */}
                                    <div className="relative z-10 p-6 h-full flex flex-col">
                                        <div className="flex justify-between items-start mb-auto">
                                            <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-sm font-bold text-white group-hover:bg-emerald-500 group-hover:text-black transition-colors">
                                                {idx + 1}
                                            </span>
                                            <span className="px-2 py-1 rounded bg-black/40 text-[10px] font-bold uppercase tracking-wider text-slate-400 border border-white/10 backdrop-blur-sm">
                                                {lesson.duration}
                                            </span>
                                        </div>

                                        <div>
                                            <h3 className="text-xl font-bold text-white mb-2 leading-tight group-hover:text-emerald-400 transition-colors">
                                                {lesson.title}
                                            </h3>
                                            <div className="flex flex-wrap gap-2">
                                                {(lesson.objectives || []).slice(0, 2).map((obj, i) => (
                                                    <span key={i} className="text-[10px] text-slate-400 truncate max-w-[150px] block">
                                                        • {obj}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
};

const LessonDetail: React.FC<{ lesson: BlueprintLesson, index: number, targetLanguage?: string }> = ({ lesson, index, targetLanguage }) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'immersion' | 'deconstruction' | 'activation'>('immersion');

    // Reset tab when lesson changes
    React.useEffect(() => {
        setActiveTab('immersion');
    }, [lesson]);

    return (
        <div className="max-w-5xl mx-auto p-8 md:p-12 pb-32 animate-in fade-in duration-500">
            {/* Lesson Header */}
            <header className="mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-slate-400 mb-4">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Chapter {index + 1}
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight tracking-tight">
                    {lesson.title}
                </h1>

                {/* Objectives */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-5 backdrop-blur-sm">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-slate-300 uppercase tracking-widest mb-3">
                        <CheckCircle size={14} className="text-emerald-500" /> Objectives
                    </h4>
                    <div className="grid md:grid-cols-2 gap-3">
                        {(lesson.objectives || []).map((obj: string, i: number) => (
                            <div key={i} className="flex items-start gap-2 text-slate-400 text-sm">
                                <span className="mt-1.5 w-1 h-1 rounded-full bg-emerald-500 shrink-0" />
                                {obj}
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            {/* Tabs Navigation */}
            <div className="sticky top-0 z-50 bg-[#0a0c14]/80 backdrop-blur-xl border-y border-white/10 mb-10 -mx-8 md:-mx-12 px-8 md:px-12 pt-4">
                <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
                    <TabButton
                        active={activeTab === 'immersion'}
                        onClick={() => setActiveTab('immersion')}
                        icon={<MessageCircle size={18} />}
                        label="Phase 1: Scenario"
                        subtitle="Context & Dialogue"
                        color="blue"
                    />
                    <TabButton
                        active={activeTab === 'deconstruction'}
                        onClick={() => setActiveTab('deconstruction')}
                        icon={<Book size={18} />}
                        label="Phase 2: Smart Vocab"
                        subtitle="Vocab & Hacks"
                        color="purple"
                    />
                    <TabButton
                        active={activeTab === 'activation'}
                        onClick={() => setActiveTab('activation')}
                        icon={<Brain size={18} />}
                        label="Phase 3: Grammar Lab"
                        subtitle="Rules & Quiz"
                        color="emerald"
                    />
                </div>
            </div>

            {/* Content Views */}
            <div className="min-h-[400px]">
                {activeTab === 'immersion' && <Phase1Immersion lesson={lesson} targetLanguage={targetLanguage} />}
                {activeTab === 'deconstruction' && <Phase2Deconstruction lesson={lesson} targetLanguage={targetLanguage} />}
                {activeTab === 'activation' && <Phase3Activation lesson={lesson} navigate={navigate} />}
            </div>
        </div>
    );
};

const TabButton: React.FC<{
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
    subtitle: string;
    color: 'blue' | 'purple' | 'emerald';
}> = ({ active, onClick, icon, label, subtitle, color }) => {

    // Color map for active states
    const colors = {
        blue: "text-blue-400 border-blue-500/50 bg-blue-500/10",
        purple: "text-purple-400 border-purple-500/50 bg-purple-500/10",
        emerald: "text-emerald-400 border-emerald-500/50 bg-emerald-500/10"
    };

    const activeClass = active ? colors[color] : "text-slate-400 border-transparent hover:text-white hover:bg-white/5";

    return (
        <button
            onClick={onClick}
            className={clsx(
                "flex items-center gap-3 py-2 px-4 rounded-lg border transition-all shrink-0 text-left group",
                activeClass
            )}
        >
            <div className={clsx("p-2 rounded-md transition-colors", active ? "bg-black/20" : "bg-white/5 group-hover:bg-white/10")}>
                {icon}
            </div>
            <div>
                <div className="font-bold text-sm">{label}</div>
                <div className="text-[10px] opacity-60 uppercase tracking-wider font-bold">{subtitle}</div>
            </div>
        </button>
    );
}

// ------------------- PHASE COMPONENTS -------------------

const Phase1Immersion: React.FC<{ lesson: BlueprintLesson, targetLanguage?: string }> = ({ lesson, targetLanguage }) => (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-3 text-blue-400 mb-2">
            <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-xs font-bold uppercase tracking-wider">Phase 1</span>
            <span className="text-xl font-bold text-white">The Scenario</span>
        </div>
        <p className="text-slate-400 text-lg leading-relaxed max-w-3xl">
            Don't analyze yet. Just listen and read. Absorb the situation, the emotions, and the flow of the conversation.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
            {lesson.immersion?.settingDescription && (
                <div className="bg-gradient-to-br from-blue-900/20 to-slate-900/20 p-6 rounded-2xl border border-white/10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-10"><MapPin size={80} /></div>
                    <h5 className="font-bold text-blue-300 uppercase text-xs mb-3 flex items-center gap-2">
                        <MapPin size={14} /> Setting the Scene
                    </h5>
                    <p className="text-slate-200 italic leading-relaxed">{lesson.immersion.settingDescription}</p>
                </div>
            )}

            {(lesson.immersion?.culturalContext || lesson.culturalInsight) && (
                <div className="bg-gradient-to-br from-amber-900/20 to-slate-900/20 p-6 rounded-2xl border border-white/10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-10"><Globe size={80} /></div>
                    <h5 className="font-bold text-amber-400 uppercase text-xs mb-3 flex items-center gap-2">
                        <Globe size={14} /> Cultural Context
                    </h5>
                    <p className="text-slate-200 leading-relaxed">
                        {lesson.immersion?.culturalContext || lesson.culturalInsight}
                    </p>
                </div>
            )}
        </div>

        <div className="space-y-4 pt-4">
            <h4 className="text-2xl font-bold text-white flex items-center gap-3">
                <MessageCircle className="text-blue-400" /> The Dialogue
            </h4>
            <div className="bg-white/5 rounded-2xl p-1 border border-white/10">
                {(() => {
                    const raw = lesson.immersion?.dialogueScript || lesson.dialogue;
                    const list: any[] = Array.isArray(raw) ? raw : ((raw as any)?.dialogueScript || (raw as any)?.dialogue || []);

                    return list.length > 0 ? (
                        list.map((line: any, idx: number) => {
                            if (!line) return null;
                            return (
                                <div key={idx} className="p-4 md:p-6 hover:bg-white/5 rounded-xl transition-colors flex gap-6 last:border-b-0 border-b border-white/5 group">
                                    <div className="w-20 shrink-0 flex flex-col items-center pt-1">
                                        <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-sm mb-2 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/10">
                                            {(line.speaker || '??').substring(0, 2).toUpperCase()}
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{line.speaker}</span>
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex flex-col gap-2 items-start">
                                            <p className="text-lg font-medium text-slate-200 leading-relaxed flex items-center gap-2">
                                                {line.nativeText}
                                                <TTSButton
                                                    text={line.nativeText}
                                                    language={targetLanguage}
                                                    variant={((line.speaker || '').length % 2 === 0) ? 'male' : 'female'} // Simple deterministic variant
                                                    size="sm"
                                                />
                                            </p>
                                            {line.toneNote && (
                                                <span className="px-2 py-0.5 bg-white/5 rounded text-[10px] font-bold text-slate-400 uppercase border border-white/5 inline-block">
                                                    {line.toneNote}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-slate-500 italic font-serif text-lg">{line.translation}</p>
                                    </div>
                                    {line.decision && <DecisionCard decision={line.decision} />}
                                </div>
                            );
                        })
                    ) : (
                        <div className="p-8 text-center text-slate-500">No dialogue available.</div>
                    )
                })()}
            </div>
        </div>
    </div>
);

const DecisionCard: React.FC<{ decision: any }> = ({ decision }) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    return (
        <div className="my-8 bg-gradient-to-br from-indigo-900/20 to-violet-900/20 border border-indigo-500/30 rounded-2xl p-6 relative overflow-hidden animate-in zoom-in duration-500">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-indigo-400">
                <Brain size={64} />
            </div>

            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                    <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-widest rounded border border-indigo-500/20 animate-pulse">
                        Director's Cut
                    </span>
                </div>

                <h4 className="text-xl font-bold text-white mb-6 leading-relaxed">
                    {decision.prompt}
                </h4>

                <div className="grid md:grid-cols-2 gap-4">
                    {decision.options.map((option: any) => {
                        const isSelected = selectedId === option.id;
                        const isOtherSelected = selectedId !== null && !isSelected;

                        return (
                            <button
                                key={option.id}
                                disabled={selectedId !== null}
                                onClick={() => setSelectedId(option.id)}
                                className={clsx(
                                    "text-left p-4 rounded-xl border transition-all relative overflow-hidden group",
                                    isSelected ? "bg-indigo-600 border-indigo-400 shadow-xl shadow-indigo-900/40 transform scale-[1.02]" :
                                        isOtherSelected ? "bg-white/5 border-white/5 opacity-50 grayscale" :
                                            "bg-black/20 border-white/10 hover:bg-indigo-500/10 hover:border-indigo-500/50 hover:shadow-lg"
                                )}
                            >
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-indigo-300 transition-colors">
                                            {option.label}
                                        </span>
                                        {isSelected && <CheckCircle size={16} className="text-white" />}
                                    </div>
                                    <p className={clsx("font-medium text-lg leading-snug", isSelected ? "text-white" : "text-slate-200")}>
                                        "{option.text}"
                                    </p>

                                    {/* Feedback Reveal */}
                                    {isSelected && (
                                        <div className="mt-4 pt-4 border-t border-white/20 animate-in fade-in slide-in-from-top-2">
                                            <p className="text-indigo-100 text-sm font-medium italic">
                                                {option.feedback}
                                            </p>
                                            <div className="mt-2 text-[10px] text-white/50 uppercase">
                                                Scene Consequence Applied
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </button>
                        )
                    })}
                </div>
            </div>
        </div>
    );
};

const Phase2Deconstruction: React.FC<{ lesson: BlueprintLesson, targetLanguage?: string }> = ({ lesson }) => {
    // Unwrapping Helpers
    const getPhraseList = () => {
        const raw = lesson.deconstruction?.nativePhrases;
        return Array.isArray(raw) ? raw : ((raw as any)?.items || []);
    };

    const getHacksList = () => {
        const raw = lesson.deconstruction?.grammarHacks;
        return Array.isArray(raw) ? raw : ((raw as any)?.hacks || []);
    };

    const phraseList = getPhraseList();
    const hacksList = getHacksList();

    // Use a fixed "Handwritten" font style for the Director's Note
    const handwritingStyle = {
        fontFamily: '"Caveat", "Kalam", "Patrick Hand", cursive',
    };

    return (
        <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-3 text-purple-400 mb-2">
                <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full text-xs font-bold uppercase tracking-wider">Phase 2</span>
                <span className="text-xl font-bold text-white">Logic Overlay</span>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 items-start">
                {/* Column 1: Native Phrases (X-Ray UI) */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                        <Zap className="text-purple-400" size={24} />
                        <h3 className="text-lg font-bold text-white">Native X-Ray</h3>
                    </div>
                    <p className="text-slate-400 text-sm">Long press or click to reveal the subtext.</p>

                    <div className="space-y-6">
                        {phraseList.map((item: any, i: number) => {
                            if (!item) return null;
                            return <XRayCard key={i} item={item} handwritingStyle={handwritingStyle} />;
                        })}
                    </div>
                </div>

                {/* Column 2: Native Hacks (Preserved) */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                        <Brain className="text-pink-400" size={24} />
                        <h3 className="text-lg font-bold text-white">Native Hacks</h3>
                    </div>

                    {hacksList.length > 0 ? (
                        <div className="space-y-4">
                            {hacksList.map((hack: any, i: number) => {
                                if (!hack) return null;
                                return (
                                    <div key={i} className="bg-gradient-to-br from-pink-500/10 to-purple-500/5 border border-pink-500/20 rounded-xl p-6 relative overflow-hidden backdrop-blur-sm">
                                        <h5 className="font-bold text-white mb-2 text-lg">{hack.ruleName}</h5>
                                        <div className="text-slate-300 text-sm mb-6 bg-black/20 p-3 rounded-lg">
                                            <SmartList text={hack.explanation} color="pink" />
                                        </div>

                                        <div className="relative">
                                            <div className="absolute -left-3 top-0 bottom-0 w-1 bg-emerald-500 rounded-full" />
                                            <div className="pl-4">
                                                <span className="text-emerald-500 font-bold text-xs uppercase tracking-widest block mb-1">Native Shortcut</span>
                                                <SmartList text={hack.nativeShortcut} color="emerald" className="text-xl font-bold text-white" />
                                            </div>
                                        </div>
                                        <Zap className="absolute top-4 right-4 text-pink-500/20" size={48} />
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p-8 border border-dashed border-white/10 rounded-xl text-center text-slate-500">
                            <p>No specific grammar hacks for this lesson.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const XRayCard: React.FC<{ item: any, handwritingStyle: any }> = ({ item, handwritingStyle }) => {
    const [revealed, setRevealed] = useState(false);

    return (
        <div className="relative group">
            {/* The Surface Layer */}
            <button
                onClick={() => setRevealed(!revealed)}
                className={clsx(
                    "w-full text-left bg-white/5 border rounded-xl p-6 transition-all duration-300 relative overflow-hidden",
                    revealed ? "border-purple-500/50 bg-purple-500/5 shadow-2xl shadow-purple-900/20" : "border-white/5 hover:border-purple-500/30 hover:bg-white/10"
                )}
            >
                <div className="flex justify-between items-start mb-2">
                    <h4 className={clsx(
                        "text-2xl font-bold transition-all duration-300 relative z-10",
                        revealed ? "text-purple-300 drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" : "text-white"
                    )}>
                        {item.phrase}
                    </h4>
                    {/* Visual Indicator for Toggle */}
                    <div className={clsx(
                        "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border transition-colors",
                        revealed ? "bg-purple-500 text-white border-purple-400" : "bg-white/10 text-slate-400 border-white/10"
                    )}>
                        Native Logic
                    </div>
                </div>
                <p className="text-slate-400 text-lg mb-4">{item.translation}</p>

                {/* The X-Ray Reveal */}
                {revealed && (
                    <div className="animate-in fade-in zoom-in-95 duration-300 space-y-6 pt-4 border-t border-purple-500/20 mt-4">

                        {/* 1. Phonetic Slur (Audio Cheat Code) */}
                        <div className="flex items-center gap-4 bg-black/40 p-3 rounded-lg border border-purple-500/10">
                            <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                                <MessageSquare size={18} />
                            </div>
                            <div>
                                <div className="text-[10px] text-purple-400 uppercase tracking-widest font-bold mb-1">Slur (How it Sounds)</div>
                                <div className="text-white font-mono text-lg tracking-wide">{item.logic?.connected_speech?.phonetic_slur || "---"}</div>
                                <div className="text-xs text-slate-500 mt-1">{item.logic?.connected_speech?.rhythm_pattern}</div>
                            </div>
                        </div>

                        {/* 2. Pragmatic Meter */}
                        <div>
                            <div className="flex justify-between text-[10px] text-slate-400 uppercase tracking-widest mb-2 font-bold">
                                <span>Pragmatic Intensity</span>
                                <span className={clsx(
                                    "px-2 py-0.5 rounded",
                                    (item.logic?.pragmatic_intensity?.scale_1_to_10 || 0) > 7 ? "bg-red-500/20 text-red-400" :
                                        (item.logic?.pragmatic_intensity?.scale_1_to_10 || 0) > 4 ? "bg-yellow-500/20 text-yellow-400" : "bg-emerald-500/20 text-emerald-400"
                                )}>
                                    Level {item.logic?.pragmatic_intensity?.scale_1_to_10 || 0}/10
                                </span>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden flex">
                                {[...Array(10)].map((_, i) => (
                                    <div
                                        key={i}
                                        className={clsx(
                                            "flex-1 border-r border-[#0a0c14] last:border-0 transition-colors duration-500",
                                            i < (item.logic?.pragmatic_intensity?.scale_1_to_10 || 0)
                                                ? (i > 7 ? "bg-red-500" : i > 4 ? "bg-yellow-500" : "bg-emerald-500")
                                                : "bg-transparent"
                                        )}
                                    />
                                ))}
                            </div>
                            <p className="text-xs text-slate-500 mt-2 italic">
                                {item.logic?.pragmatic_intensity?.social_consequence}
                            </p>
                        </div>

                        {/* 3. The Unspoken Rule (Director's Note) */}
                        <div className="relative p-6 bg-[#fff9e6] text-slate-800 rounded-xl shadow-lg rotate-1 transform hover:rotate-0 transition-transform duration-300">
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-16 bg-red-500/20 blur-sm rounded-full opacity-0" /> {/* Tape effect placeholder if desired, removed for clean look */}
                            <div className="text-xs font-bold text-amber-800/50 uppercase tracking-widest mb-1">Director's Secret Note</div>
                            <p className="text-xl leading-snug" style={handwritingStyle}>
                                "{item.logic?.the_unspoken_rule}"
                            </p>
                        </div>

                    </div>
                )}
            </button>
        </div>
    );
};









const Phase3Activation: React.FC<{ lesson: BlueprintLesson, navigate: any }> = ({ lesson, navigate }) => (
    <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-3 text-emerald-400 mb-2">
            <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-bold uppercase tracking-wider">Phase 3</span>
            <span className="text-xl font-bold text-white">Grammar Lab</span>
        </div>

        {/* Grammar Lab - Moved here as requested */}
        <section className="space-y-6">
            <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                <Layers className="text-emerald-400" /> Grammar Lab
            </h3>
            <div className="grid md:grid-cols-1 gap-6">
                {(() => {
                    const raw = lesson.grammarPoints;
                    const list: any[] = Array.isArray(raw) ? raw : ((raw as any)?.points || []);

                    return list.map((gp: any, i: number) => (
                        <div key={i} className="bg-[#0f111a] border border-white/10 rounded-2xl p-6 md:p-8">
                            <div className="flex flex-col md:flex-row gap-8">
                                <div className="flex-1">
                                    <h4 className="text-xl font-bold text-white mb-4">{gp.concept}</h4>
                                    <p className="text-slate-300 leading-relaxed mb-6">{gp.explanation}</p>
                                    <div className="bg-black/30 rounded-lg p-4 font-mono text-emerald-300 text-sm border border-white/5 inline-block mb-4">
                                        {gp.structure}
                                    </div>
                                </div>
                                <div className="md:w-80 bg-white/5 rounded-xl p-5 border border-white/5">
                                    <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-widest mb-3">
                                        <AlertTriangle size={14} /> Common Mistake
                                    </div>
                                    <p className="text-slate-400 text-sm mb-6">{gp.commonMistakes}</p>

                                    <div className="space-y-2">
                                        {(Array.isArray(gp.examples) ? gp.examples : []).map((ex: string, j: number) => (
                                            <div key={j} className="flex gap-3 text-sm">
                                                <CheckCircle size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                                                <span className="text-slate-300">{ex}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ));
                })()}
            </div>
        </section>

        {/* AI Roleplay Mission */}
        {(lesson.roleplayScenario || lesson.practicalTask) && (
            <div className="bg-gradient-to-r from-emerald-900/20 to-teal-900/20 border border-emerald-500/20 p-8 rounded-3xl relative overflow-hidden text-center group">
                <MapPin size={120} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 text-emerald-500" />

                {lesson.roleplayScenario ? (
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6 text-emerald-400 group-hover:scale-110 transition-transform">
                            <MessageSquare size={32} />
                        </div>
                        <h3 className="text-emerald-400 font-bold uppercase tracking-widest mb-2 flex items-center justify-center gap-2">
                            <Star size={16} /> AI Roleplay Challenge
                        </h3>
                        <h4 className="text-2xl font-bold text-white mb-4">
                            {lesson.roleplayScenario.scenario_name || (lesson.roleplayScenario as any).name}
                        </h4>
                        <p className="text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
                            {(lesson.roleplayScenario as any).context?.the_conflict || (lesson.roleplayScenario as any).context?.the_situation || (lesson.roleplayScenario as any).context}
                        </p>
                        <button
                            onClick={() => navigate('/roleplay', { state: { roleplayMission: lesson.roleplayScenario } })}
                            className="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-3 rounded-xl font-bold font-mono uppercase tracking-wider flex items-center gap-2 transition-all hover:scale-105 shadow-lg shadow-emerald-500/20"
                        >
                            <Play size={18} fill="currentColor" /> Enter the Arena
                        </button>
                    </div>
                ) : (
                    // Legacy Fallback
                    <>
                        <h3 className="relative z-10 text-emerald-400 font-bold uppercase tracking-widest mb-2 flex items-center justify-center gap-2">
                            <Star size={16} /> Real World Mission
                        </h3>
                        <p className="relative z-10 text-2xl font-bold text-white max-w-2xl mx-auto">
                            {lesson.practicalTask}
                        </p>
                    </>
                )}
            </div>
        )}

        {/* Quiz */}
        <section className="space-y-6">
            <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                <HelpCircle className="text-emerald-400" /> Quick Check
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
                {(() => {
                    const rawQuiz = lesson.quiz;
                    // Handle potential wrapper objects (e.g. quiz.questions)
                    const quizList: LessonQuiz[] = Array.isArray(rawQuiz) ? rawQuiz : ((rawQuiz as any)?.questions || []);

                    return quizList.map((q: LessonQuiz, i: number) => (
                        <QuizCard key={i} question={q} />
                    ));
                })()}
            </div>
        </section>
    </div>
);

const QuizCard: React.FC<{ question: LessonQuiz }> = ({ question }) => {
    const [selected, setSelected] = useState<number | null>(null);
    const isCorrect = selected === question?.correctIndex;

    if (!question || !question.options || !Array.isArray(question.options)) {
        return null;
    }

    return (
        <div className="bg-white/5 p-6 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
            <p className="font-medium text-white mb-6 text-lg">{question.question}</p>
            <div className="space-y-3">
                {question.options.map((opt: string, i: number) => {
                    let stateClass = "bg-black/20 border-transparent text-slate-300 hover:bg-white/10";
                    if (selected !== null) {
                        if (i === question.correctIndex) stateClass = "bg-emerald-500/20 border-emerald-500/50 text-emerald-300";
                        else if (selected === i) stateClass = "bg-red-500/20 border-red-500/50 text-red-300";
                        else stateClass = "bg-black/20 text-slate-600 opacity-50";
                    }

                    return (
                        <button
                            key={i}
                            onClick={() => setSelected(i)}
                            disabled={selected !== null}
                            className={clsx(
                                "w-full text-left p-4 rounded-xl text-sm transition-all border font-medium flex justify-between items-center group",
                                stateClass
                            )}
                        >
                            {opt}
                            {selected !== null && i === question.correctIndex && <CheckCircle size={16} />}
                            {selected !== null && selected === i && i !== question.correctIndex && <AlertTriangle size={16} />}
                        </button>
                    );
                })}
            </div>
            {selected !== null && (
                <div className={clsx(
                    "mt-6 text-sm p-4 rounded-xl border animate-in fade-in slide-in-from-top-2",
                    isCorrect ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" : "bg-red-500/10 border-red-500/20 text-red-300"
                )}>
                    <strong className="block mb-1 opacity-80 uppercase text-xs tracking-wider">{isCorrect ? 'Correct Analysis' : 'Correction Needed'}</strong>
                    {question.explanation}
                </div>
            )}
        </div>
    );
};

export default BlueprintView;
