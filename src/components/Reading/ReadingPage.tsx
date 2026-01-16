import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getActiveSet } from '../../lib/storage';
import ReadingLounge from './ReadingLounge';
import { BookOpen, MessageCircle, Newspaper, ArrowLeft, LayoutGrid, Sparkles } from 'lucide-react';
import Logo from '../Common/Logo';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { clsx } from 'clsx';
import { PageLayout } from '../Layout/PageLayout';
import { PageHeader } from '../Layout/PageHeader';

const ReadingPage: React.FC = () => {
    const activeSet = getActiveSet();
    const readingSections = (activeSet?.readingSections || []).filter(s => s && s.content);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // If only one section exists, default to it (optional UX choice, but grid is safer for transparency)
    // For now, let's always show grid if > 1, or auto-select if 1? 
    // Consistency with other "Anthology" views suggests a grid is always accessible, 
    // but if I have 1 story, simple is better.
    // Let's stick to: If selectedId is null, show Grid. 

    // Auto-select if only 1 and not explicitly navigating back? 
    // To enable "Back to Menu", we need state.

    const selectedSection = readingSections.find(s => s.id === selectedId);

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

    if (selectedSection) {
        return (
            <PageLayout variant="full" className="h-[calc(100vh-64px)]">
                <PageHeader
                    title={selectedSection.title || "Reading Session"}
                    subtitle="Anthology"
                    backUrl="/dashboard"
                />
                <div className="relative h-full flex flex-col">
                    <div className="absolute top-4 left-4 z-50">
                        <button
                            onClick={() => setSelectedId(null)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-surface/50 backdrop-blur-md border border-border-default text-text-secondary hover:text-text-primary hover:bg-bg-elevated-hover transition-colors text-sm font-bold"
                        >
                            <ArrowLeft size={16} />
                            Back to Anthology
                        </button>
                    </div>
                    <ErrorBoundary label="Reading Content" showRetry onRetry={() => setSelectedId(null)}>
                        <ReadingLounge content={selectedSection} />
                    </ErrorBoundary>
                </div>
            </PageLayout>
        );
    }

    // ANTHOLOGY VIEW (Grid)
    return (
        <div className="min-h-screen p-8 max-w-7xl mx-auto pb-32">
            <header className="mb-12 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Logo size="small" />
                    <div>
                        <h1 className="text-3xl font-bold text-text-primary mb-1">Reading Anthology</h1>
                        <p className="text-text-muted flex items-center gap-2 text-sm">
                            <BookOpen size={14} className="text-primary" /> {activeSet?.title}
                        </p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {readingSections.map((section) => (
                    <button
                        key={section.id}
                        onClick={() => setSelectedId(section.id)}
                        className="group relative flex flex-col text-left h-64 rounded-3xl overflow-hidden border border-border-default bg-bg-elevated hover:bg-bg-elevated-hover hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300"
                    >
                        {/* Decorative Background */}
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="p-8 flex flex-col h-full relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className={clsx(
                                    "p-3 rounded-2xl",
                                    section.mode === 'Conversation' ? "bg-info/20 text-info" :
                                        section.mode === 'News' ? "bg-accent/20 text-accent" :
                                            "bg-primary/20 text-primary"
                                )}>
                                    {section.mode === 'Conversation' && <MessageCircle size={24} />}
                                    {section.mode === 'News' && <Newspaper size={24} />}
                                    {section.mode === 'Story' && <BookOpen size={24} />}
                                </div>
                                <div className="px-3 py-1 rounded-full bg-bg-elevated border border-border-default text-xs font-bold text-text-muted uppercase tracking-wider">
                                    {section.targetLanguage}
                                </div>
                            </div>

                            <h3 className="text-xl font-bold text-text-primary mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                                {section.title}
                            </h3>

                            <div className="mt-auto flex items-center gap-2 text-xs text-text-muted font-medium uppercase tracking-wider">
                                <LayoutGrid size={12} />
                                {(section.content || []).length} Segments
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ReadingPage;
