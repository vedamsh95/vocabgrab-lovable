
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import { getActiveSet, getAllSets } from '../../lib/storage';
import { supabase } from '../../lib/supabaseClient';
import { Book, Brain, Globe, CheckCircle, MessageCircle, Zap, LayoutGrid, MessageSquare, Shield, Flag, Swords, Share2, Eye, Activity, Target } from 'lucide-react';
import { SocialDynamics } from './SocialDynamics';
import { TacticalArsenal } from './TacticalArsenal';
import { Phase4Curveball } from './Phase4Curveball';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import type { BlueprintLesson } from '../../types/schema';

import EmptyState from '../Common/EmptyState';
import TTSButton from '../Common/TTSButton';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import TacticalGauntlet from '../TacticalGauntlet/TacticalGauntlet';
import { PageLayout } from '../Layout/PageLayout';
import { InfographicModal, type ShareableContent } from '../Infographics/InfographicModal';
import { GrammarToolbox } from '../Gamification/GrammarToolbox';

interface LessonGroup {
    sourceTitle: string;
    blueprints: BlueprintLesson[];
}





const SectionHeader = ({ title, subtitle, icon, actions }: { title: string, subtitle: string, icon: React.ReactNode, actions?: React.ReactNode }) => (
    <div className="flex items-center justify-between mb-8 border-b border-border-subtle pb-6">
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-bg-elevated flex items-center justify-center text-primary border border-border-subtle">
                {icon}
            </div>
            <div>
                <h2 className="text-2xl font-bold text-text-primary tracking-tight">{title}</h2>
                <p className="text-text-muted text-sm font-mono uppercase tracking-wider">{subtitle}</p>
            </div>
        </div>
        {actions}
    </div>
);

const BlueprintView: React.FC = () => {
    // Note: This component acts as both the Index and the Player. 
    // In a bigger app, we'd split them (BlueprintIndex, BlueprintPlayer).

    // const navigate = useNavigate();
    const [groups, setGroups] = useState<LessonGroup[]>([]);
    const [activeLesson, setActiveLesson] = useState<BlueprintLesson | null>(null);
    const [activeLessonIndex, setActiveLessonIndex] = useState(0);
    const [activeSet, setActiveSet] = useState<any | null>(null);

    const loadData = async () => {
        const { data } = await supabase.auth.getUser();
        const uid = data.user?.id;
        if (!uid) {
            setGroups([]);
            return;
        }

        const currentSet = getActiveSet(uid);
        setActiveSet(currentSet);

        if (!currentSet) {
            setGroups([]);
            return;
        }

        const allSets = getAllSets(uid);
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

    // Determine if we show the main list or the detail view
    // We use AnimatePresence to slide between them

    return (
        <PageLayout variant="full" className="h-[100dvh] overflow-hidden bg-bg-base">
            {/* 1. LIST VIEW */}
            <AnimatePresence mode="popLayout">
                {!activeLesson && (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="h-full overflow-y-auto pb-24 lg:pb-0 pt-[max(20px,env(safe-area-inset-top))]"
                    >
                        {/* Desktop Header included in PageLayout usually, but here we can add custom if needed */}
                        {/* We'll use a standardized header for list view */}
                        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
                            <header className="mb-8 md:mb-12">
                                <h1 className="text-3xl md:text-5xl font-black text-text-primary mb-3">Immersion Blueprints</h1>
                                <p className="text-lg text-text-muted">Scenario-based learning plans.</p>
                            </header>

                            {groups.length === 0 ? (
                                <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6 bg-bg-surface/50 rounded-3xl border-2 border-dashed border-border-default">
                                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <LayoutGrid size={32} className="text-primary" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-text-primary mb-2">No Blueprints Found</h2>
                                    <p className="text-text-muted mb-6 max-w-md">Generate your first scenario to start rollplaying.</p>
                                    <Link to="/import?mode=ai" className="btn-primary">Generate Blueprint</Link>
                                </div>
                            ) : (
                                <div className="space-y-16">
                                    {groups.map((group, groupIdx) => (
                                        <section key={groupIdx} className="animate-in fade-in slide-in-from-bottom-8 duration-700" style={{ animationDelay: `${groupIdx * 100}ms` }}>
                                            <div className="flex items-end justify-between border-b border-border-default pb-4 mb-6">
                                                <div>
                                                    <div className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Campaign Season {groupIdx + 1}</div>
                                                    <h2 className="text-2xl font-bold text-text-primary">{group.sourceTitle}</h2>
                                                </div>
                                                <div className="hidden md:block px-3 py-1 bg-bg-elevated rounded-full text-xs font-bold text-text-muted border border-border-subtle">
                                                    {group.blueprints.length} Missions
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                                {group.blueprints.map((lesson, idx) => (
                                                    <button
                                                        key={idx}
                                                        onClick={() => {
                                                            setActiveLesson(lesson);
                                                            setActiveLessonIndex(idx);
                                                        }}
                                                        className="group relative h-auto md:h-72 aspect-[4/3] md:aspect-auto rounded-3xl overflow-hidden border border-border-subtle hover:border-primary/50 transition-all hover:shadow-2xl hover:shadow-primary/20 text-left flex flex-col bg-bg-elevated"
                                                    >
                                                        {/* Card Background image placeholder or gradient */}
                                                        <div className="absolute inset-0 bg-gradient-to-br from-bg-elevated to-bg-surface opacity-100 group-hover:scale-105 transition-transform duration-700" />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />

                                                        <div className="relative z-10 p-6 h-full flex flex-col justify-end">
                                                            <div className="mb-auto flex justify-between w-full">
                                                                <span className="w-10 h-10 rounded-full bg-bg-surface/20 backdrop-blur-md flex items-center justify-center text-sm font-bold text-white border border-white/10 group-hover:bg-primary group-hover:text-black group-hover:border-primary transition-colors">
                                                                    {idx + 1}
                                                                </span>
                                                                <span className="px-2 py-1 rounded-md bg-black/40 text-[10px] font-bold uppercase tracking-wider text-white/80 border border-white/10 backdrop-blur-md">
                                                                    {lesson.duration || '15m'}
                                                                </span>
                                                            </div>

                                                            <div>
                                                                <h3 className="text-2xl font-bold text-white mb-2 leading-tight drop-shadow-md">
                                                                    {lesson.title}
                                                                </h3>
                                                                <div className="flex flex-wrap gap-2 opacity-80">
                                                                    {(lesson.objectives || []).slice(0, 2).map((obj, i) => (
                                                                        <span key={i} className="text-xs text-white/90 truncate max-w-[200px] block">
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
                            )}
                        </div>
                    </motion.div>
                )}

                {/* 2. DETAIL VIEW (Refactored to match CheatCodeView) */}
                {activeLesson && (
                    <motion.div
                        key="detail"
                        initial={{ opacity: 0, y: '100%' }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: '100%' }}
                        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                        className="fixed inset-0 z-50 bg-bg-surface flex flex-col overflow-hidden"
                    >
                        <LessonDetail
                            lesson={activeLesson}
                            index={activeLessonIndex}
                            targetLanguage={activeSet?.targetLanguage}
                            onClose={() => setActiveLesson(null)}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </PageLayout>
    );
};

const LessonDetail: React.FC<{ lesson: BlueprintLesson, index: number, targetLanguage?: string, onClose: () => void }> = ({ lesson, index, targetLanguage, onClose }) => {
    const [activeTab, setActiveTab] = useState<'immersion' | 'deconstruction' | 'stress_mode' | 'mission_brief'>('immersion');
    const [showShareModal, setShowShareModal] = useState(false);
    const [activePathIndex, setActivePathIndex] = useState<number>(0);

    // Animation variants
    const fadeIn = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 } };

    const getShareableContent = (): ShareableContent => {
        const raw = lesson.deconstruction?.nativePhrases;
        const items = (Array.isArray(raw) ? raw : ((raw as any)?.items || [])).map((p: any) => ({
            sentence: p.phrase,
            translation: p.translation,
            breakdown: p.logic?.the_unspoken_rule || "Native Logic"
        }));

        return {
            type: 'blueprint',
            title: lesson.title,
            items: items.length > 0 ? items : [{ sentence: "No phrases extracted", translation: "Check lesson content", breakdown: "---" }]
        };
    };

    // Reset tab when lesson changes
    React.useEffect(() => {
        setActiveTab('immersion');
    }, [lesson]);

    return (
        <div className="flex flex-col h-full overflow-hidden font-sans text-text-secondary bg-bg-surface">
            {/* Header */}
            <div className="border-b border-border-default bg-bg-elevated backdrop-blur-md sticky top-0 z-10 w-full pt-[max(20px,env(safe-area-inset-top))]">
                <div className="max-w-4xl mx-auto w-full">
                    <div className="flex items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="inline-flex items-center gap-2 text-primary">
                                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                                        <h1 className="font-mono text-primary text-sm tracking-wider uppercase">
                                            BLUEPRINT // {lesson.title.substring(0, 25)}...
                                        </h1>
                                    </div>
                                </div>
                                <div className="flex gap-4 text-[10px] text-text-muted font-mono mt-1">
                                    <span>ID: {index + 1}</span>
                                    <span>LANG: {(targetLanguage || 'EN').toUpperCase()}</span>
                                    <span>OBJ: {(lesson.objectives?.length || 0)}</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={onClose} className="px-3 py-1.5 rounded-lg bg-bg-surface hover:bg-bg-elevated-hover border border-border-default text-xs font-bold transition-colors">
                            EXIT
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex items-center gap-6 px-6 overflow-x-auto no-scrollbar">
                        <TabButton
                            active={activeTab === 'immersion'}
                            onClick={() => setActiveTab('immersion')}
                            icon={<MessageCircle size={18} />}
                            label={lesson.specialist_paths ? "01. Read the Room" : "01. The Scenario"}
                            subtitle={lesson.specialist_paths ? "Social Dynamics" : "Context & Dialogue"}
                            color="blue"
                        />
                        <TabButton
                            active={activeTab === 'deconstruction'}
                            onClick={() => setActiveTab('deconstruction')}
                            icon={<Book size={18} />}
                            label={lesson.specialist_paths ? "02. The Arsenal" : "02. Smart Vocab"}
                            subtitle={lesson.specialist_paths ? "Tactics & Decryption" : "Vocab & Hacks"}
                            color="purple"
                        />
                        <TabButton
                            active={activeTab === 'stress_mode'}
                            onClick={() => setActiveTab('stress_mode')}
                            icon={<Swords size={18} />}
                            label={lesson.specialist_paths ? "03. The Simulator" : "03. Stress Mode"}
                            subtitle="The Gauntlet"
                            color="emerald"
                        />
                        {lesson.specialist_paths ? (
                            <TabButton
                                active={activeTab === 'mission_brief'}
                                onClick={() => setActiveTab('mission_brief')}
                                icon={<Zap size={18} />}
                                label="04. The Curveball"
                                subtitle="Unpredictability Drill"
                                color="orange"
                            />
                        ) : (
                            <TabButton
                                active={activeTab === 'mission_brief'}
                                onClick={() => setActiveTab('mission_brief')}
                                icon={<Flag size={18} />}
                                label="04. Mission Brief"
                                subtitle="Roleplay Logic"
                                color="orange"
                            />
                        )}
                    </div>
                </div>
            </div>
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* 4. Main Content Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
                    <div className="max-w-4xl mx-auto pb-32 md:pb-20">
                        <button
                            onClick={onClose}
                            className="mb-6 flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-elevated border border-border-default text-text-muted hover:text-text-primary hover:bg-bg-elevated-hover transition-colors text-sm font-bold"
                        >
                            ← Exit Blueprint
                        </button>

                        <AnimatePresence mode="wait">
                            {/* Content Views - Each phase wrapped in ErrorBoundary */}
                            {activeTab === 'immersion' && (
                                <motion.div key="immersion" {...fadeIn}>
                                    <SectionHeader
                                        title={lesson.specialist_paths ? "READ THE ROOM" : "THE SCENARIO"}
                                        subtitle={lesson.specialist_paths ? "Social Dynamics" : "Context & Dialogue"}
                                        icon={<MessageCircle />}
                                    />
                                    <ErrorBoundary label="Phase 1: Scenario" showRetry>
                                        {lesson.specialist_paths ? (
                                            <SocialDynamics
                                                lesson={lesson}
                                                activePathIndex={activePathIndex}
                                                setActivePathIndex={setActivePathIndex}
                                                onComplete={() => setActiveTab('deconstruction')}
                                            />
                                        ) : (
                                            <Phase1Immersion lesson={lesson} targetLanguage={targetLanguage} />
                                        )}
                                    </ErrorBoundary>
                                </motion.div>
                            )}
                            {activeTab === 'deconstruction' && (
                                <motion.div key="deconstruction" {...fadeIn}>
                                    <SectionHeader
                                        title={lesson.specialist_paths ? "THE ARSENAL" : "SMART VOCAB"}
                                        subtitle={lesson.specialist_paths ? "Tactics & Decryption" : "Vocab & Hacks"}
                                        icon={<Book />}
                                        actions={
                                            <button
                                                onClick={() => setShowShareModal(true)}
                                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary text-xs font-bold transition-all border border-border-subtle hover:border-primary/30"
                                            >
                                                <Share2 size={14} /> Share
                                            </button>
                                        }
                                    />
                                    <ErrorBoundary label="Phase 2: Smart Vocab / Arsenal" showRetry>
                                        {lesson.specialist_paths ? (
                                            <TacticalArsenal lesson={lesson} activePathIndex={activePathIndex} targetLanguage={targetLanguage} />
                                        ) : (
                                            <Phase2Deconstruction lesson={lesson} targetLanguage={targetLanguage} />
                                        )}
                                    </ErrorBoundary>
                                </motion.div>
                            )}
                            {activeTab === 'stress_mode' && (
                                <motion.div key="stress" {...fadeIn}>
                                    <SectionHeader
                                        title={lesson.specialist_paths ? "THE SIMULATOR" : "STRESS MODE"}
                                        subtitle={lesson.specialist_paths ? "Social Combat" : "The Gauntlet"}
                                        icon={<Swords />}
                                    />
                                    <ErrorBoundary label="Phase 3: The Simulator" showRetry>
                                        <Phase3StressMode lesson={lesson} activePathIndex={activePathIndex} targetLanguage={targetLanguage} />
                                    </ErrorBoundary>
                                </motion.div>
                            )}
                            {activeTab === 'mission_brief' && (
                                <motion.div key="brief" {...fadeIn}>
                                    <SectionHeader
                                        title={lesson.specialist_paths ? "THE CURVEBALL" : "MISSION BRIEF"}
                                        subtitle={lesson.specialist_paths ? "Unpredictability Drill" : "Roleplay Logic"}
                                        icon={lesson.specialist_paths ? <Zap /> : <Flag />}
                                    />
                                    <ErrorBoundary label="Phase 4: Curveball / Mission Brief" showRetry>
                                        {lesson.specialist_paths ? (
                                            <Phase4Curveball lesson={lesson} activePathIndex={activePathIndex} targetLanguage={targetLanguage} />
                                        ) : (
                                            <Phase4Mission lesson={lesson} />
                                        )}
                                    </ErrorBoundary>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {
                showShareModal && (
                    <InfographicModal
                        isOpen={showShareModal}
                        onClose={() => setShowShareModal(false)}
                        content={getShareableContent()}
                    />
                )
            }
        </div>
    );
};

// Removed TabButton component as it's replaced by MobileNavTab and NavButton
const TabButton: React.FC<{
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
    subtitle: string;
    color: 'blue' | 'purple' | 'emerald' | 'orange';
}> = ({ active, onClick, icon, label, subtitle, color: _color }) => {
    // Colors not currently used in this version
    // const colors = { ... };




    return (
        <button
            onClick={onClick}
            className={clsx(
                "flex items-center gap-2 md:gap-3 py-4 border-b-2 transition-all shrink-0 text-left group",
                active ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text-primary"
            )}
        >
            <div className={clsx("hidden md:block p-1.5 md:p-2 rounded-lg transition-colors", active ? "bg-primary/10" : "bg-bg-elevated group-hover:bg-bg-elevated-hover")}>
                {icon}
            </div>
            <div>
                <div className="font-bold text-xs md:text-sm whitespace-nowrap">{label.split(':')[0]}</div>
                <div className="text-[9px] md:text-[10px] opacity-60 uppercase tracking-wider font-bold hidden md:block">{subtitle}</div>
            </div>
        </button>
    );
}

// ------------------- PHASE COMPONENTS -------------------


const Phase1Immersion: React.FC<{ lesson: BlueprintLesson, targetLanguage?: string }> = ({ lesson, targetLanguage }) => (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-3 text-info mb-2">
            <span className="px-3 py-1 bg-info/10 border border-info/20 rounded-full text-xs font-bold uppercase tracking-wider">Phase 1</span>
            <span className="text-xl font-bold text-text-primary">The Scenario</span>
        </div>
        <p className="text-text-muted text-lg leading-relaxed max-w-3xl">
            Don't analyze yet. Just listen and read. Absorb the situation, the emotions, and the flow of the conversation.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
            {lesson.immersion?.settingDescription && (
                <div className="bg-gradient-to-br from-indigo-900/30 to-slate-900/30 p-6 rounded-2xl border border-indigo-500/30 relative overflow-hidden shadow-lg">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 mix-blend-overlay" />
                    <div className="absolute top-0 right-0 p-3 opacity-10 text-indigo-400"><Eye size={80} /></div>
                    <div className="relative z-10">
                        <h5 className="font-black text-indigo-400 uppercase text-xs tracking-widest mb-3 flex items-center gap-2">
                            <Activity size={14} className="animate-pulse" /> Sensory Immersion Active
                        </h5>
                        <p className="text-indigo-100/90 italic leading-relaxed text-lg font-serif">"{lesson.immersion.settingDescription}"</p>
                    </div>
                </div>
            )}

            {(lesson.immersion?.culturalContext || lesson.culturalInsight) && (
                <div className="bg-gradient-to-br from-amber-900/20 to-slate-900/20 p-6 rounded-2xl border border-border-default relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-10"><Globe size={80} /></div>
                    <h5 className="font-bold text-warning uppercase text-xs mb-3 flex items-center gap-2">
                        <Globe size={14} /> Cultural Context
                    </h5>
                    <p className="text-text-secondary leading-relaxed">
                        {lesson.immersion?.culturalContext || lesson.culturalInsight}
                    </p>
                </div>
            )}
        </div>

        <div className="space-y-4 pt-4">
            <h4 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                <MessageCircle className="text-info" /> The Dialogue
            </h4>
            <div className="bg-bg-elevated rounded-2xl p-1 border border-border-default">
                {(() => {
                    const raw = lesson.immersion?.dialogueScript || lesson.dialogue;
                    const list: any[] = Array.isArray(raw) ? raw : ((raw as any)?.dialogueScript || (raw as any)?.dialogue || []);

                    return list.length > 0 ? (
                        list.map((line: any, idx: number) => {
                            if (!line) return null;
                            return (
                                <div key={idx} className="p-3 md:p-6 hover:bg-white/5 rounded-xl transition-colors flex gap-3 md:gap-6 last:border-b-0 border-b border-border-subtle group">
                                    <div className="w-14 md:w-20 shrink-0 flex flex-col items-center pt-1">
                                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-info/20 flex items-center justify-center text-info font-bold text-xs md:text-sm mb-2 group-hover:scale-110 transition-transform shadow-lg shadow-info/10">
                                            {(line.speaker || '??').substring(0, 2).toUpperCase()}
                                        </div>
                                        <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{line.speaker}</span>
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex flex-col gap-2 items-start">
                                            <p className="text-base md:text-lg font-medium text-text-secondary leading-relaxed flex items-center gap-2">
                                                {line.nativeText}
                                                <TTSButton
                                                    text={line.nativeText}
                                                    language={targetLanguage}
                                                    variant={((line.speaker || '').length % 2 === 0) ? 'male' : 'female'} // Simple deterministic variant
                                                    size="sm"
                                                />
                                            </p>
                                            {line.toneNote && (
                                                <span className="px-2 py-0.5 bg-bg-elevated rounded text-[10px] font-bold text-text-muted uppercase border border-border-subtle inline-block">
                                                    {line.toneNote}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-text-muted italic font-serif text-lg">{line.translation}</p>
                                    </div>
                                    {line.decision && <DecisionCard decision={line.decision} />}
                                </div>
                            );
                        })
                    ) : (
                        <div className="p-8 text-center text-text-muted">No dialogue available.</div>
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

                <h4 className="text-xl font-bold text-text-primary mb-6 leading-relaxed">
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
                                        isOtherSelected ? "bg-bg-elevated border-border-subtle opacity-50 grayscale" :
                                            "bg-bg-elevated border-border-default hover:bg-primary-muted hover:border-primary/50 hover:shadow-lg"
                                )}
                            >
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs font-bold text-text-muted uppercase tracking-wider group-hover:text-indigo-300 transition-colors">
                                            {option.label}
                                        </span>
                                        {isSelected && <CheckCircle size={16} className="text-white" />}
                                    </div>
                                    <p className={clsx("font-medium text-lg leading-snug", isSelected ? "text-white" : "text-text-secondary")}>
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
            <div className="flex items-center gap-3 text-accent mb-2">
                <span className="px-3 py-1 bg-accent/10 border border-accent/20 rounded-full text-xs font-bold uppercase tracking-wider">Phase 2</span>
                <span className="text-xl font-bold text-text-primary">Logic Overlay</span>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 items-start">
                {/* Column 1: Native Phrases (X-Ray UI) */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-border-default pb-4">
                        <Zap className="text-accent" size={24} />
                        <h3 className="text-lg font-bold text-text-primary">Native X-Ray</h3>
                    </div>
                    <p className="text-text-muted text-sm">Long press or click to reveal the subtext.</p>

                    <div className="space-y-6">
                        {phraseList.map((item: any, i: number) => {
                            if (!item) return null;
                            return <XRayCard key={i} item={item} handwritingStyle={handwritingStyle} />;
                        })}
                    </div>
                </div>

                {/* Column 2: Native Hacks (Toolbox) */}
                <div className="space-y-6">
                    <GrammarToolbox hacks={hacksList} />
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
                    "w-full text-left bg-bg-elevated border rounded-xl p-6 transition-all duration-300 relative overflow-hidden",
                    revealed ? "border-accent/50 bg-accent/5 shadow-2xl shadow-accent/20" : "border-border-subtle hover:border-accent/30 hover:bg-white/10"
                )}
            >
                <div className="flex justify-between items-start mb-2">
                    <h4 className={clsx(
                        "text-2xl font-bold transition-all duration-300 relative z-10",
                        revealed ? "text-accent drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" : "text-text-primary"
                    )}>
                        {item.phrase}
                    </h4>
                    {/* Visual Indicator for Toggle */}
                    <div className={clsx(
                        "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border transition-colors",
                        revealed ? "bg-accent text-white border-accent" : "bg-white/10 text-text-muted border-border-subtle"
                    )}>
                        Native Logic
                    </div>
                </div>
                <p className="text-text-muted text-lg mb-4">{item.translation}</p>

                {/* The X-Ray Reveal */}
                {revealed && (
                    <div className="animate-in fade-in zoom-in-95 duration-300 space-y-6 pt-4 border-t border-accent/20 mt-4">

                        {/* 1. Phonetic Slur (Audio Cheat Code) */}
                        <div className="flex items-center gap-4 bg-bg-elevated p-3 rounded-lg border border-accent/10">
                            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent shrink-0">
                                <MessageSquare size={18} />
                            </div>
                            <div>
                                <div className="text-[10px] text-accent uppercase tracking-widest font-bold mb-1">Slur (How it Sounds)</div>
                                <div className="text-white font-mono text-lg tracking-wide">{item.logic?.connected_speech?.phonetic_slur || "---"}</div>
                                <div className="text-xs text-text-muted mt-1">{item.logic?.connected_speech?.rhythm_pattern}</div>
                            </div>
                        </div>

                        {/* 2. Pragmatic Meter */}
                        <div>
                            <div className="flex justify-between text-[10px] text-text-muted uppercase tracking-widest mb-2 font-bold">
                                <span>Pragmatic Intensity</span>
                                <span className={clsx(
                                    "px-2 py-0.5 rounded",
                                    (item.logic?.pragmatic_intensity?.scale_1_to_10 || 0) > 7 ? "bg-error/20 text-error" :
                                        (item.logic?.pragmatic_intensity?.scale_1_to_10 || 0) > 4 ? "bg-warning/20 text-warning" : "bg-primary/20 text-primary"
                                )}>
                                    Level {item.logic?.pragmatic_intensity?.scale_1_to_10 || 0}/10
                                </span>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden flex">
                                {[...Array(10)].map((_, i) => (
                                    <div
                                        key={i}
                                        className={clsx(
                                            "flex-1 border-r border-border-default last:border-0 transition-colors duration-500",
                                            i < (item.logic?.pragmatic_intensity?.scale_1_to_10 || 0)
                                                ? (i > 7 ? "bg-error" : i > 4 ? "bg-warning" : "bg-primary")
                                                : "bg-transparent"
                                        )}
                                    />
                                ))}
                            </div>
                            <p className="text-xs text-text-muted mt-2 italic">
                                {item.logic?.pragmatic_intensity?.social_consequence}
                            </p>
                        </div>

                        {/* 3. The Unspoken Rule (Director's Note) */}
                        <div className="relative p-6 bg-[#fff9e6] text-slate-800 rounded-xl shadow-lg rotate-1 transform hover:rotate-0 transition-transform duration-300">
                            <div className="text-xs font-bold text-amber-800/50 uppercase tracking-widest mb-1">Director's Secret Note</div>
                            <p className="text-xl leading-snug" style={handwritingStyle}>
                                "{item.logic?.the_unspoken_rule}"
                            </p>
                        </div>

                        {/* 4. Neuro-Linguistic Anchor */}
                        {item.logic?.neuro_linguistic_anchor && (
                            <div className="flex items-center gap-4 bg-accent/10 border border-accent/20 p-4 rounded-xl shadow-sm">
                                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent shrink-0">
                                    <Activity size={20} />
                                </div>
                                <div>
                                    <div className="text-[10px] text-accent font-bold uppercase tracking-widest mb-1">Physical Anchor</div>
                                    <p className="text-text-primary font-medium">{item.logic.neuro_linguistic_anchor}</p>
                                </div>
                            </div>
                        )}

                    </div>
                )}
            </button>
        </div>
    );
};


const Phase3StressMode: React.FC<{ lesson: BlueprintLesson, activePathIndex: number, targetLanguage?: string }> = ({ lesson, activePathIndex, targetLanguage }) => {
    // Data check: Priority goes to new specialist path
    const activePath = lesson.specialist_paths?.[activePathIndex];
    const gauntletData = activePath?.tactical_gauntlet || lesson.tacticalGauntlet;

    // We construct a mock scenario if roleplayScenario doesn't exist but we have a specialist_path
    const baseScenario = lesson.roleplayScenario;
    const scenario = baseScenario || (activePath ? {
        mission_id: "sim-" + Date.now(),
        scenario_name: lesson.title || "The Simulation",
        difficulty: "Dynamic",
        context: {
            location: lesson.title || "Unknown",
            the_conflict: activePath.archetype.failure_stakes,
            objective: "Navigate the conversation successfully"
        },
        ai_persona: {
            name: activePath.archetype.name,
            disposition: activePath.archetype.trait,
            trigger_phrases: []
        },
        success_criteria: []
    } : null);

    const hasScenario = !!scenario && !!gauntletData;

    return (
        <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">

            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3 text-emerald-500">
                    <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-bold uppercase tracking-wider">Phase 3</span>
                    <span className="text-xl font-bold text-text-primary">The Simulator</span>
                </div>
            </div>

            {hasScenario ? (
                <div className="space-y-6">
                    <p className="text-text-muted text-lg leading-relaxed max-w-3xl">
                        Enter the simulation. Your Social HP represents their patience.
                        Make the wrong moves, and they will walk away.
                    </p>

                    {/* The Gauntlet UI */}
                    <div className="relative z-10">
                        <ErrorBoundary label="Tactical Gauntlet" showRetry>
                            <TacticalGauntlet
                                scenario={scenario}
                                targetLanguage={targetLanguage || "Target Language"}
                                nativeLanguage="English"
                                gauntletData={gauntletData!}
                            />
                        </ErrorBoundary>
                    </div>
                </div>
            ) : (
                <div className="bg-bg-elevated border border-border-default rounded-2xl p-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6 text-text-muted">
                        <Shield size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">No Tactical Scenario Available</h3>
                    <p className="text-text-muted max-w-md mx-auto">
                        This blueprint is from the archives and hasn't been upgraded for the Tactical Gauntlet yet.
                    </p>
                </div>
            )}
        </div>
    );
};

const Phase4Mission: React.FC<{ lesson: BlueprintLesson }> = ({ lesson }) => {
    const navigate = useNavigate();
    const scenario = lesson.roleplayScenario;

    if (!scenario) {
        return (
            <div className="p-12 text-center text-text-muted border border-border-default rounded-2xl bg-bg-elevated">
                <Flag size={48} className="mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-bold text-text-primary mb-2">Detailed Mission Brief Missing</h3>
                <p>This mission handles strictly tactical engagement.</p>
            </div>
        );
    }

    return (
        <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-3 text-warning mb-2">
                <span className="px-3 py-1 bg-warning/10 border border-warning/20 rounded-full text-xs font-bold uppercase tracking-wider">Phase 4</span>
                <span className="text-xl font-bold text-text-primary">Mission Brief</span>
            </div>

            <div className="grid gap-6 md:gap-8 md:grid-cols-2">
                {/* Mission Card */}
                <div className="bg-gradient-to-br from-warning/20 to-bg-surface border border-warning/30 rounded-2xl p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10 text-orange-500"><Flag size={120} /></div>
                    <div className="relative z-10">
                        <div className="inline-block px-2 py-1 bg-warning/20 text-warning text-[10px] font-bold uppercase tracking-widest rounded mb-4">
                            {scenario.difficulty}
                        </div>
                        <h2 className="text-3xl font-black text-text-primary mb-4">{scenario.scenario_name}</h2>

                        <div className="space-y-4 mb-8">
                            <div>
                                <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Location</h4>
                                <p className="text-text-secondary">{scenario.context.location}</p>
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">The Conflict</h4>
                                <p className="text-text-secondary leading-relaxed">{scenario.context.the_conflict}</p>
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Objective</h4>
                                <p className="text-emerald-400 font-bold text-lg">{scenario.context.objective}</p>
                            </div>
                            {scenario.context.future_pacing_trigger && (
                                <div className="mt-6 bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl shadow-sm">
                                    <h4 className="text-[10px] font-bold text-orange-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Target size={14} /> Future Pacing</h4>
                                    <p className="text-text-primary italic font-serif leading-relaxed text-lg">"{scenario.context.future_pacing_trigger}"</p>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => navigate('/roleplay', { state: { roleplayMission: scenario } })}
                            className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl shadow-lg shadow-orange-900/40 transition-all hover:scale-[1.02] flex items-center justify-center gap-3"
                        >
                            <Swords size={20} /> START ROLEPLAY ARENA
                        </button>
                        <p className="text-center text-xs text-text-muted mt-3">
                            Enters full-screen voice practice mode
                        </p>
                    </div>
                </div>

                {/* Persona Card */}
                <div className="bg-bg-elevated border border-border-default rounded-2xl p-8">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-bg-surface border-2 border-border-default flex items-center justify-center text-xl md:text-2xl font-bold text-text-muted">
                            {scenario.ai_persona.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-text-primary">{scenario.ai_persona.name}</h3>
                            <p className="text-text-muted italic">"{scenario.ai_persona.disposition}"</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2 flex items-center gap-2">
                                <Zap size={12} className="text-warning" /> Trigger Phrases
                            </h4>
                            <ul className="space-y-2">
                                {scenario.ai_persona.trigger_phrases.map((phrase, i) => (
                                    <li key={i} className="text-sm text-text-secondary bg-bg-elevated px-3 py-2 rounded-lg border border-border-subtle">
                                        "{phrase}"
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2 flex items-center gap-2">
                                <CheckCircle size={12} className="text-primary" /> Victory Conditions
                            </h4>
                            <ul className="space-y-3">
                                {scenario.success_criteria.map((criteria, i) => (
                                    <li key={i} className="text-sm text-text-secondary flex items-start gap-2">
                                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                        <div>
                                            <span className="font-bold text-primary block text-xs uppercase">{criteria.metric}</span>
                                            {criteria.requirement}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlueprintView;
