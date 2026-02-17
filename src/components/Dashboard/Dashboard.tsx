import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Upload, Sparkles, Activity, BookOpen, Clock, Play, Plus, ArrowRight, Zap, MessagesSquare, ShieldAlert } from 'lucide-react';
import { getAllSets, getActiveSet, setActiveSetId } from '../../lib/storage';
import { syncGamificationState } from '../../lib/gamification';
import type { StudySet } from '../../types/schema';
import HelpButton from '../Common/HelpButton';
import { secureRandom } from '../../utils/secureRandom';
import { PageLayout } from '../Layout/PageLayout';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
// Components
import AppDrawer from './AppDrawer';
import UsageSummaryTile from './UsageSummaryTile';
import SmartSearch from './SmartSearch';
import StatsSlider from './StatsSlider';
import SetupGuideTile from './SetupGuideTile';
import SmartFocusTile from './SmartFocusTile';
import QuestBoard from '../Gamification/QuestBoard';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { supabase } from '../../lib/auth';
// Library Highlight Component
const LibraryHighlights: React.FC<{ sets: StudySet[], onSelect: (id: string) => void }> = ({ sets, onSelect }) => {
    const navigate = useNavigate();
    const recentSets = [...sets].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 2);
    const lastUsedSets = [...sets]
        .filter(s => s.lastUsed)
        .sort((a, b) => new Date(b.lastUsed!).getTime() - new Date(a.lastUsed!).getTime())
        .slice(0, 2);
    const Item = ({ set, variant }: { set: StudySet, variant: 'recent' | 'added' }) => (
        <div
            onClick={() => onSelect(set.id)}
            className={`group card-interactive p-3 cursor-pointer mb-2 ${variant === 'recent'
                ? 'hover:border-prosody/30'
                : 'hover:border-primary/30'
                }`}
        >
            <div className="flex justify-between items-start mb-1">
                <h4 className={`font-bold text-text-secondary text-sm line-clamp-1 transition-colors ${variant === 'recent' ? 'group-hover:text-prosody' : 'group-hover:text-primary'
                    }`}>{set.title}</h4>
                <div className={`opacity-0 group-hover:opacity-100 transition-opacity mt-1 ${variant === 'recent' ? 'text-prosody' : 'text-primary'
                    }`}>
                    {variant === 'recent' ? <Play size={10} fill="currentColor" /> : <ArrowRight size={10} />}
                </div>
            </div>
            <div className="flex items-center justify-between text-[10px] text-text-muted">
                <span>{set.targetLanguage}</span>
                <div>{set.vocabulary.length} words</div>
            </div>
        </div>
    );
    return (
        <div className="bg-bg-surface/50 border border-border-subtle rounded-3xl p-6 flex flex-col h-full relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-text-primary font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
                    <BookOpen size={16} className="text-prosody" />
                    Library
                </h3>
                <button
                    onClick={() => navigate('/library')}
                    className="btn-ghost p-1.5 rounded-lg"
                >
                    <ArrowRight size={14} />
                </button>
            </div>
            <div className="flex-1 space-y-6">
                {/* Jump Back In */}
                <div>
                    <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-1 opacity-70">
                        <Clock size={10} /> Jump Back In
                    </h4>
                    {lastUsedSets.length > 0 ? (
                        lastUsedSets.map(set => <Item key={set.id} set={set} variant="recent" />)
                    ) : (
                        <div className="text-text-disabled text-[10px] italic py-2">No recent activity.</div>
                    )}
                </div>
                {/* Recently Added */}
                <div>
                    <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-1 opacity-70">
                        <Plus size={10} /> Recently Added
                    </h4>
                    {recentSets.length > 0 ? (
                        recentSets.map(set => <Item key={set.id} set={set} variant="added" />)
                    ) : (
                        <div className="text-text-disabled text-[10px] italic py-2">No sets added.</div>
                    )}
                </div>
            </div>
            {/* App Drawer Trigger */}
            <div className="mt-auto pt-4 border-t border-border-subtle">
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
    const colors = ['text-primary/5', 'text-info/5', 'text-accent/5', 'text-warning/5', 'text-reading/5'];
    const [positions] = useState(() =>
        Array.from({ length: 30 }).map(() => ({
            x: secureRandom() * 100,
            y: secureRandom() * 100,
            char: characters[Math.floor(secureRandom() * characters.length)],
            color: colors[Math.floor(secureRandom() * colors.length)],
            duration: secureRandom() * 20 + 20,
            delay: secureRandom() * 10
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
    const [userId, setUserId] = useState<string | null>(null);
    const [userName] = useState<string>('Agent');
    const [isAdmin, setIsAdmin] = useState(false);

    // Check for streak via store (mock for now, or could link to backend)

    const loadData = async () => {
        // 1. Get current user
        const { data: { user } } = await supabase.auth.getUser();
        const currentUserId = user?.id;

        if (currentUserId) {
            setUserId(currentUserId);
            setSets(getAllSets(currentUserId));
            setActiveSetState(getActiveSet(currentUserId));

            // Set User Name if available
            if (user?.user_metadata?.full_name || user?.user_metadata?.first_name) {
                // Not using useState updater to avoid complexity for now, or just use Agent
            }

            // Sync Gamification (XP/Streak) from Supabase
            syncGamificationState(currentUserId);

            // Check Admin Status
            const { data } = await supabase.from('profiles').select('is_admin').eq('id', currentUserId).single();
            if (data?.is_admin) setIsAdmin(true);
        }
    };

    useEffect(() => {
        loadData();
        const handleStorageUpdate = () => loadData();
        window.addEventListener('storage-update', handleStorageUpdate);
        return () => window.removeEventListener('storage-update', handleStorageUpdate);
    }, []);

    const handleSetSelect = (id: string) => {
        if (userId) {
            setActiveSetId(id, userId);
            navigate('/study?tab=practice'); // Default to practice, SmartFocus might override this path
        }
    };

    return (
        <PageLayout variant="full" className="relative overflow-hidden bg-bg-base text-text-secondary" noPadding>
            <FloatingLetters />
            {/* Standard Header */}
            <MobileTopBar
                title={
                    <div className="flex items-center gap-2">
                        <Sparkles className="text-primary" size={20} />
                        <span className="font-black text-xl tracking-tight">LangApp</span>
                    </div>
                }
                actions={<AppDrawer />}
            />
            <PageHeader
                title={`Welcome back, ${userName}`}
                actions={<HelpButton feature="dashboard" />}
            />
            {/* Main Max-Width Content Container */}
            <div className="w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* CENTER COLUMN (Hero & Focus) */}
                    <div className="col-span-1 lg:col-span-6 flex flex-col gap-6 order-1 lg:order-2">
                        {/* Hero (Compact) */}
                        <div className="relative rounded-3xl overflow-hidden glass-card p-6 lg:p-8 border border-primary-border shadow-2xl shadow-primary/10 group shrink-0 bg-gradient-to-br from-primary/5 to-transparent">
                            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                                <Sparkles size={120} className="text-primary" />
                            </div>
                            <h1 className="text-2xl lg:text-3xl font-black text-text-primary mb-2">
                                Ready to deploy?
                            </h1>
                            <p className="text-sm text-text-muted mb-6 max-w-md">No forced drills. Just pure mastery.</p>
                            <div className="flex gap-3">
                                <button onClick={() => navigate('/import?mode=ai')} className="btn-primary px-4 py-2 text-sm">
                                    <Sparkles size={16} /> Generate Course
                                </button>
                                <button onClick={() => navigate('/import?mode=ai')} className="btn-secondary px-4 py-2 text-sm border-primary-border text-primary hover:text-primary-hover">
                                    <Upload size={16} /> Import
                                </button>
                            </div>
                        </div>
                        {/* Smart Focus */}
                        <ErrorBoundary label="Smart Focus" compact>
                            <SmartFocusTile
                                activeSet={activeSet}
                                allSets={sets}
                                onActivateSet={(id) => handleSetSelect(id)}
                            />
                        </ErrorBoundary>
                        {/* Features Tiles */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Roleplay */}
                            <div onClick={() => navigate('/roleplay')} className="group card-interactive p-5 cursor-pointer flex items-center gap-5 hover:border-roleplay/30">
                                <div className="w-14 h-14 rounded-2xl bg-roleplay/10 flex items-center justify-center text-roleplay group-hover:scale-110 transition-transform shrink-0">
                                    <MessagesSquare size={28} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-bold text-text-primary mb-1 group-hover:text-roleplay transition-colors truncate">Roleplay Arena</h3>
                                    <p className="text-xs text-text-muted leading-relaxed line-clamp-2">Practice real with AI.</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center group-hover:bg-roleplay/20 group-hover:text-roleplay transition-colors shrink-0">
                                    <ArrowRight size={14} />
                                </div>
                            </div>
                            {/* Prosody */}
                            <div onClick={() => navigate('/prosody')} className="group card-interactive p-5 cursor-pointer flex items-center gap-5 hover:border-primary/30">
                                <div className="w-14 h-14 rounded-2xl bg-primary-muted flex items-center justify-center text-primary group-hover:scale-110 transition-transform shrink-0">
                                    <Activity size={28} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-bold text-text-primary mb-1 group-hover:text-primary transition-colors truncate">Prosody Lab</h3>
                                    <p className="text-xs text-text-muted leading-relaxed line-clamp-2">Perfect your accent.</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center group-hover:bg-primary-muted group-hover:text-primary transition-colors shrink-0">
                                    <ArrowRight size={14} />
                                </div>
                            </div>
                            {/* Practice */}
                            <div onClick={() => navigate('/study?tab=practice')} className="group card-interactive p-5 cursor-pointer flex items-center gap-5 hover:border-warning/30">
                                <div className="w-14 h-14 rounded-2xl bg-warning/10 flex items-center justify-center text-warning group-hover:scale-110 transition-transform shrink-0">
                                    <Zap size={28} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-bold text-text-primary mb-1 group-hover:text-warning transition-colors truncate">Practice Arena</h3>
                                    <p className="text-xs text-text-muted leading-relaxed line-clamp-2">Drill vocabulary.</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center group-hover:bg-warning/20 group-hover:text-warning transition-colors shrink-0">
                                    <ArrowRight size={14} />
                                </div>
                            </div>
                        </div>
                        {/* Admin Panel (Conditionally Rendered) */}
                        {isAdmin && (
                            <div onClick={() => navigate('/admin')} className="group card-interactive p-5 cursor-pointer flex items-center gap-5 hover:border-red-500/30">
                                <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform shrink-0">
                                    <ShieldAlert size={28} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-bold text-text-primary mb-1 group-hover:text-red-500 transition-colors truncate">Admin Panel</h3>
                                    <p className="text-xs text-text-muted leading-relaxed line-clamp-2">Manage users & analytics.</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center group-hover:bg-red-500/20 group-hover:text-red-500 transition-colors shrink-0">
                                    <ArrowRight size={14} />
                                </div>
                            </div>
                        )}
                    </div>
                    {/* LEFT COLUMN (Library) */}
                    <div className="col-span-1 lg:col-span-3 flex flex-col gap-6 order-2 lg:order-1">
                        <LibraryHighlights sets={sets} onSelect={handleSetSelect} />
                    </div>
                    {/* RIGHT COLUMN (Stats) */}
                    <div className="col-span-1 lg:col-span-3 flex flex-col gap-6 order-3 lg:order-3">
                        <SmartSearch />
                        <div className="space-y-6">
                            <ErrorBoundary label="Usage Summary" compact>
                                <UsageSummaryTile />
                            </ErrorBoundary>
                            <ErrorBoundary label="Quest Board" compact>
                                <QuestBoard />
                            </ErrorBoundary>
                            <div className="bg-bg-surface/50 border border-border-subtle rounded-3xl p-1">
                                <ErrorBoundary label="Stats" compact>
                                    <StatsSlider />
                                </ErrorBoundary>
                            </div>
                            <ErrorBoundary label="Setup Guide" compact>
                                <SetupGuideTile />
                            </ErrorBoundary>
                        </div>
                    </div>
                </div>
            </div>
        </PageLayout >
    );
};
export default Dashboard;
