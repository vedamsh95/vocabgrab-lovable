import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  Upload,
  FileJson,
  AlertCircle,
  Check,
  Copy,
  BookOpen,
  List,
  Sparkles,
  Pilcrow,
} from 'lucide-react';
import { addStudySet } from '../../lib/storage';
import { v4 as uuidv4 } from 'uuid';
import type { StudySet } from '../../types/schema';
import AIGenerator from './AIGenerator';
import HelpButton from '../Common/HelpButton';
import { AppButton } from '../Common/AppButton';
import { AppModal } from '../Common/AppModal';
import { Logo } from '../Common/Logo';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import StandardAppShell from '../Layout/StandardAppShell';

import {
  SYSTEM_PROMPT_VOCAB,
  SYSTEM_PROMPT_READING_V2,
  SYSTEM_PROMPT_CHEAT_CODES_PHASE_1_STRUCTURAL,
} from '../../lib/prompts';

const JsonImporter: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [jsonInput, setJsonInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showSyntax, setShowSyntax] = useState(false);
  const [activeTab, setActiveTab] = useState<'vocab' | 'reading' | 'cheat_codes'>('vocab');
  // Default to AI, will adjust based on params/admin status
  const [mode, setMode] = useState<'json' | 'ai'>('ai');

  const [isAdmin, setIsAdmin] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Check admin status
    // Using supabase.auth directly or props if passed down.
    // Since this is a page, we fetch it.
    import('../../lib/auth').then(({ supabase }) => {
      supabase.auth.getUser().then(({ data }) => {
        const isMetaAdmin = data.user?.user_metadata?.is_admin === true;
        setIsAdmin(isMetaAdmin);
        if (data.user?.id) setUserId(data.user.id);

        // Allow JSON mode only if admin
        const modeParam = searchParams.get('mode');
        if (isMetaAdmin && modeParam === 'json') {
          setMode('json');
        } else {
          setMode('ai');
        }
      });
    });
  }, [searchParams]);

  const handleImport = () => {
    try {
      const parsed = JSON.parse(jsonInput);

      // Enhanced validation and mapping
      const title = parsed.title || parsed.courseTitle;
      const difficulty = parsed.difficulty || parsed.proficiencyLevel || 'Beginner';

      if (!title || !parsed.targetLanguage) {
        throw new Error("Missing 'title' (or 'courseTitle') or 'targetLanguage'");
      }

      // Ensure ID and Date
      const newSet: StudySet = {
        ...parsed,
        id: uuidv4(),
        title: title,
        targetLanguage: parsed.targetLanguage,
        difficulty: difficulty,
        createdAt: new Date().toISOString(),
        vocabulary: parsed.vocabulary || [],
        flashcards: parsed.flashcards || [],
        exercises: parsed.exercises || { fillInBlanks: [], multipleChoice: [] },
        readingSections: (parsed.readingSections || []).map((section: any) => ({
          ...section,
          targetLanguage: parsed.targetLanguage, // Inherit from set
        })),
        grammarLessons: parsed.grammarLessons || [],
        blueprints: parsed.blueprints || parsed.lessons || [],
        courseInfo:
          parsed.courseInfo ||
          (parsed.overview
            ? {
                overview: parsed.overview,
                proficiencyLevel: difficulty,
                learningStyle: 'General',
              }
            : undefined),
      };

      if (userId) {
        addStudySet(newSet, userId);
        setSuccess(true);
        setError(null);
        setJsonInput('');
        setTimeout(() => setSuccess(false), 3000);
      } else {
        throw new Error('You must be signed in to import sets.');
      }
    } catch (err) {
      setError((err as Error).message);
      setSuccess(false);
    }
  };

  const copyPrompt = () => {
    const prompt =
      activeTab === 'vocab'
        ? SYSTEM_PROMPT_VOCAB
        : activeTab === 'reading'
          ? SYSTEM_PROMPT_READING_V2
          : SYSTEM_PROMPT_CHEAT_CODES_PHASE_1_STRUCTURAL;
    navigator.clipboard.writeText(prompt);
  };
  // Returning JSX
  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
            title={mode === 'ai' ? 'AI Studio' : 'Import Studio'}
            meta={
              mode === 'ai'
                ? 'Generate complete study sets with AI.'
                : 'Create new study sets from AI Generation.'
            }
            actions={<HelpButton feature="import" />}
          />
          <PageHeader
            leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
            title={mode === 'ai' ? 'AI Studio' : 'Import Studio'}
            meta={
              mode === 'ai'
                ? 'Generate complete study sets with AI.'
                : 'Create new study sets from AI Generation.'
            }
            actions={mode === 'ai' ? <HelpButton feature="import" /> : undefined}
          />
        </>
      }
      contentClassName={mode === 'ai' ? 'overflow-hidden' : undefined}
    >
      <div
        className={clsx(
          'flex-1 w-full max-w-7xl mx-auto flex flex-col',
          mode === 'ai' ? 'h-full overflow-hidden' : 'gap-6 p-4 lg:p-6 pb-32',
        )}
      >
        {/* Mode Toggle - Only for Admins */}
        {isAdmin && (
          <div
            className={clsx(
              'flex w-fit mx-auto bg-bg-elevated p-1 rounded-lg border border-border-default mb-2 z-10',
              mode === 'ai'
                ? 'absolute top-4 left-1/2 -translate-x-1/2 backdrop-blur-md bg-bg-elevated/80'
                : '',
            )}
          >
            <button
              onClick={() => setMode('json')}
              className={clsx(
                'px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center',
                mode === 'json'
                  ? 'bg-primary text-white shadow-lg'
                  : 'text-text-muted hover:text-text-primary',
              )}
            >
              <FileJson size={18} className="mr-2" />
              JSON
            </button>
            <button
              onClick={() => setMode('ai')}
              className={clsx(
                'px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2',
                mode === 'ai'
                  ? 'bg-primary text-white shadow-lg'
                  : 'text-text-muted hover:text-text-primary',
              )}
            >
              <Sparkles size={14} />
              Generator
            </button>
            <div className="w-px h-6 bg-border-default mx-1" />
            <HelpButton feature="import" />
          </div>
        )}

        {mode === 'ai' ? (
          <AIGenerator onSuccess={() => setSuccess(true)} />
        ) : (
          <>
            <div className="flex justify-center py-2">
              <button
                onClick={() => setShowSyntax(true)}
                className="group relative px-6 py-3 rounded-xl overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-lg hover:shadow-primary/25"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-teal-500/20 to-cyan-500/20 backdrop-blur-md border border-border-default group-hover:border-primary/50 transition-colors" />
                <div className="relative flex items-center gap-3 text-primary-light font-medium">
                  <FileJson size={20} className="text-primary group-hover:text-primary-hover" />
                  <span>View JSON Syntax Guide</span>
                </div>
              </button>
            </div>

            {/* Editor Area */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px]">
              {/* Input */}
              <div className="glass-panel rounded-2xl p-1 flex flex-col bg-bg-surface/50 backdrop-blur-sm border-border-default relative group hover:border-primary/20 transition-colors">
                <div className="absolute top-3 right-4 text-xs font-mono text-text-muted pointer-events-none">
                  JSON Input
                </div>
                <textarea
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder="Paste your JSON content here..."
                  className="flex-1 bg-transparent border-none resize-none p-6 text-sm font-mono text-text-secondary focus:ring-0 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 placeholder:text-text-muted/50"
                  spellCheck={false}
                />
              </div>

              {/* Preview / Status */}
              <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
                {success ? (
                  <div className="animate-in fade-in zoom-in duration-300">
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 text-primary">
                      <Check size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">Import Successful!</h3>
                    <p className="text-text-muted">
                      Your new study set has been added to the library.
                    </p>
                  </div>
                ) : error ? (
                  <div className="animate-in fade-in zoom-in duration-300">
                    <div className="w-16 h-16 rounded-full bg-error/20 flex items-center justify-center mx-auto mb-4 text-error">
                      <AlertCircle size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">Invalid JSON</h3>
                    <p className="text-error/80 max-w-xs mx-auto break-words">{error}</p>
                  </div>
                ) : (
                  <div className="text-text-muted">
                    <Upload size={48} className="mx-auto mb-4 opacity-20" />
                    <p>
                      Paste your JSON code to preview
                      <br />
                      and import your content.
                    </p>
                  </div>
                )}

                <div className="absolute bottom-6 left-0 right-0 px-6">
                  <AppButton
                    onClick={handleImport}
                    disabled={!jsonInput}
                    className={clsx(
                      'w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2',
                      jsonInput
                        ? 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20'
                        : 'bg-bg-elevated text-text-muted cursor-not-allowed',
                    )}
                    variant="unstyled"
                  >
                    <Upload size={18} />
                    Import Study Set
                  </AppButton>
                </div>
              </div>
            </div>

            {/* Syntax Modal */}
            {showSyntax && (
              <AppModal
                isOpen={showSyntax}
                onClose={() => setShowSyntax(false)}
                className="animate-in fade-in duration-200"
                backdropClassName="bg-black/80 backdrop-blur-sm"
                contentClassName="max-w-3xl"
              >
                <div className="bg-bg-surface border border-border-default rounded-2xl w-full max-h-[80vh] flex flex-col shadow-2xl">
                  <div className="p-6 border-b border-border-default flex items-center justify-between">
                    <h3 className="text-xl font-bold text-text-primary">JSON Syntax Guide</h3>
                    <AppButton
                      onClick={() => setShowSyntax(false)}
                      className="text-text-muted hover:text-text-primary"
                      variant="unstyled"
                    >
                      <AlertCircle size={24} className="rotate-45" />
                    </AppButton>
                  </div>

                  {/* Tabs */}
                  <div className="flex border-b border-border-default">
                    <AppButton
                      onClick={() => setActiveTab('vocab')}
                      className={clsx(
                        'flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2',
                        activeTab === 'vocab'
                          ? 'text-primary border-b-2 border-primary bg-bg-elevated'
                          : 'text-text-muted hover:text-text-primary',
                      )}
                      variant="unstyled"
                    >
                      <List size={16} /> Vocabulary & Exercises
                    </AppButton>
                    <AppButton
                      onClick={() => setActiveTab('reading')}
                      className={clsx(
                        'flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2',
                        activeTab === 'reading'
                          ? 'text-primary border-b-2 border-primary bg-bg-elevated'
                          : 'text-text-muted hover:text-text-primary',
                      )}
                      variant="unstyled"
                    >
                      <BookOpen size={16} /> Reading & Stories
                    </AppButton>
                    <AppButton
                      onClick={() => setActiveTab('cheat_codes')}
                      className={clsx(
                        'flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2',
                        activeTab === 'cheat_codes'
                          ? 'text-primary border-b-2 border-primary bg-bg-elevated'
                          : 'text-text-muted hover:text-text-primary',
                      )}
                      variant="unstyled"
                    >
                      <Pilcrow size={16} /> Cheat Codes
                    </AppButton>
                  </div>

                  <div className="p-6 overflow-y-auto flex-1 bg-bg-surface">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-text-muted text-sm">
                        Copy this prompt to ChatGPT/Gemini to generate content.
                      </p>
                      <AppButton
                        onClick={copyPrompt}
                        className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-text-primary rounded-lg text-xs font-bold transition-colors"
                        variant="unstyled"
                      >
                        <Copy size={14} /> Copy Prompt
                      </AppButton>
                    </div>
                    <pre className="bg-bg-elevated p-4 rounded-xl text-xs font-mono text-text-secondary overflow-x-auto whitespace-pre-wrap border border-border-default">
                      {activeTab === 'vocab'
                        ? SYSTEM_PROMPT_VOCAB
                        : activeTab === 'reading'
                          ? SYSTEM_PROMPT_READING_V2
                          : SYSTEM_PROMPT_CHEAT_CODES_PHASE_1_STRUCTURAL}
                    </pre>
                  </div>
                </div>
              </AppModal>
            )}
          </>
        )}
      </div>
    </StandardAppShell>
  );
};

export default JsonImporter;
