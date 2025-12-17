import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CheatCodeView from './CheatCodeView';
import { getActiveSet, getAllSets } from '../../lib/storage';
import type { CheatCodeLesson } from '../../types/schema';
import { ArrowLeft, Play, Brain, Layers, Sparkles } from 'lucide-react';
import Logo from '../Common/Logo';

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
        return <CheatCodeView lesson={activeLesson} onClose={() => setActiveLesson(null)} />;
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
                    <section key={groupIdx} className="animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${groupIdx * 100}ms` }}>
                        <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                            <Layers className="text-emerald-500" size={20} />
                            <h2 className="text-xl font-bold text-white uppercase tracking-wider">{group.sourceTitle}</h2>
                            <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/5 text-slate-500">{group.lessons.length} Modules</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {group.lessons.map((lesson, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setActiveLesson(lesson)}
                                    className="text-left group relative bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/5 hover:border-emerald-500/30 rounded-2xl p-6 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-900/10 overflow-hidden flex flex-col h-full"
                                >
                                    <div className="mb-4 flex justify-between items-start">
                                        <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                                            <Brain size={20} />
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-500 bg-black/20 px-2 py-1 rounded border border-white/5">
                                            {lesson.difficulty}
                                        </span>
                                    </div>

                                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-emerald-400 transition-colors">
                                        {lesson.title}
                                    </h3>

                                    <div className="mt-auto pt-4 flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider group-hover:text-emerald-500/70 transition-colors">
                                        <Play size={12} fill="currentColor" /> Start Protocol
                                    </div>

                                    {/* Hover Glow */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/5 to-emerald-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                </button>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
};

export default CheatCodePage;
