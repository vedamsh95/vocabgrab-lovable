import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getActiveSet } from '../../lib/storage';
import ReadingLounge from './ReadingLounge';
import { BookOpen, MessageCircle, Newspaper, ArrowLeft, LayoutGrid, Sparkles } from 'lucide-react';
import Logo from '../Common/Logo';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { clsx } from 'clsx';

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
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-transparent">
                <div className="max-w-2xl animate-in fade-in zoom-in duration-700">
                    <div className="w-24 h-24 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-purple-500/20 shadow-2xl shadow-purple-500/20">
                        <BookOpen size={48} className="text-purple-400" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-6">
                        Reading Anthology
                    </h1>
                    <p className="text-xl text-slate-400 mb-10 leading-relaxed">
                        Immerse yourself in <span className="text-purple-400 font-bold">native content</span>.
                        Click words for instant definitions, hear AI narration, and master prosody through storytelling.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link to="/import?mode=ai" className="px-8 py-4 bg-purple-500 hover:bg-purple-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-purple-500/20 transition-all hover:scale-105 flex items-center gap-2">
                            <Sparkles size={20} /> Generate Story
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (selectedSection) {
        return (
            <div className="relative h-full flex flex-col">
                <div className="absolute top-4 left-4 z-50">
                    <button
                        onClick={() => setSelectedId(null)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/50 backdrop-blur-md border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors text-sm font-bold"
                    >
                        <ArrowLeft size={16} />
                        Back to Anthology
                    </button>
                </div>
                <ErrorBoundary label="Reading Content" showRetry onRetry={() => setSelectedId(null)}>
                    <ReadingLounge content={selectedSection} />
                </ErrorBoundary>
            </div>
        );
    }

    // ANTHOLOGY VIEW (Grid)
    return (
        <div className="min-h-screen p-8 max-w-7xl mx-auto pb-32">
            <header className="mb-12 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Logo size="small" />
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-1">Reading Anthology</h1>
                        <p className="text-slate-400 flex items-center gap-2 text-sm">
                            <BookOpen size={14} className="text-emerald-400" /> {activeSet?.title}
                        </p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {readingSections.map((section) => (
                    <button
                        key={section.id}
                        onClick={() => setSelectedId(section.id)}
                        className="group relative flex flex-col text-left h-64 rounded-3xl overflow-hidden border border-white/10 bg-white/5 hover:bg-white/10 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300"
                    >
                        {/* Decorative Background */}
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="p-8 flex flex-col h-full relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className={clsx(
                                    "p-3 rounded-2xl",
                                    section.mode === 'Conversation' ? "bg-blue-500/20 text-blue-400" :
                                        section.mode === 'News' ? "bg-pink-500/20 text-pink-400" :
                                            "bg-emerald-500/20 text-emerald-400"
                                )}>
                                    {section.mode === 'Conversation' && <MessageCircle size={24} />}
                                    {section.mode === 'News' && <Newspaper size={24} />}
                                    {section.mode === 'Story' && <BookOpen size={24} />}
                                </div>
                                <div className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    {section.targetLanguage}
                                </div>
                            </div>

                            <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-emerald-400 transition-colors">
                                {section.title}
                            </h3>

                            <div className="mt-auto flex items-center gap-2 text-xs text-slate-500 font-medium uppercase tracking-wider">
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
