import React, { useState, useRef, useEffect } from 'react';
import {
  Brain,
  CheckCircle,
  BookOpen,
  Lightbulb,
  Languages,
  Sparkles,
  User2,
  ChevronRight,
  ChevronLeft,
  Send,
  Loader2,
  Bot,
  User,
  RefreshCw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import type { ReadingContent, ComprehensionQuestion } from '../../types/schema';
import { userService } from '../../lib/userService';
import { saveReadingProgress, saveInProgressQuiz } from '../../lib/storage';

interface ReadingLabProps {
  content: ReadingContent;
  targetLanguage: string;
  onAllQuizzesResolved?: (completed: boolean) => void;
}

interface ChatMessage {
  role: 'tutor' | 'user';
  text: string;
  isCorrect?: boolean | null;
  understandingScore?: number;
  grammarScore?: number;
  fullSentence?: string | null;
  correction?: string | null;
  isLoading?: boolean;
}

// Polyfill for findLastIndex (not available in older TS targets)
function findLastIndex<T>(arr: T[], predicate: (item: T) => boolean): number {
  for (let i = arr.length - 1; i >= 0; i--) {
    if (predicate(arr[i])) return i;
  }
  return -1;
}

interface QuestionChatState {
  messages: ChatMessage[];
  input: string;
  resolved: boolean; // true when needsRetry is false
  attemptCount: number;
}

const QUESTION_TYPE_META: Record<
  ComprehensionQuestion['type'],
  { label: string; icon: React.ReactNode; badgeClass: string }
> = {
  factual: {
    label: 'Factual',
    icon: <BookOpen size={12} />,
    badgeClass: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  },
  inferential: {
    label: 'Inferential',
    icon: <Lightbulb size={12} />,
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  linguistic: {
    label: 'Linguistic',
    icon: <Languages size={12} />,
    badgeClass: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  },
  predictive: {
    label: 'Predictive',
    icon: <Sparkles size={12} />,
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  personal: {
    label: 'Personal',
    icon: <User2 size={12} />,
    badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  },
};

const defaultChatState = (q: ComprehensionQuestion): QuestionChatState => ({
  messages: [
    {
      role: 'tutor',
      text: q.question,
    },
  ],
  input: '',
  resolved: false,
  attemptCount: 0,
});

// Simple markdown bold renderer: **text** → <strong>text</strong>
function renderFeedback(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export const ReadingLab: React.FC<ReadingLabProps> = ({
  content,
  targetLanguage,
  onAllQuizzesResolved,
}) => {
  const previousProgress = Array.isArray(content.readingProgress) ? content.readingProgress : (content.readingProgress ? [content.readingProgress] : []);
  const completedTrials = previousProgress.length;

  const [activeQIdx, setActiveQIdx] = useState(0);
  const [chatStates, setChatStates] = useState<Record<number, QuestionChatState>>(() => {
    if (content.inProgressQuiz) return content.inProgressQuiz as Record<number, QuestionChatState>;
    return {};
  });
  const [nativeLanguage, setNativeLanguage] = useState<string>('English');
  const [userId, setUserId] = useState<string | null>(null);
  const [overallEvaluation, setOverallEvaluation] = useState<{ overallScore: number; feedback: string } | null>(null);
  const [isEvaluatingOverall, setIsEvaluatingOverall] = useState(false);
  const [viewMode, setViewMode] = useState<'quiz' | 'results'>(
    completedTrials > 0 && Object.keys(content.inProgressQuiz || {}).length === 0 ? 'results' : 'quiz'
  );
  const chatEndRef = useRef<HTMLDivElement>(null);

  const comprehensionQuestions: ComprehensionQuestion[] = content.comprehensionQuestions || [];

  // Load native language from profile
  useEffect(() => {
    userService.getProfile().then((profile) => {
      if (profile?.nativeLanguage) {
        setNativeLanguage(profile.nativeLanguage);
      }
      if (profile?.id) {
        setUserId(profile.id);
      }
    });
  }, []);

  // Save mid-session state instantly
  useEffect(() => {
    if (userId && Object.keys(chatStates).length > 0) {
      const resolvedCount = Object.values(chatStates).filter((s) => s.resolved).length;
      if (resolvedCount < comprehensionQuestions.length) {
         saveInProgressQuiz(content.id, userId, chatStates);
      }
    }
  }, [chatStates, userId, content.id, comprehensionQuestions.length]);

  // Auto-scroll when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatStates, activeQIdx]);

  const resolvedCount = Object.values(chatStates).filter((s) => s.resolved).length;

  // Track completion and fetch overall evaluation
  useEffect(() => {
    if (comprehensionQuestions.length > 0) {
      const isComplete = resolvedCount === comprehensionQuestions.length;
      if (onAllQuizzesResolved) onAllQuizzesResolved(isComplete);

      if (isComplete && !overallEvaluation && !isEvaluatingOverall) {
        const fetchEvaluation = async () => {
          setIsEvaluatingOverall(true);
          try {
            const { supabase } = await import('../../lib/auth');
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.access_token) return;

            const userScores = comprehensionQuestions.map((q, i) => {
              const state = chatStates[i];
              if (!state) return { id: q.id, understandingScore: 0, grammarScore: 0, attempts: 0 };
              const tutorMsgs = state.messages.filter((m) => m.role === 'tutor');
              const bestUnderstanding = tutorMsgs.length > 0 ? Math.max(...tutorMsgs.map(m => m.understandingScore || 0)) : 0;
              const bestGrammar = tutorMsgs.length > 0 ? Math.max(...tutorMsgs.map(m => m.grammarScore || 0)) : 0;

              return {
                id: q.id,
                understandingScore: bestUnderstanding,
                grammarScore: bestGrammar,
                attempts: state.attemptCount,
              };
            });

            const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
            const response = await fetch(`${supabaseUrl}/functions/v1/generate-ai`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({
                type: 'reading_overall_evaluation',
                userScores,
                targetLanguage: content.targetLanguage || targetLanguage,
                nativeLanguage: nativeLanguage,
                cefrLevel: content.metadata?.cefrLevel || 'B1',
              }),
            });

            if (response.ok) {
              const data = await response.json();
              setOverallEvaluation(data);

              const progress = {
                overallScore: data.overallScore,
                completionDate: new Date().toISOString(),
                questionScores: userScores.map(score => ({
                  questionId: score.id,
                  understandingScore: score.understandingScore,
                  grammarScore: score.grammarScore,
                  attempts: score.attempts
                }))
              };
              const newProgressArray = [...previousProgress, progress];
              saveReadingProgress(content.id, session.user.id, newProgressArray as any);
              saveInProgressQuiz(content.id, session.user.id, undefined);
            }
          } catch (e) {
            console.error('Failed to fetch overall evaluation:', e);
          } finally {
            setIsEvaluatingOverall(false);
          }
        };
        fetchEvaluation();
      }
    }
  }, [resolvedCount, comprehensionQuestions.length, chatStates, overallEvaluation, isEvaluatingOverall]);

  // Initialize chat state when switching to a question
  const getState = (idx: number): QuestionChatState => {
    const q = comprehensionQuestions[idx];
    if (!q) return { messages: [], input: '', resolved: false, attemptCount: 0 };
    return chatStates[idx] ?? defaultChatState(q);
  };

  const updateState = (idx: number, updater: (prev: QuestionChatState) => QuestionChatState) => {
    setChatStates((prev) => {
      const current = prev[idx] ?? defaultChatState(comprehensionQuestions[idx]);
      return { ...prev, [idx]: updater(current) };
    });
  };

  const handleSend = async (idx: number) => {
    const q = comprehensionQuestions[idx];
    const state = getState(idx);
    if (!state.input.trim() || state.resolved) return;
    const userInput = state.input.trim();

    // Add user message + loading tutor message
    updateState(idx, (prev) => ({
      ...prev,
      input: '',
      attemptCount: prev.attemptCount + 1,
      messages: [
        ...prev.messages,
        { role: 'user', text: userInput },
        { role: 'tutor', text: '', isLoading: true },
      ],
    }));

    try {
      const { supabase } = await import('../../lib/auth');
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error('Not authenticated');

      // Build smart context: summary + stripped story text + focus sentence
      // Avoids sending full content[] with all grammar metadata (very token-heavy)
      const storySummary = content.conversationContext?.summary || '';
      const rawStoryText = (content.content || [])
        .map((s) => s.sentence)
        .filter(Boolean)
        .join(' ');
      const storySnippet =
        rawStoryText.length > 800 ? rawStoryText.substring(0, 800) + '…' : rawStoryText;

      const richContext = [
        storySummary && `STORY SUMMARY: ${storySummary}`,
        storySnippet && `FULL STORY:\n${storySnippet}`,
        q.context && `FOCUS SENTENCE: "${q.context}"`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const response = await fetch(`${supabaseUrl}/functions/v1/generate-ai`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          type: 'question_evaluator',
          questionType: q.type,
          question: q.question,
          context: richContext || content.title,
          userAnswer: userInput,
          targetLanguage: content.targetLanguage || targetLanguage,
          nativeLanguage: nativeLanguage,
          cefrLevel: content.metadata?.cefrLevel || 'B1',
          attemptNumber: state.attemptCount + 1,
        }),
      });

      if (!response.ok) throw new Error('Evaluation failed');
      const data = await response.json();

      updateState(idx, (prev) => {
        const msgs = [...prev.messages];
        // Replace loading placeholder with actual response
        const loadingIdx = findLastIndex(
          msgs,
          (m: ChatMessage) => m.role === 'tutor' && !!m.isLoading,
        );
        let isResolvedOverride = data.needsRetry === false;
        
        // Force resolution if attempts >= 3
        if (prev.attemptCount >= 3) {
          isResolvedOverride = true;
        }

        if (loadingIdx !== -1) {
          msgs[loadingIdx] = {
            role: 'tutor',
            text: data.feedback || 'Good effort!',
            isCorrect: data.isCorrect ?? null,
            understandingScore: data.understandingScore,
            grammarScore: data.grammarScore,
            fullSentence: data.fullSentence || null,
            correction: data.correction || null,
            isLoading: false,
          };
        }
        return {
          ...prev,
          messages: msgs,
          resolved: isResolvedOverride,
        };
      });
    } catch {
      // Fallback response
      updateState(idx, (prev) => {
        const msgs = [...prev.messages];
        const loadingIdx = findLastIndex(
          msgs,
          (m: ChatMessage) => m.role === 'tutor' && !!m.isLoading,
        );
        if (loadingIdx !== -1) {
          msgs[loadingIdx] = {
            role: 'tutor',
            text:
              q.type === 'personal' || q.type === 'predictive'
                ? 'Great reflection! Try expressing it in a complete sentence for extra practice.'
                : `The answer relates to: "${q.correctAnswer}". Try expressing it as a full sentence in ${content.targetLanguage}!`,
            isCorrect: null,
            fullSentence: null,
            correction: null,
            isLoading: false,
          };
        }
        return { ...prev, messages: msgs };
      });
    }
  };

  const currentQ = comprehensionQuestions[activeQIdx];
  const currentState = getState(activeQIdx);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="w-full h-full flex flex-col bg-bg-surface backdrop-blur-xl lg:border-l border-border-default shrink-0 overflow-hidden shadow-2xl transition-all"
    >
      {/* Header */}
      <div className="p-5 border-b border-border-default bg-bg-elevated flex flex-row items-center justify-between shrink-0">
        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2 uppercase tracking-widest">
          {viewMode === 'results' ? <Sparkles size={16} className="text-primary" /> : <Brain size={16} className="text-primary" />}
          {viewMode === 'results' ? 'Quiz Results' : 'Comprehension Check'}
          {viewMode === 'quiz' && resolvedCount > 0 && (
            <span className="ml-2 px-1.5 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-bold">
              {resolvedCount}/{comprehensionQuestions.length}
            </span>
          )}
        </h3>
        
        {/* Toggle View Mode Button */}
        {completedTrials > 0 && (
          <button
            onClick={() => setViewMode(v => v === 'quiz' ? 'results' : 'quiz')}
            className="px-3 py-1.5 bg-bg-surface border border-border-default rounded-xl text-xs font-bold text-text-muted hover:text-primary transition-all shadow-sm"
          >
            {viewMode === 'quiz' ? 'View Past Results' : 'Back to Quiz'}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {viewMode === 'results' ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <h2 className="text-2xl font-black text-text-primary">Your History ({completedTrials}/2 Attempts)</h2>
            {previousProgress.map((trial, tIdx) => (
              <div key={tIdx} className="bg-bg-elevated p-5 rounded-2xl border border-border-default shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
                <h4 className="font-bold text-text-primary mb-2">Attempt {tIdx + 1}</h4>
                <div className="flex gap-4 mb-4">
                  <div className="text-3xl font-black text-primary drop-shadow-sm">{trial.overallScore}%</div>
                  <div className="text-xs text-text-muted mt-2">
                    {new Date(trial.completionDate || '').toLocaleString()}
                  </div>
                </div>
                {/* Question Breakdown */}
                <div className="space-y-2">
                   {trial.questionScores?.map((qs, qi) => (
                     <div key={qi} className="p-3 bg-bg-surface border border-border-subtle rounded-xl flex items-center justify-between">
                       <span className="text-xs font-bold text-text-muted">Q{qi + 1}</span>
                       <div className="flex gap-3 text-[10px] uppercase font-bold tracking-wider">
                         <span className={qs.understandingScore >= 80 ? "text-emerald-500" : qs.understandingScore >= 60 ? "text-warning" : "text-error"}>Und: {qs.understandingScore}%</span>
                         <span className={qs.grammarScore >= 80 ? "text-emerald-500" : qs.grammarScore >= 60 ? "text-warning" : "text-error"}>Grm: {qs.grammarScore}%</span>
                         <span className="text-text-muted">{qs.attempts} tr{qs.attempts === 1 ? 'y' : 'ies'}</span>
                       </div>
                     </div>
                   ))}
                </div>
              </div>
            ))}
            
            {completedTrials < 2 && (
              <button
                onClick={() => {
                  setChatStates({});
                  setActiveQIdx(0);
                  setOverallEvaluation(null);
                  setIsEvaluatingOverall(false);
                  setViewMode('quiz');
                }}
                className="w-full py-4 bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all mt-6"
              >
                <RefreshCw size={18} /> Take Quiz Again
              </button>
            )}
            {completedTrials >= 2 && (
              <div className="p-4 rounded-xl bg-bg-surface border border-border-default text-center text-text-muted text-sm font-medium">
                You have reached the maximum number of attempts (2) for this quiz.
              </div>
            )}
          </div>
        ) : comprehensionQuestions.length > 0 ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Question tabs */}
              <div className="px-4 py-3 flex gap-2 justify-center shrink-0 border-b border-border-subtle">
                {comprehensionQuestions.map((q, i) => {
                  const s = chatStates[i];
                  const resolved = s?.resolved ?? false;
                  const active = activeQIdx === i;
                  return (
                    <button
                      key={q.id || i}
                      onClick={() => setActiveQIdx(i)}
                      className={clsx(
                        'w-8 h-8 rounded-xl text-xs font-bold border-2 flex items-center justify-center transition-all',
                        active
                          ? 'border-primary bg-primary/20 text-primary scale-110'
                          : resolved
                            ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                            : s?.messages.length > 1
                              ? 'border-warning/40 bg-warning/10 text-warning'
                              : 'border-border-default bg-bg-elevated text-text-muted hover:border-primary/40',
                      )}
                      title={`Q${i + 1}: ${QUESTION_TYPE_META[q.type]?.label || q.type}`}
                    >
                      {resolved ? <CheckCircle size={13} /> : i + 1}
                    </button>
                  );
                })}
              </div>

              {/* Type badge row */}
              <AnimatePresence mode="wait">
                {currentQ && (
                  <motion.div
                    key={activeQIdx}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col overflow-hidden"
                  >
                    {/* Type badge */}
                    <div className="px-4 pt-3 pb-1 shrink-0 flex items-center gap-2">
                      {(() => {
                        const meta =
                          QUESTION_TYPE_META[currentQ.type] || QUESTION_TYPE_META.factual;
                        return (
                          <span
                            className={clsx(
                              'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wider',
                              meta.badgeClass,
                            )}
                          >
                            {meta.icon}
                            {meta.label}
                          </span>
                        );
                      })()}
                      {currentState.resolved && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                          <CheckCircle size={11} /> Done
                        </span>
                      )}
                    </div>

                    {/* Context quote if exists */}
                    {currentQ.context && (
                      <div className="px-4 pb-2 shrink-0">
                        <p className="text-xs text-text-muted italic leading-relaxed border-l-2 border-primary/30 pl-3">
                          "{currentQ.context}"
                        </p>
                      </div>
                    )}

                    {/* Chat messages */}
                    <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3">
                      {currentState.messages.map((msg, mi) => (
                        <div
                          key={mi}
                          className={clsx(
                            'flex gap-2',
                            msg.role === 'user' ? 'justify-end' : 'justify-start',
                          )}
                        >
                          {msg.role === 'tutor' && (
                            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                              <Bot size={14} className="text-primary" />
                            </div>
                          )}

                          <div
                            className={clsx(
                              'max-w-[85%] flex flex-col gap-2',
                              msg.role === 'user' ? 'items-end' : 'items-start',
                            )}
                          >
                            <div
                              className={clsx(
                                'px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed',
                                msg.role === 'user'
                                  ? 'bg-primary/20 text-text-primary rounded-tr-md'
                                  : mi === 0
                                    ? 'bg-bg-elevated border border-border-default text-text-primary font-semibold rounded-tl-md'
                                    : 'bg-bg-elevated border border-border-default text-text-primary rounded-tl-md',
                              )}
                            >
                              {msg.isLoading ? (
                                <div className="flex gap-1 py-0.5">
                                  <span
                                    className="w-2 h-2 rounded-full bg-text-muted/40 animate-bounce"
                                    style={{ animationDelay: '0ms' }}
                                  />
                                  <span
                                    className="w-2 h-2 rounded-full bg-text-muted/40 animate-bounce"
                                    style={{ animationDelay: '150ms' }}
                                  />
                                  <span
                                    className="w-2 h-2 rounded-full bg-text-muted/40 animate-bounce"
                                    style={{ animationDelay: '300ms' }}
                                  />
                                </div>
                              ) : (
                                <>
                                  <p>{renderFeedback(msg.text)}</p>
                                  {msg.role === 'tutor' && msg.understandingScore !== undefined && msg.grammarScore !== undefined && (
                                    <div className="flex gap-2 mt-3 pt-3 border-t border-border-default/50">
                                      <div className="flex flex-col flex-1 bg-bg-surface p-2 rounded-lg border border-border-subtle">
                                        <span className="text-[10px] uppercase text-text-muted font-bold tracking-wider mb-1">Understanding</span>
                                        <span className={clsx("text-lg font-bold", msg.understandingScore >= 80 ? "text-emerald-500" : msg.understandingScore >= 60 ? "text-warning" : "text-error")}>{msg.understandingScore}%</span>
                                      </div>
                                      <div className="flex flex-col flex-1 bg-bg-surface p-2 rounded-lg border border-border-subtle">
                                        <span className="text-[10px] uppercase text-text-muted font-bold tracking-wider mb-1">Grammar</span>
                                        <span className={clsx("text-lg font-bold", msg.grammarScore >= 80 ? "text-emerald-500" : msg.grammarScore >= 60 ? "text-warning" : "text-error")}>{msg.grammarScore}%</span>
                                      </div>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>

                            {/* Full sentence model (shown after tutor replies on non-first messages) */}
                            {msg.role === 'tutor' && msg.fullSentence && !msg.isLoading && (
                              <div className="px-3.5 py-2 bg-primary/8 border border-primary/20 rounded-xl rounded-tl-md">
                                <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">
                                  Model Answer
                                </p>
                                <p className="text-sm text-primary font-medium italic">
                                  {msg.fullSentence}
                                </p>
                              </div>
                            )}
                          </div>

                          {msg.role === 'user' && (
                            <div className="w-7 h-7 rounded-full bg-bg-elevated border border-border-default flex items-center justify-center shrink-0 mt-0.5">
                              <User size={13} className="text-text-muted" />
                            </div>
                          )}
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>

                    {/* Input */}
                    <div className="px-4 pb-4 pt-2 shrink-0 border-t border-border-subtle">
                      {currentState.resolved ? (
                        <div className="flex items-center justify-center gap-2 py-2 text-emerald-400 text-xs font-bold">
                          <CheckCircle size={14} />
                          Question complete! Move to the next one.
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={currentState.input}
                            onChange={(e) =>
                              updateState(activeQIdx, (prev) => ({
                                ...prev,
                                input: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => e.key === 'Enter' && handleSend(activeQIdx)}
                            placeholder={
                              currentState.attemptCount > 0
                                ? `Try again in ${content.targetLanguage}...`
                                : currentQ.type === 'personal' || currentQ.type === 'predictive'
                                  ? 'Share your thoughts...'
                                  : `Answer in ${content.targetLanguage}...`
                            }
                            className="flex-1 bg-bg-elevated border border-border-default rounded-xl px-3 py-2.5 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 placeholder:text-text-muted/40"
                            disabled={currentState.messages.some((m) => m.isLoading)}
                          />
                          <button
                            onClick={() => handleSend(activeQIdx)}
                            disabled={
                              !currentState.input.trim() ||
                              currentState.messages.some((m) => m.isLoading)
                            }
                            className="p-2.5 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-all disabled:opacity-40 shrink-0"
                          >
                            {currentState.messages.some((m) => m.isLoading) ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Send size={16} />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation */}
              <div className="px-4 pb-4 flex justify-between items-center shrink-0 border-t border-border-subtle pt-2">
                <button
                  onClick={() => setActiveQIdx((i) => Math.max(0, i - 1))}
                  disabled={activeQIdx === 0}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-text-muted hover:text-text-primary disabled:opacity-30 transition-all"
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <span className="text-[11px] text-text-muted font-medium">
                  {activeQIdx + 1} / {comprehensionQuestions.length}
                </span>
                <button
                  onClick={() =>
                    setActiveQIdx((i) => Math.min(comprehensionQuestions.length - 1, i + 1))
                  }
                  disabled={activeQIdx === comprehensionQuestions.length - 1}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-text-muted hover:text-text-primary disabled:opacity-30 transition-all"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>

              {/* Overall Evaluation (if done) */}
              <AnimatePresence>
                {resolvedCount === comprehensionQuestions.length && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-4 bg-bg-surface border-t border-border-default shrink-0"
                  >
                    <div className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-4 border border-primary/20">
                      <h4 className="flex items-center gap-2 text-sm font-bold text-primary mb-2 uppercase tracking-wide">
                        <Sparkles size={16} /> Phase Complete
                      </h4>
                      {isEvaluatingOverall ? (
                        <div className="flex items-center gap-2 text-text-muted text-xs">
                          <Loader2 size={14} className="animate-spin" /> Evaluating your performance...
                        </div>
                      ) : overallEvaluation ? (
                        <div className="flex items-center gap-4">
                          <div className="shrink-0 text-3xl font-black text-primary drop-shadow-sm">
                            {overallEvaluation.overallScore}<span className="text-xl">%</span>
                          </div>
                          <p className="text-sm font-medium text-text-primary leading-relaxed">
                            {overallEvaluation.feedback}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-text-muted">Error fetching evaluation.</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-text-muted p-8 text-center opacity-50">
              <Brain size={48} className="mb-4 opacity-20" />
              <p className="text-sm font-medium">No quiz questions yet.</p>
              <p className="text-xs mt-2">Regenerate a story to get comprehension questions.</p>
            </div>
          )}
      </div>
    </motion.div>
  );
};
