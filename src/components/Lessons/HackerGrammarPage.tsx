import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HackerGrammarView from './HackerGrammarView';
import { getActiveSet } from '../../lib/storage';
import type { HackerGrammarLesson } from '../../types/schema';

const HackerGrammarPage: React.FC = () => {
    const navigate = useNavigate();
    const [lessons, setLessons] = useState<HackerGrammarLesson[]>([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [showSidebar, setShowSidebar] = useState(true);

    useEffect(() => {
        const set = getActiveSet();
        console.log("HackerGrammarPage Debug:", { set, grammarLessons: set?.grammarLessons });
        if (set && set.grammarLessons && set.grammarLessons.length > 0) {
            console.log("Lessons found:", set.grammarLessons.length);
            setLessons(set.grammarLessons as unknown as HackerGrammarLesson[]);
        } else {
            console.warn("No grammar lessons found in active set. Redirecting to Library.");
            navigate('/library');
        }
    }, [navigate]);

    if (lessons.length === 0) return null;

    const activeLesson = lessons[activeIndex];

    // Single Lesson View (No Sidebar)
    if (lessons.length === 1) {
        return <HackerGrammarView lesson={activeLesson} onClose={() => navigate('/library')} />;
    }

    // Syllabus View (With Sidebar)
    return (
        <div className="flex h-screen overflow-hidden bg-[#0a0c14]">
            {/* Syllabus Sidebar */}
            <div className={`${showSidebar ? 'w-80' : 'w-0'} flex-shrink-0 border-r border-white/5 bg-black/20 transition-all duration-300 overflow-hidden flex flex-col`}>
                <div className="p-6 border-b border-white/5 bg-gradient-to-br from-emerald-900/10 to-transparent">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <span className="text-emerald-400">⚡</span>
                        Cheat Code Syllabus
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                        {lessons.length} Modules &bull; {Math.round(((activeIndex + 1) / lessons.length) * 100)}% Progress
                    </p>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {lessons.map((l, idx) => (
                        <button
                            key={idx}
                            onClick={() => setActiveIndex(idx)}
                            className={`w-full text-left p-4 rounded-xl transition-all border group relative overflow-hidden ${idx === activeIndex
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                                }`}
                        >
                            <div className="flex items-start gap-3 relative z-10">
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono shrink-0 ${idx === activeIndex ? 'bg-emerald-500 text-white' : 'bg-white/10'
                                    }`}>
                                    {idx + 1}
                                </span>
                                <div>
                                    <span className="font-bold text-sm block mb-0.5">{l.lesson_meta.topic_name}</span>
                                    <span className="text-xs opacity-70 block truncate">{l.lesson_meta.learning_objective}</span>
                                </div>
                            </div>
                            {/* Progress bar background for completed items? Maybe next time. */}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 relative flex flex-col min-w-0">
                <button
                    onClick={() => setShowSidebar(!showSidebar)}
                    className="absolute top-4 left-4 z-50 p-2 rounded-lg bg-black/50 hover:bg-black/80 text-white backdrop-blur-md border border-white/10 transition-colors shadow-xl"
                    title="Toggle Syllabus"
                >
                    <span className="text-xl">⚡</span>
                </button>
                <div className="flex-1 overflow-hidden">
                    <HackerGrammarView
                        key={activeIndex}
                        lesson={activeLesson}
                        onClose={() => navigate('/library')}
                    />
                </div>
            </div>
        </div>
    );
};

export default HackerGrammarPage;
