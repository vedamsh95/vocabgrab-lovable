
import React from 'react';
import { BarChart3, Award, BookOpen, Speaker } from 'lucide-react';
import type { FeedbackResult, AudioStatus, WordMetric } from './types';

interface AnalysisPanelProps {
    status: AudioStatus;
    feedback: FeedbackResult | null;
    selectedWord: WordMetric | null;
    setSelectedWord: (w: WordMetric | null) => void;
    playSingleWord: (text: string) => void;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
    status,
    feedback,
    selectedWord,
    setSelectedWord,
    playSingleWord
}) => {

    const getWordColor = (status: string, score: number) => {
        if (status === 'omitted') return 'text-slate-600 line-through decoration-red-500 decoration-2';
        if (status === 'distorted' || score < 80) return 'text-red-400 border-b-2 border-red-500/30';
        if (score < 95) return 'text-yellow-400 border-b-2 border-yellow-500/30';
        return 'text-emerald-400';
    };

    return (
        <div className="flex flex-col gap-6 w-full h-full glass-panel rounded-3xl border border-white/10 overflow-hidden bg-black/20">
            <div className="p-4 border-b border-white/5 flex items-center gap-2 bg-white/5 shrink-0">
                <BarChart3 size={18} className="text-emerald-400" />
                <h2 className="font-bold text-white text-sm uppercase tracking-wider">Analysis</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {status === 'ANALYZING' && (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-4 animate-pulse">
                        <div className="w-12 h-12 rounded-full border-2 border-slate-800 border-t-emerald-500 animate-spin"></div>
                        <p className="text-sm font-medium">Analyzing...</p>
                    </div>
                )}

                {!feedback && status !== 'ANALYZING' && (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-600 gap-3 text-center opacity-50">
                        <BarChart3 className="w-12 h-12 opacity-20" />
                        <p className="text-xs leading-relaxed">Record your voice to receive detailed<br />AI pronunciation metrics.</p>
                    </div>
                )}

                {feedback && status === 'IDLE' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-20">

                        {/* Score Card */}
                        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 relative overflow-hidden shrink-0">
                            <div className={`absolute top-0 right-0 p-20 rounded-full blur-3xl opacity-10 ${feedback.score >= 80 ? 'bg-emerald-500' : feedback.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                            <div className="relative z-10 text-center">
                                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Score</span>
                                <div className={`text-6xl font-black antialiased my-2 ${feedback.score >= 90 ? 'text-emerald-400' : feedback.score >= 70 ? 'text-yellow-400' : 'text-red-400'}`}>
                                    {feedback.score}
                                </div>
                                <div className="flex justify-center">
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-slate-950/50 px-3 py-1 rounded-full border border-slate-800/50">
                                        <Award className="w-3 h-3" />
                                        {feedback.score >= 90 ? 'NATIVE-LIKE' : feedback.score >= 75 ? 'FLUENT' : 'DEVELOPING'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Word Breakdown */}
                        <div>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <BookOpen className="w-3.5 h-3.5" /> Word Level
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {feedback.wordBreakdown?.map((wb, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedWord(wb)}
                                        className={`px-2 py-1 text-xs rounded-lg border transition-all ${selectedWord === wb
                                            ? 'bg-slate-800 border-slate-500 ring-1 ring-slate-500 text-white shadow-md'
                                            : 'bg-slate-900 border-slate-800 hover:border-slate-600 text-slate-300'
                                            }`}
                                    >
                                        <span className={`${getWordColor(wb.status, wb.score)}`}>{wb.word}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Selected Word Detail */}
                        {selectedWord && (
                            <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800 animate-in fade-in zoom-in-95 duration-200">
                                <div className="flex justify-between items-center mb-3">
                                    <div className="text-lg font-bold text-white">"{selectedWord.word}"</div>
                                    <button
                                        onClick={() => playSingleWord(selectedWord.word)}
                                        className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-full text-emerald-400 transition-colors border border-emerald-500/20"
                                    >
                                        <Speaker className="w-3.5 h-3.5" />
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-2 mb-3">
                                    <div className="bg-slate-950 p-2 rounded border border-slate-800/50">
                                        <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Expected</div>
                                        <div className="font-mono text-xs text-emerald-400">/{selectedWord.targetIpa || '...'}/</div>
                                    </div>
                                    <div className="bg-slate-950 p-2 rounded border border-slate-800/50 relative">
                                        <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Detected</div>
                                        <div className="font-mono text-xs text-white">/{selectedWord.ipa || '...'}/</div>
                                        {selectedWord.spokenWord && selectedWord.spokenWord.toLowerCase() !== selectedWord.word.toLowerCase() && (
                                            <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse" title="Mismatch"></div>
                                        )}
                                    </div>
                                </div>
                                {selectedWord.suggestion && (
                                    <div className="text-xs text-slate-400 bg-slate-800/30 p-2 rounded border border-slate-800/50 italic">
                                        {selectedWord.suggestion}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Coach Feedback */}
                        <div className="pt-4 border-t border-slate-800">
                            <div className="bg-slate-900 rounded-xl p-4 border border-slate-800/80">
                                <p className="text-sm text-slate-300 leading-relaxed font-medium">"{feedback.feedback}"</p>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
};

export default AnalysisPanel;
