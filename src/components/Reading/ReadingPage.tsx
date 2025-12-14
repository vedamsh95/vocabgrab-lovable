import React from 'react';
import { getActiveSet } from '../../lib/storage';
import ReadingLounge from './ReadingLounge';
import { BookOpen } from 'lucide-react';

const ReadingPage: React.FC = () => {
    const activeSet = getActiveSet();
    const readingSections = (activeSet?.readingSections || []).filter(s => s && s.content);

    const [activeIndex, setActiveIndex] = React.useState(0);
    const [showSidebar, setShowSidebar] = React.useState(true);

    if (readingSections.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                    <BookOpen size={40} className="text-slate-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">No Reading Content</h2>
                <p className="text-slate-400 max-w-md">
                    This study set doesn't have any stories or conversations yet.
                    Go to the Import Studio and generate a "Reading Set" to get started.
                </p>
            </div>
        );
    }

    const activeContent = readingSections[activeIndex];

    return (
        <div className="flex h-screen overflow-hidden bg-[#0a0c14]">
            {/* Anthology Sidebar */}
            {readingSections.length > 1 && (
                <div className={`${showSidebar ? 'w-80' : 'w-0'} flex-shrink-0 border-r border-white/5 bg-black/20 transition-all duration-300 overflow-hidden flex flex-col`}>
                    <div className="p-6 border-b border-white/5">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <BookOpen size={20} className="text-emerald-400" />
                            Anthology
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">{readingSections.length} Chapters</p>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {readingSections.map((section, idx) => (
                            <button
                                key={idx}
                                onClick={() => setActiveIndex(idx)}
                                className={`w-full text-left p-4 rounded-xl transition-all border ${idx === activeIndex
                                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                        : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-xs font-mono">{idx + 1}</span>
                                    <span className="font-medium truncate">{section.title}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex-1 relative flex flex-col min-w-0">
                {readingSections.length > 1 && (
                    <button
                        onClick={() => setShowSidebar(!showSidebar)}
                        className="absolute top-4 left-4 z-50 p-2 rounded-lg bg-black/50 hover:bg-black/80 text-white backdrop-blur-md border border-white/10 transition-colors"
                        title="Toggle Sidebar"
                    >
                        <BookOpen size={20} />
                    </button>
                )}
                <div className="flex-1 p-4 md:p-6 overflow-hidden">
                    <ReadingLounge key={activeContent.id || activeIndex} content={activeContent} />
                </div>
            </div>
        </div>
    );
};

export default ReadingPage;
