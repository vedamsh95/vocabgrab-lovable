import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Upload, Sparkles, Activity, BookOpen, Clock, Play, Plus, ArrowRight, Zap, MessagesSquare } from 'lucide-react';
import { getAllSets, getActiveSet, setActiveSetId } from '../../lib/storage';
import type { StudySet } from '../../types/schema';
import Logo from '../Common/Logo';
import HelpButton from '../Common/HelpButton';

// Components
import AppDrawer from './AppDrawer';
import SmartSearch from './SmartSearch';
import StatsSlider from './StatsSlider';
import SetupGuideTile from './SetupGuideTile';
import SmartFocusTile from './SmartFocusTile';

// Library Highlight Component (Inline)
const LibraryHighlights: React.FC<{ sets: StudySet[] }> = ({ sets }) => {
    const navigate = useNavigate();
    const handleSetClick = (id: string) => {
        setActiveSetId(id);
        navigate('/practice');
    };

    const recentSets = [...sets].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 2);
    const lastUsedSets = [...sets]
        .filter(s => s.lastUsed)
        .sort((a, b) => new Date(b.lastUsed!).getTime() - new Date(a.lastUsed!).getTime())
        .slice(0, 2);

    const Item = ({ set, color, icon: Icon }: { set: StudySet, color: string, icon: any }) => (
        <div
            onClick={() => handleSetClick(set.id)}
            className={`group bg-white/5 hover:bg-white/10 border border-white/5 hover:border-${color}-500/30 rounded-xl p-3 cursor-pointer transition-all mb-2`}
        >
            <div className="flex justify-between items-start mb-1">
                <h4 className={`font-bold text-slate-200 text-sm line-clamp-1 group-hover:text-${color}-400 transition-colors`}>{set.title}</h4>
                <div className={`text-${color}-500 opacity-0 group-hover:opacity-100 transition-opacity mt-1`}>
                    <Icon size={10} fill="currentColor" />
                </div>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>{set.targetLanguage}</span>
                <div>{set.vocabulary.length} words</div>
            </div>
        </div>
    );

    return (
        <div className="bg-[#0a0c14]/50 border border-white/5 rounded-3xl p-6 flex flex-col h-full relative overflow-hidden">

            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-white font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
                    <BookOpen size={16} className="text-cyan-400" />
                    Library
                </h3>
                <button
                    onClick={() => navigate('/library')}
                    className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-cyan-400 transition-colors"
                >
                    <ArrowRight size={14} />
                </button>
            </div>

            <div className="flex-1 space-y-6">
                {/* Jump Back In */}
                <div>
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1 opacity-70">
                        <Clock size={10} /> Jump Back In
                    </h4>
                    {lastUsedSets.length > 0 ? (
                        lastUsedSets.map(set => <Item key={set.id} set={set} color="cyan" icon={Play} />)
                    ) : (
                        <div className="text-slate-600 text-[10px] italic py-2">No recent activity.</div>
                    )}
                </div>

                {/* Recently Added */}
                <div>
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1 opacity-70">
                        <Plus size={10} /> Recently Added
                    </h4>
                    {recentSets.length > 0 ? (
                        recentSets.map(set => <Item key={set.id} set={set} color="emerald" icon={ArrowRight} />)
                    ) : (
                        <div className="text-slate-600 text-[10px] italic py-2">No sets added.</div>
                    )}
                </div>
            </div>

            {/* App Drawer Trigger (Bottom of Left Panel) */}
            <div className="mt-auto pt-4 border-t border-white/5">
                <AppDrawer />
            </div>
        </div>
    );
}


// Floating Letters Component (Background)
const FloatingLetters = () => {
    const characters = [
        'A', 'Ñ', 'ç', 'ẞ', 'é', 'ü', 'å', 'ø',
        'あ', 'か', 'さ', 'ひ', 'ん',
        '文', '你', '好', '学', '书',
        '한', '글', '가', '나',
        'ا', 'ب', 'ت', 'ث',
        'Ω', 'Σ', 'Δ', 'Φ',
        '☕', '🚀', '⭐', '📚', '✨'
    ];
    const colors = ['text-emerald-500/5', 'text-blue-500/5', 'text-purple-500/5', 'text-orange-500/5', 'text-pink-500/5'];

    const [positions] = useState(() =>
        Array.from({ length: 30 }).map(() => ({
            x: Math.random() * 100,
            y: Math.random() * 100,
            char: characters[Math.floor(Math.random() * characters.length)],
            color: colors[Math.floor(Math.random() * colors.length)],
            duration: Math.random() * 20 + 20,
            delay: Math.random() * 10
        }))
    );

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
            {positions.map((pos, i) => (
                <motion.div
                    key={i}
                    className={`absolute font-bold text-4xl md:text-6xl ${pos.color}`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    animate={{
                        y: [0, -100, -200],
                        opacity: [0, 0.5, 0],
                        rotate: [0, 360]
                    }}
                    transition={{
                        duration: pos.duration,
                        repeat: Infinity,
                        ease: "linear",
                        delay: pos.delay
                    }}
                >
                    {pos.char}
                </motion.div>
            ))}
        </div>
    );
};

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const [sets, setSets] = useState<StudySet[]>([]);
    const [activeSet, setActiveSetState] = useState<StudySet | null>(null);

    const loadData = () => {
        setSets(getAllSets());
        setActiveSetState(getActiveSet());
    };

    useEffect(() => {
        loadData();
        const handleStorageUpdate = () => loadData();
        window.addEventListener('storage-update', handleStorageUpdate);
        return () => window.removeEventListener('storage-update', handleStorageUpdate);
    }, []);

    return (
        <div className="h-screen w-full bg-[#0a0c14] overflow-hidden text-slate-200 font-sans relative flex flex-col">
            <FloatingLetters />

            {/* Header / Top Bar (Minimal) */}
            <div className="w-full px-6 py-4 flex items-center justify-between z-20 border-b border-white/5 bg-black/20 backdrop-blur-sm relative">
                {/* Left Placeholder width to balance right actions */}
                <div className="w-[100px]"></div>

                {/* Center Logo */}
                <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-2 opacity-80 hover:opacity-100 transition-opacity">
                    <Logo size="medium" />
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-4 w-[100px] justify-end">
                    <HelpButton feature="dashboard" />
                </div>
            </div>

            {/* Main Grid Content */}
            <div className="flex-1 p-6 grid grid-cols-12 gap-6 overflow-hidden relative z-10">

                {/* LEFT COLUMN (3/12): Library & Drawer */}
                <div className="col-span-12 lg:col-span-3 h-full flex flex-col gap-6 overflow-hidden">
                    <LibraryHighlights sets={sets} />
                </div>

                {/* CENTER COLUMN (6/12): Core Features */}
                <div className="col-span-12 lg:col-span-6 h-full flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">

                    {/* Hero (Compact) */}
                    <div className="relative rounded-3xl overflow-hidden glass-card p-8 border border-emerald-500/20 shadow-2xl shadow-emerald-900/20 group shrink-0 bg-gradient-to-br from-emerald-900/10 to-transparent">
                        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                            <Sparkles size={120} className="text-emerald-500" />
                        </div>
                        <h1 className="text-3xl font-black text-white mb-2">
                            Learn on <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">Your Terms.</span>
                        </h1>
                        <p className="text-sm text-slate-400 mb-6 max-w-md">No forced drills. Just pure mastery.</p>

                        <div className="flex gap-3">
                            <button onClick={() => navigate('/import?mode=ai')} className="px-4 py-2 bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-lg font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2">
                                <Sparkles size={16} /> Generate Course
                            </button>
                            <button onClick={() => navigate('/import?mode=ai')} className="px-4 py-2 bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:text-emerald-300 rounded-lg font-bold text-sm transition-all flex items-center gap-2">
                                <Upload size={16} /> Import
                            </button>
                        </div>
                    </div>

                    {/* Smart Focus */}
                    <SmartFocusTile activeSet={activeSet} allSets={sets} />

                    {/* Features Tiles */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Roleplay */}
                        <div onClick={() => navigate('/roleplay')} className="group bg-[#0a0c14]/40 border border-white/5 hover:border-purple-500/30 p-5 rounded-2xl cursor-pointer flex items-center gap-5 transition-all hover:bg-white/5">
                            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                                <MessagesSquare size={28} />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-purple-400 transition-colors">AI Roleplay Arena</h3>
                                <p className="text-xs text-slate-500 leading-relaxed">Practice real conversations with an AI partner. Adjust tone and difficulty.</p>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-purple-500/20 group-hover:text-purple-400 transition-colors">
                                <ArrowRight size={14} />
                            </div>
                        </div>

                        {/* Prosody */}
                        <div onClick={() => navigate('/prosody')} className="group bg-[#0a0c14]/40 border border-white/5 hover:border-emerald-500/30 p-5 rounded-2xl cursor-pointer flex items-center gap-5 transition-all hover:bg-white/5">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                                <Activity size={28} />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-emerald-400 transition-colors">Prosody Lab</h3>
                                <p className="text-xs text-slate-500 leading-relaxed">Perfect your accent with visual "Ghost Trace" analysis and TTS comparison.</p>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-emerald-500/20 group-hover:text-emerald-400 transition-colors">
                                <ArrowRight size={14} />
                            </div>
                        </div>

                        {/* Practice */}
                        <div onClick={() => navigate('/practice')} className="group bg-[#0a0c14]/40 border border-white/5 hover:border-yellow-500/30 p-5 rounded-2xl cursor-pointer flex items-center gap-5 transition-all hover:bg-white/5">
                            <div className="w-14 h-14 rounded-2xl bg-yellow-500/10 flex items-center justify-center text-yellow-400 group-hover:scale-110 transition-transform">
                                <Zap size={28} />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-yellow-400 transition-colors">Practice Arena</h3>
                                <p className="text-xs text-slate-500 leading-relaxed">Drill vocabulary, fill-in-blanks, and speed match games.</p>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-yellow-500/20 group-hover:text-yellow-400 transition-colors">
                                <ArrowRight size={14} />
                            </div>
                        </div>

                    </div>
                </div>

                {/* RIGHT COLUMN (3/12): Search & Stats */}
                <div className="col-span-12 lg:col-span-3 h-full flex flex-col gap-6 overflow-hidden">
                    <SmartSearch />

                    <div className="flex-1 overflow-y-auto space-y-6 pr-1 custom-scrollbar">
                        <div className="bg-[#0a0c14]/50 border border-white/5 rounded-3xl p-1">
                            <StatsSlider />
                        </div>
                        <SetupGuideTile />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
