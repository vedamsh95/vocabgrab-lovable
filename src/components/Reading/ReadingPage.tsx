import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getActiveSet } from '../../lib/storage';
import ReadingLounge from './ReadingLounge';
import { BookOpen, MessageCircle, Newspaper, LayoutGrid, Sparkles } from 'lucide-react';
// import Logo from '../Common/Logo';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { clsx } from 'clsx';
import { PageLayout } from '../Layout/PageLayout';
import { PageHeader } from '../Layout/PageHeader';

import { supabase } from '../../lib/auth';

const ReadingPage: React.FC = () => {
    const [activeSet, setActiveSet] = useState<any>(null);

    React.useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            const uid = data.user?.id;
            if (uid) {
                setActiveSet(getActiveSet(uid));
            }
        });
    }, []);

    const readingSections = (activeSet?.readingSections || []).filter((s: any) => s && s.content);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // If only one section exists, default to it (optional UX choice, but grid is safer for transparency)
    // For now, let's always show grid if > 1, or auto-select if 1? 
    // Consistency with other "Anthology" views suggests a grid is always accessible, 
    // but if I have 1 story, simple is better.
    // Let's stick to: If selectedId is null, show Grid. 

    // Auto-select if only 1 and not explicitly navigating back? 
    // To enable "Back to Menu", we need state.

    const selectedSection = readingSections.find((s: any) => s.id === selectedId);

    if (readingSections.length === 0) {
        return (
            <PageLayout variant="centered">
                <PageHeader
                    title="Reading Anthology"
                    subtitle="Immerse yourself in native content"
                    actions={<Link to="/import?mode=ai" className="text-primary hover:underline">Generate New</Link>}
                />
                <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-transparent">
                    <div className="max-w-2xl animate-in fade-in zoom-in duration-700">
                        <div className="w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-accent/20 shadow-2xl shadow-accent/20">
                            <BookOpen size={48} className="text-accent" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-text-primary mb-6">
                            Reading Anthology
                        </h1>
                        <p className="text-xl text-text-muted mb-10 leading-relaxed">
                            Immerse yourself in <span className="text-accent font-bold">native content</span>.
                            Click words for instant definitions, hear AI narration, and master prosody through storytelling.
                        </p>
                        <div className="flex justify-center gap-4">
                            <Link to="/import?mode=ai" className="px-8 py-4 bg-accent hover:bg-accent-hover text-white rounded-xl font-bold text-lg shadow-lg shadow-accent/20 transition-all hover:scale-105 flex items-center gap-2">
                                <Sparkles size={20} /> Generate Story
                            </Link>
                        </div>
                    </div>
                </div>
            </PageLayout>
        );
    }

    // ANTHOLOGY VIEW (Grid/Feed)
    return (
        <PageLayout variant="full" noPadding className="min-h-screen pb-32 xl:pb-0 pt-[max(20px,env(safe-area-inset-top))]">
            <PageHeader
                title="Reading Anthology"
                subtitle={activeSet?.title || "Library"}
                backUrl="/dashboard"
                actions={<Link to="/import?mode=ai" className="text-primary hover:underline font-bold text-sm">Generate</Link>}
            />

            <div className="p-4 md:p-8 max-w-7xl mx-auto">
                {/* Mobile: Standard List Feed, Desktop: Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {readingSections.map((section: any) => (
                        <button
                            key={section.id}
                            onClick={() => setSelectedId(section.id)}
                            className="group relative flex flex-col text-left h-auto md:h-64 rounded-2xl md:rounded-3xl overflow-hidden border border-border-default bg-bg-elevated hover:bg-bg-elevated-hover transition-all active:scale-[0.98] md:hover:scale-[1.02] shadow-sm"
                        >
                            {/* Decorative Background */}
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                            <div className="p-5 md:p-8 flex flex-col h-full relative z-10 gap-3 md:gap-0">
                                <div className="flex items-start justify-between mb-2 md:mb-6">
                                    <div className={clsx(
                                        "p-2 md:p-3 rounded-xl md:rounded-2xl",
                                        section.mode === 'Conversation' ? "bg-info/10 text-info" :
                                            section.mode === 'News' ? "bg-accent/10 text-accent" :
                                                "bg-primary/10 text-primary"
                                    )}>
                                        {section.mode === 'Conversation' && <MessageCircle className="w-5 h-5 md:w-6 md:h-6" />}
                                        {section.mode === 'News' && <Newspaper className="w-5 h-5 md:w-6 md:h-6" />}
                                        {section.mode === 'Story' && <BookOpen className="w-5 h-5 md:w-6 md:h-6" />}
                                    </div>
                                    <div className="px-2.5 py-1 rounded-full bg-bg-surface/50 border border-border-default text-[10px] md:text-xs font-bold text-text-muted uppercase tracking-wider">
                                        {section.targetLanguage}
                                    </div>
                                </div>

                                <h3 className="text-lg md:text-xl font-bold text-text-primary line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                                    {section.title}
                                </h3>

                                {/* Mobile-only snippet or metadata could go here */}

                                <div className="mt-auto pt-4 md:pt-0 flex items-center gap-2 text-xs text-text-muted font-medium uppercase tracking-wider">
                                    <LayoutGrid size={12} />
                                    {(section.content || []).length} Segments
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* FULL SCREEN READER OVERLAY */}
            {selectedSection && (
                // Z-Index 49 to sit just below dock (50) if we want dock visible, or 60 to cover.
                // User mentioned content hiding BEHIND nav, so nav is likely intended to be visible.
                // We add overflow-y-auto to enable scrolling of this fixed layer.
                <div className="fixed inset-0 z-50 bg-bg-base flex flex-col animate-in slide-in-from-right duration-300 overflow-y-auto overscroll-y-contain scrollbar-hide pt-[max(20px,env(safe-area-inset-top))]">
                    <ErrorBoundary label="Reading Content" showRetry onRetry={() => setSelectedId(null)}>
                        <ReadingLounge
                            content={selectedSection}
                            onBack={() => setSelectedId(null)}
                        />
                    </ErrorBoundary>
                </div>
            )}
        </PageLayout>
    );
};

export default ReadingPage;
