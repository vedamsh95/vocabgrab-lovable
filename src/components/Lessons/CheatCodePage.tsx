import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CheatCodeView from './CheatCodeView';
import { getActiveSet, getAllSets } from '../../lib/storage';
import type { CheatCodeLesson } from '../../types/schema';
import { ArrowLeft, Play, Brain, Layers, Sparkles, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import Logo from '../Common/Logo';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { clsx } from 'clsx';

interface LessonGroup {
    sourceTitle: string;
    lessons: CheatCodeLesson[];
}

const CheatCodePage: React.FC = () => {
    const navigate = useNavigate();
    const [groups, setGroups] = useState<LessonGroup[]>([]);
    const [activeLesson, setActiveLesson] = useState<CheatCodeLesson | null>(null);

    // Initial Data Load
    useEffect(() => {
        const activeSet = getActiveSet();
        if (!activeSet) {
            navigate('/library');
            return;
        }

        const allSets = getAllSets();
        const loadedGroups: LessonGroup[] = [];

        if (activeSet.childSetIds && activeSet.childSetIds.length > 0) {
            // It's a nested set - group by children
            activeSet.childSetIds.forEach(childId => {
                const child = allSets.find(s => s.id === childId);
                if (child && child.grammarLessons && child.grammarLessons.length > 0) {
                    loadedGroups.push({
                        sourceTitle: child.title,
                        lessons: child.grammarLessons || [] // Schema update ensures this type usually
                    });
                }
            });
        } else {
            // Single set
            if (activeSet.grammarLessons && activeSet.grammarLessons.length > 0) {
                loadedGroups.push({
                    sourceTitle: activeSet.title,
                    lessons: activeSet.grammarLessons
                });
            }
        }

        setGroups(loadedGroups);
    }, [navigate]);

    if (activeLesson) {
        return (
            <ErrorBoundary label="Cheat Code Viewer" showRetry onRetry={() => setActiveLesson(null)}>
                <CheatCodeView lesson={activeLesson} onClose={() => setActiveLesson(null)} />
            </ErrorBoundary>
        );
    }

    if (groups.length === 0) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-[#0a0c14]">
                <div className="max-w-xl animate-in fade-in zoom-in duration-700">
                    <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-emerald-500/20 shadow-2xl shadow-emerald-500/20">
                        <Brain size={48} className="text-emerald-400" />
                    </div>
                    <h1 className="text-4xl font-black text-white mb-6 tracking-tight">
                        SYSTEM OFFLINE
                    </h1>
                    <p className="text-xl text-slate-400 mb-10 leading-relaxed font-mono">
                        No cheat codes detected in the active protocol.
                        Import a study set with grammar hacks to unlock this terminal.
                    </p>

                    <button
                        onClick={() => navigate('/import?mode=ai')}
                        className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 flex items-center gap-2 mx-auto"
                    >
                        <Sparkles size={20} /> Generate Cheat Code
                    </button>

                    <button onClick={() => navigate('/library')} className="mt-6 text-slate-500 hover:text-slate-300 text-sm block mx-auto">
                        Return to Library
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0c14] text-slate-200 p-6 md:p-12 overflow-y-auto">
            <header className="max-w-7xl mx-auto mb-12 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Logo size="small" />
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
                            <span className="text-emerald-400">⚡</span> Cheat Code Anthology
                        </h1>
                        <p className="text-slate-400">Master the hidden rules of the language.</p>
                    </div>
                </div>
                <button onClick={() => navigate('/library')} className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
                    <ArrowLeft size={20} />
                </button>
            </header>

            <div className="max-w-7xl mx-auto space-y-16 pb-20">
                {groups.map((group, groupIdx) => (
                    <section key={groupIdx} className="animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${groupIdx * 100} ms` }}>
                        <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                            <Layers className="text-emerald-500" size={20} />
                            <h2 className="text-xl font-bold text-white uppercase tracking-wider">{group.sourceTitle}</h2>
                            <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/5 text-slate-500">{group.lessons.length} Modules</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {group.lessons.map((lesson, idx) => {
                                // SRS Logic
                                const lastReviewed = lesson.progress?.last_reviewed ? new Date(lesson.progress.last_reviewed) : null;
                                const now = new Date();
                                const hoursSince = lastReviewed ? (now.getTime() - lastReviewed.getTime()) / (1000 * 60 * 60) : null;

                                // Status Determination
                                // NEW: Never reviewed
                                // RUSTY: Reviewed > 72 hours ago
                                // POLISHED: Reviewed < 72 hours ago

                                let status: 'new' | 'polished' | 'rusty' = 'new';
                                if (lastReviewed) {
                                    status = (hoursSince && hoursSince > 72) ? 'rusty' : 'polished';
                                }

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => setActiveLesson(lesson)}
                                        className={clsx(
                                            "text-left group relative border rounded-2xl p-6 transition-all hover:-translate-y-1 hover:shadow-2xl overflow-hidden flex flex-col h-full",
                                            status === 'polished' ? "bg-gradient-to-br from-emerald-900/10 to-transparent border-emerald-500/30 hover:border-emerald-500/50 hover:shadow-emerald-900/10" :
                                                status === 'rusty' ? "bg-gradient-to-br from-orange-900/10 to-transparent border-orange-500/30 hover:border-orange-500/50 hover:shadow-orange-900/10" :
                                                    "bg-gradient-to-br from-white/5 to-white/[0.02] border-white/5 hover:border-white/20"
                                        )}
                                    >
                                        {/* Rust Overlay Texture (Optional CSS trick or generic overlay) */}
                                        {status === 'rusty' && (
                                            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/rust.png')] mix-blend-overlay"></div>
                                        )}

                                        <div className="mb-4 flex justify-between items-start relative z-10">
                                            <div className={clsx(
                                                "w-10 h-10 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110",
                                                status === 'polished' ? "bg-emerald-500/10 text-emerald-400" :
                                                    status === 'rusty' ? "bg-orange-500/10 text-orange-400" :
                                                        "bg-white/5 text-slate-400"
                                            )}>
                                                <Brain size={20} />
                                            </div>

                                            <div className="flex flex-col items-end gap-1">
                                                <span className="text-[10px] font-bold text-slate-500 bg-black/20 px-2 py-1 rounded border border-white/5">
                                                    {lesson.difficulty}
                                                </span>

                                                {/* Status Badge */}
                                                {status === 'rusty' && (
                                                    <span className="flex items-center gap-1 text-[10px] font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20 animate-pulse">
                                                        <AlertTriangle size={10} /> RUSTY
                                                    </span>
                                                )}
                                                {status === 'polished' && (
                                                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                                        <CheckCircle size={10} /> FRESH
                                                    </span>
                                                )}
                                                {status === 'new' && (
                                                    <span className="flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                                                        <Sparkles size={10} /> NEW
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <h3 className={clsx(
                                            "text-lg font-bold mb-2 line-clamp-2 transition-colors relative z-10",
                                            status === 'rusty' ? "text-orange-100 group-hover:text-orange-400" :
                                                status === 'polished' ? "text-white group-hover:text-emerald-400" :
                                                    "text-white"
                                        )}>
                                            {lesson.title}
                                        </h3>

                                        {/* Time Text */}
                                        {lastReviewed && (
                                            <div className="text-[10px] text-slate-500 font-mono mb-4 flex items-center gap-1">
                                                <Clock size={10} />
                                                {hoursSince && hoursSince < 1 ? "Just now" :
                                                    hoursSince && hoursSince < 24 ? `${Math.floor(hoursSince)}h ago` :
                                                        `${Math.floor((hoursSince || 0) / 24)}d ago`}
                                            </div>
                                        )}

                                        <div className={clsx(
                                            "mt-auto pt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-colors relative z-10",
                                            status === 'rusty' ? "text-orange-500/70" :
                                                status === 'polished' ? "text-emerald-500/70" :
                                                    "text-slate-500"
                                        )}>
                                            <Play size={12} fill="currentColor" />
                                            {status === 'rusty' ? "Polishing Drill" : "Start Protocol"}
                                        </div>

                                        {/* Hover Glow */}
                                        <div className={clsx(
                                            "absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none",
                                            status === 'rusty' ? "from-orange-500/0 via-orange-500/5 to-orange-500/0" : "from-emerald-500/0 via-emerald-500/5 to-emerald-500/0"
                                        )} />
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
};

export default CheatCodePage;
