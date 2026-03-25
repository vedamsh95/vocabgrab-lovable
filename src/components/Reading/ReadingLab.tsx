import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import {
  Bot,
  Send,
  CheckCircle,
  Brain,
  Sparkles,
  ChevronRight,
  Lightbulb,
  BarChart3,
  Target,
} from 'lucide-react';
import type { ReadingContent } from '../../types/schema';

interface ReadingLabProps {
  content: ReadingContent;
  targetLanguage: string;
  onAllQuizzesResolved: () => void;
}

interface ChatMessage {
  role: 'tutor' | 'user';
  text: string;
  isLoading?: boolean;
  understandingScore?: number;
  grammarScore?: number;
}

interface ChatState {
  messages: ChatMessage[];
  resolved: boolean;
  score?: number;
}

const QUESTION_TYPE_META: Record<
  string,
  { label: string; icon: React.ReactNode; badgeClass: string }
> = {
  factual: {
    label: 'Factual',
    icon: <CheckCircle size={12} />,
    badgeClass: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  },
  inferential: {
    label: 'Inferential',
    icon: <Brain size={12} />,
    badgeClass: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
  },
  linguistic: {
    label: 'Linguistic',
    icon: <Sparkles size={12} />,
    badgeClass: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
  },
  predictive: {
    label: 'Predictive',
    icon: <ChevronRight size={12} />,
    badgeClass: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
  },
  personal: {
    label: 'Personal',
    icon: <Sparkles size={12} />,
    badgeClass: 'text-pink-500 bg-pink-500/10 border-pink-500/20',
  },
};

export const ReadingLab: React.FC<ReadingLabProps> = ({ content }) => {
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [chatStates, setChatStates] = useState<Record<number, ChatState>>({});
  const [userInput, setUserInput] = useState('');
  const [isEvaluatorLoading, setIsEvaluatorLoading] = useState(false);
  const [showHints, setShowHints] = useState<Record<number, boolean>>({});
  const [viewMode, setViewMode] = useState<'quiz' | 'results'>('quiz');
  const [isEvaluatingOverall] = useState(false);

  const comprehensionQuestions = content.comprehensionQuestions || [];
  const currentQ = comprehensionQuestions[activeQIdx];
  const currentState = chatStates[activeQIdx] || {
    messages: [
      {
        role: 'tutor',
        text: currentQ?.question || 'Discuss your understanding with me.',
      },
    ],
    resolved: false,
  };

  const completedTrials = content.readingProgress?.length || 0;
  const previousProgress = content.readingProgress || [];

  const handleSendMessage = async () => {
    if (!userInput.trim() || isEvaluatorLoading || currentState.resolved) return;

    const userMsg = userInput.trim();
    setUserInput('');
    setIsEvaluatorLoading(true);

    // Update local chat state
    const updatedMessages = [
      ...currentState.messages,
      { role: 'user', text: userMsg } as ChatMessage,
    ];
    setChatStates((prev) => ({
      ...prev,
      [activeQIdx]: { ...currentState, messages: updatedMessages },
    }));

    // Mock AI Response for now - In real app, call AI API here
    setTimeout(() => {
      const tutorResponse: ChatMessage = {
        role: 'tutor',
        text: 'Excellent observation! Your understanding of the nuance is deepening.',
        understandingScore: 85,
        grammarScore: 90,
      };

      setChatStates((prev) => ({
        ...prev,
        [activeQIdx]: {
          messages: [...updatedMessages, tutorResponse],
          resolved: true,
        },
      }));
      setIsEvaluatorLoading(false);
    }, 1000);
  };

  const renderFeedback = (text: string) => {
    return text; // Placeholder for formatting
  };

  const [showDashboard, setShowDashboard] = useState(false);

  // --- Logic: Dashboard Stats ---
  const allProgress = content.readingProgress || [];
  const latestProgress = allProgress[allProgress.length - 1];

  const renderDashboard = () => (
    <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-bg-base">
      {/* Latest Summary Card */}
      {latestProgress ? (
        <div className="bg-bg-surface border border-border-default rounded-3xl p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Brain size={120} />
          </div>

          <div className="relative space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-black text-text-muted uppercase tracking-[0.2em] mb-1">
                  Latest Performance
                </h4>
                <p className="text-xs text-text-muted">
                  Completed on {new Date(latestProgress.completionDate || '').toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
                <Target size={12} className="text-primary" />
                <span className="text-[10px] font-black text-primary uppercase">
                  {latestProgress.overallScore}% Overall
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-bg-elevated/50 p-4 rounded-2xl border border-border-subtle">
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-2">
                  Understanding
                </p>
                <p className="text-3xl font-black text-emerald-500">
                  {latestProgress.overallScore || 0}%
                </p>
              </div>
              <div className="bg-bg-elevated/50 p-4 rounded-2xl border border-border-subtle">
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-2">
                  Grammar Logic
                </p>
                <p className="text-3xl font-black text-primary">
                  {latestProgress.overallScore || 0}%
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center space-y-4 opacity-50">
          <Brain size={48} className="mx-auto text-text-muted" />
          <p className="text-sm font-bold text-text-muted">No quiz data available yet.</p>
        </div>
      )}

      {/* History List */}
      <div className="space-y-4">
        <h4 className="text-xs font-black text-text-primary uppercase tracking-[0.15em] px-1">
          Attempt History
        </h4>
        <div className="space-y-3">
          {[...allProgress].reverse().map((entry, idx) => (
            <div
              key={idx}
              className="bg-bg-surface/50 border border-border-subtle rounded-2xl p-4 flex items-center justify-between hover:bg-bg-surface transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-bg-elevated flex items-center justify-center text-text-muted font-black text-xs">
                  #{allProgress.length - idx}
                </div>
                <div>
                  <p className="text-sm font-bold text-text-primary">
                    {new Date(entry.completionDate || '').toLocaleDateString()}
                  </p>
                  <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold">
                    Comprehensive Review
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-black text-primary">{entry.overallScore}%</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[9px] font-bold text-text-muted uppercase">Resolved</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col bg-bg-base overflow-hidden">
      {/* Header */}
      <div className="shrink-0 px-4 py-3 border-b border-border-default bg-bg-surface/50 backdrop-blur-md flex items-center justify-between z-10">
        <h3 className="text-sm font-black text-text-primary flex items-center gap-2">
          {showDashboard ? (
            <>
              <BarChart3 size={16} className="text-primary" />
              Performance Dashboard
            </>
          ) : isEvaluatingOverall ? (
            <span className="flex items-center gap-2 text-primary animate-pulse">
              <Brain size={16} /> Evaluating...
            </span>
          ) : viewMode === 'results' ? (
            <>
              <BarChart3 size={16} className="text-primary" />
              Quiz Results
            </>
          ) : (
            <>
              <Brain size={16} className="text-primary" />
              Check Understanding
            </>
          )}
        </h3>

        <div className="flex items-center gap-2">
          {completedTrials > 0 && (
            <button
              onClick={() => {
                setShowDashboard(!showDashboard);
                if (viewMode === 'results') setViewMode('quiz');
              }}
              className={clsx(
                'px-3 py-1.5 border rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm active:scale-95',
                showDashboard
                  ? 'bg-primary text-white border-primary'
                  : 'bg-bg-surface border-border-default text-text-muted hover:text-primary',
              )}
            >
              {showDashboard ? 'Back to Quiz' : 'Overall Progress'}
            </button>
          )}

          {completedTrials > 0 && !showDashboard && (
            <button
              onClick={() => setViewMode((v) => (v === 'quiz' ? 'results' : 'quiz'))}
              className="px-3 py-1.5 bg-bg-surface border border-border-default rounded-xl text-[10px] font-black uppercase tracking-wider text-text-muted hover:text-primary transition-all shadow-sm active:scale-95"
            >
              {viewMode === 'quiz' ? 'Past Results' : 'Take Quiz'}
            </button>
          )}
        </div>
      </div>

      {/* Body Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {showDashboard ? (
          renderDashboard()
        ) : viewMode === 'results' ? (
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Results UI */}
            {previousProgress.map((trial, idx) => (
              <div
                key={idx}
                className="bg-bg-elevated p-6 rounded-3xl border border-border-default shadow-sm border-l-4 border-l-primary"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-text-primary">Attempt {idx + 1}</h4>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-1">
                      {new Date(trial.completionDate || '').toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-2xl font-black text-primary">{trial.overallScore}%</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Question Tabs */}
            <div className="px-4 py-3 flex flex-col gap-3 shrink-0 border-b border-border-subtle bg-bg-surface/30">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">
                  Questions
                </span>
                <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                  {Object.values(chatStates).filter((s) => s.resolved).length} /{' '}
                  {comprehensionQuestions.length} Resolved
                </span>
              </div>
              <div className="flex gap-2 justify-center">
                {comprehensionQuestions.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveQIdx(i)}
                    className={clsx(
                      'flex-1 h-10 rounded-xl text-[11px] font-black border-2 flex items-center justify-center gap-1.5 transition-all active:scale-95',
                      activeQIdx === i
                        ? 'border-primary bg-primary text-white shadow-lg shadow-primary/20'
                        : chatStates[i]?.resolved
                          ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-500'
                          : 'border-border-default bg-bg-surface text-text-muted hover:border-primary/30',
                    )}
                  >
                    {chatStates[i]?.resolved ? <CheckCircle size={14} /> : `Q${i + 1}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Meta Row */}
              <div className="px-4 pt-4 pb-2 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  {(() => {
                    const meta = currentQ
                      ? QUESTION_TYPE_META[currentQ.type]
                      : QUESTION_TYPE_META.factual;
                    return (
                      <span
                        className={clsx(
                          'flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border',
                          meta.badgeClass,
                        )}
                      >
                        {meta.icon} {meta.label}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Hint Toggle */}
              {currentQ?.context && (
                <div className="px-4 pb-2 shrink-0">
                  <AnimatePresence mode="wait">
                    {showHints[activeQIdx] ? (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-primary/5 border-l-2 border-primary/30 p-3 rounded-r-xl relative group"
                      >
                        <p className="text-xs text-text-muted italic leading-relaxed">
                          "{currentQ.context}"
                        </p>
                        <button
                          onClick={() => setShowHints((prev) => ({ ...prev, [activeQIdx]: false }))}
                          className="mt-2 flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest bg-bg-surface border border-border-default text-text-muted hover:text-primary transition-all shadow-sm"
                        >
                          <Lightbulb size={10} /> Hide Hint
                        </button>
                      </motion.div>
                    ) : (
                      <button
                        onClick={() => setShowHints((prev) => ({ ...prev, [activeQIdx]: true }))}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest bg-bg-elevated border border-border-default text-text-muted hover:text-primary transition-all"
                      >
                        <Lightbulb size={12} /> Show Hint
                      </button>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 scroll-smooth">
                {/* Overall Summary Card (only if almost all questions are resolved) */}
                {Object.values(chatStates).filter((s) => s.resolved).length ===
                  comprehensionQuestions.length &&
                  comprehensionQuestions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-primary/5 border border-primary/20 rounded-[32px] p-6 mb-8 shadow-sm"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-primary/10 rounded-xl text-primary">
                          <Sparkles size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-text-primary">Performance Summary</h4>
                          <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">
                            All Questions Evaluated
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-bg-surface p-4 rounded-2xl border border-border-default">
                          <div className="text-2xl font-black text-primary mb-1">
                            {Math.round(
                              Object.values(chatStates).reduce(
                                (acc, s) =>
                                  acc +
                                  (s.messages.find((m) => m.understandingScore !== undefined)
                                    ?.understandingScore || 0),
                                0,
                              ) / comprehensionQuestions.length,
                            )}
                            %
                          </div>
                          <div className="text-[9px] font-black uppercase tracking-widest text-text-muted">
                            Avg Understanding
                          </div>
                        </div>
                        <div className="bg-bg-surface p-4 rounded-2xl border border-border-default">
                          <div className="text-2xl font-black text-emerald-500 mb-1">
                            {Math.round(
                              Object.values(chatStates).reduce(
                                (acc, s) =>
                                  acc +
                                  (s.messages.find((m) => m.grammarScore !== undefined)
                                    ?.grammarScore || 0),
                                0,
                              ) / comprehensionQuestions.length,
                            )}
                            %
                          </div>
                          <div className="text-[9px] font-black uppercase tracking-widest text-text-muted">
                            Avg Grammar
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                {currentState.messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={clsx(
                      'flex gap-3',
                      msg.role === 'user' ? 'justify-end' : 'justify-start',
                    )}
                  >
                    {msg.role === 'tutor' && (
                      <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                        <Bot size={16} className="text-primary" />
                      </div>
                    )}
                    <div
                      className={clsx(
                        'max-w-[85%] flex flex-col gap-1.5',
                        msg.role === 'user' ? 'items-end' : 'items-start',
                      )}
                    >
                      <div
                        className={clsx(
                          'px-4 py-3 rounded-[20px] text-[15px] leading-relaxed shadow-sm transition-all',
                          msg.role === 'user'
                            ? 'bg-primary text-white rounded-tr-sm'
                            : 'bg-bg-elevated border border-border-default text-text-primary rounded-tl-sm',
                        )}
                      >
                        {msg.isLoading ? (
                          <div className="flex gap-1.5 py-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-text-muted/40 animate-bounce" />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-text-muted/40 animate-bounce"
                              style={{ animationDelay: '150ms' }}
                            />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-text-muted/40 animate-bounce"
                              style={{ animationDelay: '300ms' }}
                            />
                          </div>
                        ) : (
                          <p>{renderFeedback(msg.text)}</p>
                        )}
                      </div>

                      {msg.role === 'tutor' && msg.understandingScore !== undefined && (
                        <div className="flex gap-2 px-1">
                          <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                            Understanding: {msg.understandingScore}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Input Area */}
              <div className="shrink-0 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-border-default bg-bg-surface/80 backdrop-blur-lg">
                <div className="relative max-w-2xl mx-auto flex items-end gap-2">
                  <div className="flex-1 relative">
                    <textarea
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder="Share your thoughts..."
                      className="w-full bg-bg-elevated border border-border-default rounded-[24px] pl-5 pr-14 py-3.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all shadow-inner leading-relaxed min-h-[54px] max-h-32 resize-none"
                      rows={1}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!userInput.trim() || isEvaluatorLoading || currentState.resolved}
                      className={clsx(
                        'absolute right-1.5 bottom-1.5 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-lg shadow-primary/20',
                        userInput.trim() && !isEvaluatorLoading && !currentState.resolved
                          ? 'bg-primary text-white scale-100 active:scale-90'
                          : 'bg-bg-surface text-text-muted scale-95 opacity-50',
                      )}
                    >
                      {isEvaluatorLoading ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Send size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
