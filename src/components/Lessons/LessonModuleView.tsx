import React, { useState } from 'react';
import { getActiveSet } from '../../lib/storage';
import { ChevronDown, ChevronUp, Book, Brain, Globe, CheckCircle, HelpCircle, AlertTriangle, Clock, MessageCircle, MapPin, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import type { LessonModule, LessonQuiz } from '../../types/schema';
import Logo from '../Common/Logo';

const LessonModuleView: React.FC = () => {
    const activeSet = getActiveSet();

    if (!activeSet || !activeSet.lessons) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <p>No active lesson set selected.</p>
            </div>
        );
    }

    const { targetLanguage, title, courseInfo, lessons } = activeSet;

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto pb-32">
            <header className="mb-10 text-center">
                <div className="inline-flex justify-center mb-4">
                    <Logo size="large" />
                </div>
                <h1 className="text-4xl font-bold text-white mb-2">{title}</h1>
                <div className="flex items-center justify-center gap-3 text-emerald-400 font-medium text-sm uppercase tracking-wider">
                    <span>{targetLanguage}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-600" />
                    <span>{courseInfo?.proficiencyLevel || 'General'}</span>
                </div>
                {courseInfo?.overview && (
                    <p className="mt-4 text-slate-400 max-w-2xl mx-auto leading-relaxed border-t border-white/5 pt-4">
                        {courseInfo.overview}
                    </p>
                )}
            </header>

            <div className="space-y-6">
                {lessons.map((lesson, idx) => (
                    <LessonCard key={idx} lesson={lesson} index={idx} />
                ))}
            </div>
        </div>
    );
};

const LessonCard: React.FC<{ lesson: LessonModule, index: number }> = ({ lesson, index }) => {
    const [isOpen, setIsOpen] = useState(index === 0);

    return (
        <div className="glass-panel border border-white/10 rounded-2xl overflow-hidden transition-all duration-300">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                    "w-full flex items-center justify-between p-6 hover:bg-white/5 transition-colors text-left",
                    isOpen ? "bg-white/5" : ""
                )}
            >
                <div className="flex items-center gap-5">
                    <div className={clsx(
                        "flex items-center justify-center w-10 h-10 rounded-full font-bold text-base shadow-lg",
                        isOpen ? "bg-emerald-500 text-white" : "bg-white/10 text-slate-400"
                    )}>
                        {index + 1}
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white mb-1">{lesson.title}</h3>
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                            <span className="flex items-center gap-1"><Clock size={12} /> {lesson.duration}</span>
                            <span className="w-1 h-1 rounded-full bg-slate-600" />
                            <span>{lesson.objectives.length} Objectives</span>
                        </div>
                    </div>
                </div>
                {isOpen ? <ChevronUp className="text-emerald-400" /> : <ChevronDown className="text-slate-500" />}
            </button>

            {isOpen && (
                <div className="p-6 md:p-8 border-t border-white/10 space-y-10 animate-fade-in">

                    {/* Objectives */}
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-5">
                        <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
                            <CheckCircle size={14} /> Lesson Objectives
                        </h4>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {lesson.objectives.map((obj, i) => (
                                <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                                    <span className="mt-1.5 w-1 h-1 rounded-full bg-emerald-500 shrink-0" />
                                    {obj}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Dialogue Section */}
                    {lesson.dialogue && lesson.dialogue.length > 0 && (
                        <div className="mb-10 animate-in slide-in-from-bottom-4 duration-500 delay-100">
                            <h4 className="flex items-center gap-2 text-lg font-bold text-white mb-5 pb-2 border-b border-white/10">
                                <MessageCircle className="text-sky-400" size={20} />
                                Phase 1: Immersion
                            </h4>
                            <div className="space-y-4 bg-white/5 rounded-xl p-6 border border-white/10">
                                {lesson.dialogue.map((line, dIdx) => (
                                    <div key={dIdx} className="flex gap-4">
                                        <div className="flex-shrink-0 flex flex-col items-center w-12">
                                            <div className="w-8 h-8 rounded-full bg-sky-500/20 flex items-center justify-center text-sky-400 font-bold text-xs mb-1">
                                                {line.speaker.substring(0, 2).toUpperCase()}
                                            </div>
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-baseline justify-between">
                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{line.speaker}</span>
                                                {line.toneNote && (
                                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                                        {line.toneNote}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-lg font-medium text-slate-200 leading-relaxed">{line.nativeText}</p>
                                            <p className="text-sm text-slate-500 italic">{line.translation}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Vocabulary */}
                    <section>
                        <h4 className="flex items-center gap-2 text-lg font-bold text-white mb-5 pb-2 border-b border-white/10">
                            <Book className="text-blue-400" size={20} /> Phase 2: Deconstruction
                        </h4>
                        <div className="grid grid-cols-1 gap-4">
                            {lesson.vocabulary.map((vocab, i) => (
                                <div key={i} className="bg-white/5 rounded-xl p-5 hover:bg-white/10 transition-colors border border-white/5 hover:border-white/10">
                                    <div className="flex flex-col md:flex-row md:items-start gap-6">
                                        <div className="flex-1">
                                            <div className="flex items-baseline gap-3 mb-1">
                                                <span className="text-xl font-bold text-blue-300">{vocab.term}</span>
                                                <span className="text-xs font-mono text-slate-400 bg-black/30 px-2 py-0.5 rounded border border-white/5">
                                                    {vocab.pronunciation}
                                                </span>
                                            </div>
                                            <p className="text-lg text-white mb-3">{vocab.translation}</p>

                                            {/* Mnemonic Hook */}
                                            {vocab.mnemonic && (
                                                <div className="mb-3 px-3 py-2 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm flex gap-3 items-start">
                                                    <Sparkles size={16} className="mt-0.5 shrink-0 text-purple-400" />
                                                    <div>
                                                        <span className="font-bold text-purple-400 block text-xs uppercase mb-0.5">Memory Hack</span>
                                                        {vocab.mnemonic}
                                                    </div>
                                                </div>
                                            )}

                                            <p className="text-sm text-amber-400/90 bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
                                                <span className="font-bold flex items-center gap-1.5 mb-1 text-xs uppercase tracking-wide opacity-75">
                                                    <Brain size={10} /> Context
                                                </span>
                                                {vocab.contextNotes}
                                            </p>
                                        </div>
                                        <div className="flex-1 bg-black/20 p-4 rounded-xl border border-white/5 text-sm">
                                            <p className="text-slate-300 italic mb-2">"{vocab.exampleSentence}"</p>
                                            <p className="text-slate-500">{vocab.exampleTranslation}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Grammar */}
                    <section>
                        <h4 className="flex items-center gap-2 text-lg font-bold text-white mb-5 pb-2 border-b border-white/10">
                            <Brain className="text-purple-400" size={20} /> Grammar Lab
                        </h4>
                        <div className="space-y-6">
                            {lesson.grammarPoints.map((gp, i) => (
                                <div key={i} className="pl-4 border-l-2 border-purple-500/50">
                                    <h5 className="font-bold text-white text-lg mb-3">{gp.concept}</h5>

                                    <div className="bg-[#0a0c14] border border-white/10 p-3 rounded-lg font-mono text-sm text-purple-200 mb-4 inline-block">
                                        {gp.structure}
                                    </div>

                                    <p className="text-slate-300 leading-relaxed mb-4">{gp.explanation}</p>

                                    <div className="bg-red-500/10 text-red-300 p-3 rounded-lg text-sm mb-4 border border-red-500/20">
                                        <strong className="flex items-center gap-2 mb-1 text-xs uppercase tracking-wide opacity-80">
                                            <AlertTriangle size={12} /> Common Mistake
                                        </strong>
                                        {gp.commonMistakes}
                                    </div>

                                    <ul className="space-y-2">
                                        {gp.examples.map((ex, exIdx) => (
                                            <li key={exIdx} className="text-slate-400 text-sm flex items-start gap-2">
                                                <span className="mt-1.5 w-1 h-1 rounded-full bg-purple-500 shrink-0" />
                                                {ex}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Practical Task & Culture */}
                    <div className="grid md:grid-cols-2 gap-6 mb-10">
                        {lesson.practicalTask && (
                            <div className="rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 p-6 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <MapPin size={64} />
                                </div>
                                <h4 className="flex items-center gap-2 text-emerald-400 font-bold mb-3">
                                    <MapPin size={20} /> Practical Mission
                                </h4>
                                <p className="text-slate-300 relative z-10 leading-relaxed">
                                    {lesson.practicalTask}
                                </p>
                            </div>
                        )}

                        {lesson.culturalInsight && (
                            <div className="rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 p-6 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <Globe size={80} />
                                </div>
                                <h4 className="font-bold text-indigo-300 mb-2 flex items-center gap-2 relative z-10">
                                    <Globe size={18} /> Cultural Insight
                                </h4>
                                <p className="text-indigo-100/80 text-sm leading-relaxed relative z-10">
                                    {lesson.culturalInsight}
                                </p>
                            </div>
                        )}
                    </div>


                    {/* Quiz */}
                    <section>
                        <h4 className="flex items-center gap-2 text-lg font-bold text-white mb-5 pb-2 border-b border-white/10">
                            <HelpCircle className="text-emerald-400" size={20} /> Quick Check
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {lesson.quiz.map((q, i) => (
                                <QuizCard key={i} question={q} />
                            ))}
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
};

const QuizCard: React.FC<{ question: LessonQuiz }> = ({ question }) => {
    const [selected, setSelected] = useState<number | null>(null);
    const isCorrect = selected === question.correctIndex;

    return (
        <div className="bg-white/5 p-5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
            <p className="font-medium text-white mb-4">{question.question}</p>
            <div className="space-y-2">
                {question.options.map((opt, i) => {
                    let stateClass = "bg-white/5 border-transparent text-slate-300 hover:bg-white/10";
                    if (selected !== null) {
                        if (i === question.correctIndex) stateClass = "bg-emerald-500/20 border-emerald-500/50 text-emerald-300";
                        else if (selected === i) stateClass = "bg-red-500/20 border-red-500/50 text-red-300";
                        else stateClass = "bg-black/20 text-slate-600";
                    }

                    return (
                        <button
                            key={i}
                            onClick={() => setSelected(i)}
                            disabled={selected !== null}
                            className={clsx(
                                "w-full text-left p-3 rounded-lg text-sm transition-all border",
                                stateClass
                            )}
                        >
                            {opt}
                        </button>
                    );
                })}
            </div>
            {selected !== null && (
                <div className={clsx(
                    "mt-4 text-xs p-3 rounded-lg border",
                    isCorrect ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" : "bg-red-500/10 border-red-500/20 text-red-300"
                )}>
                    <strong>{isCorrect ? 'Correct!' : 'Incorrect.'}</strong> {question.explanation}
                </div>
            )}
        </div>
    );
};

export default LessonModuleView;
