import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  Loader2,
  Sparkles,
  Zap,
  BookOpen,
  List,
  Check,
  Shield,
  Cpu,
  RefreshCw,
  Key,
  ImagePlus,
  X,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  HelpCircle,
  GraduationCap,
  Save,
  Layers,
} from 'lucide-react';
import { addStudySet, getAllSets } from '../../lib/storage';
import { logAIGeneration } from '../../lib/analyticsStorage';
import { calculateCost } from '../../lib/pricingUtils';
import { supabase } from '../../lib/auth';
import { aiService } from '../../lib/aiService';
import { v4 as uuidv4 } from 'uuid';
import type { StudySet } from '../../types/schema';
import { useUsageStore } from '../../store/useUsageStore';
import { repairJson } from '../../lib/jsonRepair';
import { UsageBadge } from '../Common/UsageBadge';
import { LimitModal } from '../Common/LimitModal';
import AppSelectableTile from '../Common/AppSelectableTile';

const GROQ_MODELS = [
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)' },
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fast)' },
  { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
];

import {
  SYSTEM_PROMPT_VOCAB,
  SYSTEM_PROMPT_READING_V2,
  SYSTEM_PROMPT_CHEAT_CODES_PHASE_1_STRUCTURAL,
  SYSTEM_PROMPT_BLUEPRINT_INIT,
  SYSTEM_PROMPT_MULTIMODAL_CONTEXT,
  CEFR_LEVELS,
  READING_GENRES,
  READING_THEMES,
} from '../../lib/prompts';

interface AIGeneratorProps {
  onSuccess: () => void;
}

interface Model {
  name: string;
  displayName: string;
  description: string;
}

const AIGenerator: React.FC<AIGeneratorProps> = ({ onSuccess }) => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [provider, setProvider] = useState<'gemini' | 'groq'>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [groqKey, setGroqKey] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('English');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [difficulty] = useState('Intermediate'); // Legacy fallback, CEFR is the primary
  const [cefrLevel, setCefrLevel] = useState<'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'>('B1');
  const [readingMode, setReadingMode] = useState<'Story' | 'Conversation' | 'News'>('Story');
  const [learningObjective, setLearningObjective] = useState('');
  const [genre, setGenre] = useState<string>(READING_GENRES[0]); // 'random'
  const [readingTheme, setReadingTheme] = useState<string>(READING_THEMES[0]); // 'random'
  const [mode, setMode] = useState<'vocab' | 'reading' | 'cheat_codes' | 'blueprints'>(
    'blueprints',
  );
  const [topic, setTopic] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedJson, setGeneratedJson] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Model selection state
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [selectedGroqModel, setSelectedGroqModel] = useState(GROQ_MODELS[0].id);

  const [isLoadingModels, setIsLoadingModels] = useState(false);

  // Image Upload State
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Admin mode state
  const [useCustomKey, setUseCustomKey] = useState(false);
  const [userId, setUserId] = useState<string | undefined>();
  const { fetchUsage, isLimitReached } = useUsageStore();
  const [showLimitModal, setShowLimitModal] = useState(false);

  useEffect(() => {
    fetchUsage();
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => setSelectedImage(null);

  // Load API Key from local storage and check admin status
  useEffect(() => {
    const storedKey = localStorage.getItem('gemini_api_key');
    const storedGroqKey = localStorage.getItem('groq_api_key');
    if (storedKey) {
      setApiKey(storedKey);
      fetchModels(storedKey);
    }
    if (storedGroqKey) {
      setGroqKey(storedGroqKey);
    }

    // Check if user is admin
    const checkAdminStatus = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user?.user_metadata?.is_admin === true) {
        setIsAdmin(true);
      }
      if (session?.user) {
        setUserId(session.user.id);
      }
    };
    checkAdminStatus();
  }, []);

  const handleSaveKey = () => {
    if (apiKey) localStorage.setItem('gemini_api_key', apiKey);
    if (groqKey) localStorage.setItem('groq_api_key', groqKey);
  };

  const fetchModels = async (key: string) => {
    if (!key) return;
    setIsLoadingModels(true);
    setError(null);
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`,
      );
      if (!response.ok) {
        console.warn('Failed to fetch models');
        return;
      }
      const data = await response.json();
      const availableModels =
        data.models?.filter((m: any) =>
          m.supportedGenerationMethods?.includes('generateContent'),
        ) || [];

      setModels(availableModels);

      const preferred =
        availableModels.find((m: any) => m.name.includes('gemini-2.5-flash')) ||
        availableModels.find((m: any) => m.name.includes('gemini-1.5-pro')) ||
        availableModels.find((m: any) => m.name.includes('flash')) ||
        availableModels[0];

      if (preferred) setSelectedModel(preferred.name);
    } catch (err) {
      console.error('Error fetching models:', err);
    } finally {
      setIsLoadingModels(false);
    }
  };

  // Build an alphabetized exclusion list of previous words to prevent duplicates
  const getFormattedExclusionList = (filteredSets?: StudySet[]): string | undefined => {
    if (!userId) return undefined;
    const allSets = filteredSets || getAllSets(userId);
    if (!allSets || allSets.length === 0) return undefined;

    const wordSet = new Set<string>();
    // Collect up to last 1000 words to keep prompt reasonable
    let count = 0;
    for (let i = allSets.length - 1; i >= 0; i--) {
      const set = allSets[i];
      if (set.vocabulary) {
        for (const v of set.vocabulary) {
          if (v.word) wordSet.add(v.word.toLowerCase().trim());
          count++;
          if (count >= 1000) break;
        }
      }
      if (count >= 1000) break;
    }

    if (wordSet.size === 0) return undefined;

    const words = Array.from(wordSet).sort();
    const grouped: Record<string, string[]> = {};

    words.forEach((w) => {
      let groupKey = w.charAt(0).toUpperCase();
      // Use Unicode property escapes to match letters from ANY language script (CJK, Cyrillic, Devanagari, Latin, etc.)
      const isLetter = /^\p{L}$/u.test(groupKey);
      if (!isLetter) {
        groupKey = '#';
      }
      if (!grouped[groupKey]) grouped[groupKey] = [];
      grouped[groupKey].push(w);
    });

    let exclusionText = '';
    for (const letter of Object.keys(grouped).sort()) {
      exclusionText += `${letter}: ${grouped[letter].join(', ')}\n`;
    }

    return exclusionText;
  };

  // handleKeyChange and handleKeyBlur removed as they are now inline

  const handleGenerate = async () => {
    // Decide whether to use Edge Function or Direct API
    const shouldUseEdgeFunction = !isAdmin || !useCustomKey;

    if (!shouldUseEdgeFunction) {
      // Admin + Custom Key Mode: Validate Key
      const activeKey = provider === 'gemini' ? apiKey : groqKey;
      if (!activeKey) {
        setError(`Please enter a valid ${provider === 'gemini' ? 'Gemini' : 'Groq'} API Key.`);
        return;
      }
    }

    if (!topic) {
      setError('Please enter a topic.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedJson(null);
    if (!shouldUseEdgeFunction) handleSaveKey();

    try {
      let parsed: any;

      if (shouldUseEdgeFunction) {
        // EDGE FUNCTION PATH
        const baseParams = {
          targetLanguage,
          nativeLanguage: sourceLanguage,
          difficulty: CEFR_LEVELS[cefrLevel]?.name || 'Intermediate',
          cefrLevel,
          topic,
          theme: topic,
          imageData: selectedImage ? selectedImage.split(',')[1] : undefined,
        };

        switch (mode) {
          case 'vocab': {
            // Only consider vocab sets in the SAME target language (ignore other languages + non-vocab sets)
            const allVocabSets = getAllSets(userId!).filter(
              (s) =>
                Array.isArray(s.vocabulary) &&
                s.vocabulary.length > 0 &&
                s.targetLanguage?.toLowerCase() === targetLanguage?.toLowerCase(),
            );
            let setsForExclusion: StudySet[] = allVocabSets; // DEFAULT: use ALL matching vocab sets

            // SMART PRE-CHECK (Layer 1) — narrow the exclusion list to only related sets
            if (allVocabSets.length > 0) {
              try {
                const existingSetsData = allVocabSets.map((s) => ({
                  id: s.id,
                  title: s.title,
                }));
                console.log(
                  `[DEDUP] Pre-check: topic="${topic}", sending ${existingSetsData.length} set titles`,
                );

                const relatedRes = await aiService.findRelatedSets({
                  targetLanguage,
                  topic,
                  existingSets: existingSetsData,
                });

                console.log('[DEDUP] Pre-check response:', JSON.stringify(relatedRes));

                if (relatedRes?.relatedIds && relatedRes.relatedIds.length > 0) {
                  setsForExclusion = allVocabSets.filter((s) =>
                    relatedRes.relatedIds.includes(s.id),
                  );
                  console.log(`[DEDUP] Narrowed to ${setsForExclusion.length} related sets`);
                } else {
                  // No related sets found — still use ALL sets as safety fallback
                  console.log('[DEDUP] No related sets found, using full history as fallback');
                  setsForExclusion = allVocabSets;
                }
              } catch (e) {
                console.warn('[DEDUP] Smart Pre-Check failed, using full history fallback', e);
                setsForExclusion = allVocabSets;
              }
            }

            const excludedWordsText = getFormattedExclusionList(setsForExclusion);
            console.log(
              `[DEDUP] Exclusion list: ${excludedWordsText ? excludedWordsText.split('\n').length + ' groups' : 'NONE (no prior vocab)'}`,
            );
            parsed = await aiService.generateVocab({
              ...baseParams,
              excludedWordsText,
            });
            break;
          }
          case 'reading': {
            // Pick random genre/theme if set to 'random'
            const finalGenre =
              genre === 'random'
                ? READING_GENRES[Math.floor(Math.random() * (READING_GENRES.length - 1)) + 1]
                : genre;
            const finalTheme =
              readingTheme === 'random'
                ? READING_THEMES[Math.floor(Math.random() * (READING_THEMES.length - 1)) + 1]
                : readingTheme;

            parsed = await aiService.generateReading({
              ...baseParams,
              genre: finalGenre,
              readingTheme: finalTheme,
              readingMode,
              learningObjective,
            });
            break;
          }
          case 'cheat_codes':
            parsed = await aiService.generateCheatCodesPhase1(baseParams);
            break;
          case 'blueprints':
            parsed = await aiService.generateBlueprintInit(baseParams);
            break;
        }
      } else {
        // DIRECT API PATH (Legacy/Admin)
        const activeKey = provider === 'gemini' ? apiKey : groqKey;
        let systemPrompt =
          mode === 'vocab'
            ? SYSTEM_PROMPT_VOCAB
            : mode === 'reading'
              ? SYSTEM_PROMPT_READING_V2
              : mode === 'blueprints'
                ? SYSTEM_PROMPT_BLUEPRINT_INIT
                : SYSTEM_PROMPT_CHEAT_CODES_PHASE_1_STRUCTURAL;

        // Universal Language Injection
        systemPrompt = systemPrompt
          .replace(/\${targetLanguage}/g, targetLanguage)
          .replace(/\${sourceLanguage}/g, sourceLanguage);

        // Inject advanced constraints into system prompt
        if (mode === 'vocab') {
          systemPrompt += `\nGenerate relevant vocabulary items for the topic.`;
        } else if (mode === 'reading') {
          systemPrompt += `\nGenerate a single story entry.`;
        }

        const cefrInfo = CEFR_LEVELS[cefrLevel];
        const excludedWordsText = mode === 'vocab' ? getFormattedExclusionList() : undefined;

        let userPrompt = `
                ${excludedWordsText ? `CRITICAL - AVOID DUPLICATES: The user already knows the following words. Do NOT include them in your output. Review this alphabetical list carefully:\n${excludedWordsText}\n\n` : ''}Topic: ${topic}
                Source Language (User's Native Language): ${sourceLanguage}
                Target Language: ${targetLanguage}
                CEFR Level: ${cefrLevel} (${cefrInfo?.name || 'Intermediate'})
                CEFR Can-Do: ${cefrInfo?.canDo || ''}
                Difficulty: ${cefrInfo?.name || difficulty}
                ${mode === 'reading' ? `Genre: ${genre === 'random' ? READING_GENRES[Math.floor(Math.random() * (READING_GENRES.length - 1)) + 1] : genre}` : ''}
                ${mode === 'reading' ? `Theme: ${readingTheme === 'random' ? READING_THEMES[Math.floor(Math.random() * (READING_THEMES.length - 1)) + 1] : readingTheme}` : ''}
                ${mode === 'reading' ? `Reading Mode: ${readingMode}` : ''}
                ${mode === 'reading' && learningObjective ? `Learning Objective: ${learningObjective}` : ''}
                ${mode === 'reading' ? 'IMPORTANT: Generate exactly 1 readingSections entry (single story, not chapters).' : ''}
                Mode: ${mode === 'vocab' ? 'Vocabulary & Exercises' : mode === 'reading' ? 'Reading Comprehension / Story' : mode === 'blueprints' ? 'Learning Blueprint' : 'Cheat Code Sheet'}
                `;
        let text = '';

        if (provider === 'gemini') {
          const modelToUse = selectedModel || 'models/gemini-1.5-flash';

          // Prepare parts
          const parts: any[] = [
            {
              text: systemPrompt + (selectedImage ? '\n' + SYSTEM_PROMPT_MULTIMODAL_CONTEXT : ''),
            },
            { text: userPrompt },
          ];

          if (selectedImage) {
            const base64Data = selectedImage.split(',')[1];
            const mimeType = selectedImage.split(';')[0].split(':')[1];
            parts.push({
              inlineData: {
                mimeType: mimeType,
                data: base64Data,
              },
            });
          }

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/${modelToUse}:generateContent?key=${activeKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: parts }],
                generationConfig: { responseMimeType: 'application/json' },
              }),
            },
          );

          if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || 'Failed to generate content');
          }

          const data = await response.json();
          text = data.candidates?.[0]?.content?.parts?.[0]?.text;

          // Log token usage
          const usageMetadata = data.usageMetadata;
          if (usageMetadata) {
            const promptTokens = usageMetadata.promptTokenCount || 0;
            const candidatesTokens = usageMetadata.candidatesTokenCount || 0;
            const totalTokens = usageMetadata.totalTokenCount || 0;
            const cost = calculateCost(modelToUse, promptTokens, candidatesTokens);

            logAIGeneration({
              module: 'ai_generator',
              action: `generate_${mode}`,
              model: modelToUse,
              promptTokens,
              candidatesTokens,
              totalTokens,
              estimatedCostUSD: cost,
            });
          }
        } else {
          // Groq API
          const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${activeKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
              ],
              model: selectedGroqModel,
              response_format: { type: 'json_object' },
            }),
          });

          if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || 'Groq API Error');
          }

          const data = await response.json();
          text = data.choices?.[0]?.message?.content;
        }

        if (!text) throw new Error('No content generated');

        const jsonMatch =
          text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/);
        const jsonString = jsonMatch ? jsonMatch[1] : text;
        try {
          parsed = JSON.parse(jsonString);
        } catch (jsonErr) {
          console.warn('JSON Parse failed, attempting repair...', jsonErr);
          try {
            const repaired = repairJson(jsonString);
            parsed = JSON.parse(repaired);
          } catch {
            throw new Error(`JSON Syntax Error: ${(jsonErr as Error).message}`);
          }
        }
      }

      // Common Validation & Normalization
      if (parsed.generation_schema?.blueprint_module) {
        parsed = parsed.generation_schema.blueprint_module;
      } else if (parsed.blueprint_module) {
        parsed = parsed.blueprint_module;
      }

      // V2 Reading normalization: unwrap metadata to top-level
      if (parsed.metadata && parsed.readingSections && !parsed.title) {
        parsed.title = parsed.metadata.title || parsed.readingSections?.[0]?.title || topic;
        parsed.targetLanguage =
          parsed.targetLanguage || parsed.metadata.targetLanguage || targetLanguage;
        // Propagate metadata and targetLanguage down to each reading section
        parsed.readingSections = (parsed.readingSections || []).map((section: any) => ({
          ...section,
          targetLanguage: section.targetLanguage || parsed.targetLanguage,
          metadata: {
            ...parsed.metadata,
            ...section.metadata,
          },
          // Propagate V2 top-level fields into each section so ReadingLounge can access them
          comprehensionQuestions:
            section.comprehensionQuestions || parsed.comprehensionQuestions || [],
          conversationContext: section.conversationContext || parsed.conversationContext || null,
          srsData: section.srsData || parsed.srsData || null,
          culturalNotes: section.culturalNotes || parsed.culturalNotes || [],
        }));
      }

      if (
        !parsed.title &&
        !parsed.courseTitle &&
        !parsed.cheat_code_module?.title &&
        !parsed.generation_schema?.cheat_code_module?.title
      ) {
        throw new Error('Generated JSON is missing required fields');
      }

      if (!parsed.difficulty) parsed.difficulty = CEFR_LEVELS[cefrLevel]?.name || difficulty;

      setGeneratedJson(JSON.stringify(parsed, null, 2));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImport = () => {
    if (!generatedJson) return;

    try {
      const parsed = JSON.parse(generatedJson);
      let newSet: StudySet;

      if (mode === 'blueprints') {
        // Blueprint V2 Init produces init_data
        newSet = {
          id: uuidv4(),
          title: parsed.courseTitle || topic,
          targetLanguage: parsed.targetLanguage || targetLanguage,
          cefrLevel: parsed.cefrLevel || (cefrLevel as any),
          createdAt: new Date().toISOString(),
          blueprints: [
            {
              title: parsed.courseTitle || topic,
              duration: '10 mins',
              objectives: [],
              situation_description: parsed.situation_description,
              vocabulary: [],
              init_data: {
                courseTitle: parsed.courseTitle || topic,
                overview: parsed.overview,
                situation_description: parsed.situation_description,
                social_scenario: parsed.social_scenario,
                eavesdrop_dialogue: parsed.eavesdrop_dialogue,
                archetype_previews: parsed.archetype_previews,
              },
            },
          ],
          courseInfo: {
            overview: parsed.overview || '',
            proficiencyLevel: CEFR_LEVELS[cefrLevel]?.name || difficulty,
            learningStyle: 'General',
          },
          vocabulary: [],
          flashcards: [],
          readingSections: [],
          grammarLessons: [],
        };
      } else {
        // Extract Cheat Code content with safe checks to prevent TS/Build errors
        const standardNav = parsed.generation_schema?.cheat_code_module;
        const flatNav = parsed.cheat_code_module;
        const legacyFallback = parsed.title && parsed.pedagogy ? parsed : null;

        const cheatCodeContent = standardNav
          ? [standardNav]
          : flatNav
            ? [flatNav]
            : legacyFallback
              ? [legacyFallback]
              : [];

        newSet = {
          ...parsed,
          title:
            parsed.title || parsed.courseTitle || standardNav?.title || flatNav?.title || topic,
          id: uuidv4(),
          createdAt: new Date().toISOString(),
          vocabulary: parsed.vocabulary || [],
          flashcards: parsed.flashcards || [],
          readingSections: parsed.readingSections || [],
          grammarLessons: parsed.grammarLessons || cheatCodeContent,
          difficulty: parsed.difficulty || difficulty,
          targetLanguage:
            parsed.targetLanguage ||
            parsed.target_language ||
            standardNav?.target_language ||
            flatNav?.target_language ||
            targetLanguage,
        };
      }

      if (!userId) {
        setError('You must be signed in to import sets.');
        return;
      }
      addStudySet(newSet, userId);
      onSuccess();
      setTopic('');
      setGeneratedJson(null);
    } catch (err) {
      setError('Failed to import: ' + (err as Error).message);
    }
  };
  const isGenerationLimitReached = !useCustomKey && isLimitReached('ai_generations');
  const isGenerateBlockedByKey =
    isAdmin &&
    useCustomKey &&
    ((provider === 'gemini' && !apiKey) || (provider === 'groq' && !groqKey));
  const isGenerateDisabled = isLoading || !topic || isGenerateBlockedByKey;

  return (
    <div className="h-full flex flex-col relative bg-bg-base">
      {/* 1. Header Area (Scrollable with content or Fixed?)
                Let's make the main area scrollable including the inputs, and keep the footer fixed.
            */}

      <div className="flex-1 overflow-y-auto overflow-x-hidden w-full scrollbar-hide pb-10">
        <div className="w-full space-y-6 px-4 md:px-8">
          {/* Header Area: Promo & API Key - Side by Side on desktop, only API Key on mobile */}
          <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 md:gap-6 mt-12 md:mt-0">
            {' '}
            {/* mt-12 for admin toggle clearance */}
            {/* Admin Toggle */}
            {isAdmin && (
              <div className="flex justify-end">
                <button
                  onClick={() => setUseCustomKey(!useCustomKey)}
                  className="flex items-center gap-2 text-xs font-medium text-text-muted hover:text-primary transition-colors bg-bg-surface px-3 py-1.5 rounded-lg border border-border-default"
                >
                  <Shield size={14} />
                  {useCustomKey ? 'Using Custom Key Profile' : 'Switch to Custom Key'}
                </button>
              </div>
            )}
            {/* API Key Section - Only shown when Custom Key is active */}
            {useCustomKey && (
              <div className="bg-bg-surface p-4 md:p-6 rounded-2xl md:rounded-3xl border border-border-default flex flex-col gap-4 md:gap-6 justify-center">
                <div className="flex mb-2">
                  <div className="bg-bg-elevated p-1 rounded-lg border border-border-default flex gap-1">
                    <button
                      onClick={() => setProvider('gemini')}
                      className={clsx(
                        'px-4 py-2 rounded-md text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2',
                        provider === 'gemini'
                          ? 'bg-info text-white shadow-lg'
                          : 'text-text-muted hover:text-text-primary',
                      )}
                    >
                      <Cpu size={16} /> Gemini
                    </button>
                    <button
                      onClick={() => setProvider('groq')}
                      className={clsx(
                        'px-4 py-2 rounded-md text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2',
                        provider === 'groq'
                          ? 'bg-warning text-white shadow-lg'
                          : 'text-text-muted hover:text-text-primary',
                      )}
                    >
                      <Zap size={16} /> Groq
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={clsx(
                        'p-3 rounded-xl',
                        provider === 'gemini'
                          ? 'bg-primary/20 text-primary'
                          : 'bg-warning/20 text-warning',
                      )}
                    >
                      <Key size={24} />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs text-text-muted block mb-1.5 font-medium uppercase tracking-wider">
                        {provider === 'gemini' ? 'Gemini API Key' : 'Groq API Key'}
                      </label>
                      <input
                        type="password"
                        value={provider === 'gemini' ? apiKey : groqKey}
                        onChange={(e) => {
                          if (provider === 'gemini') setApiKey(e.target.value);
                          else setGroqKey(e.target.value);
                        }}
                        onBlur={() => {
                          handleSaveKey();
                          if (provider === 'gemini' && apiKey && models.length === 0)
                            fetchModels(apiKey);
                        }}
                        placeholder={
                          provider === 'gemini'
                            ? 'Paste your Google Gemini API Key here'
                            : 'Paste your Groq API Key here'
                        }
                        className="w-full bg-transparent border-b border-border-default pb-2 text-text-primary focus:ring-0 focus:border-primary placeholder:text-text-muted font-mono text-base transition-colors"
                        autoComplete="new-password"
                      />
                    </div>
                  </div>

                  {(provider === 'gemini' ? apiKey : groqKey) && (
                    <div className="flex items-center gap-4 pt-2">
                      <div className="p-3 bg-info/20 rounded-xl text-info">
                        {provider === 'gemini' ? <Cpu size={24} /> : <Zap size={24} />}
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-text-muted block mb-1.5 font-medium uppercase tracking-wider">
                          AI Model
                        </label>
                        {provider === 'gemini' ? (
                          isLoadingModels ? (
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <Loader2 size={12} className="animate-spin" />
                              Fetching available models...
                            </div>
                          ) : models.length > 0 ? (
                            <select
                              value={selectedModel}
                              onChange={(e) => setSelectedModel(e.target.value)}
                              className="w-full bg-transparent border-none p-0 text-text-primary focus:ring-0 font-mono text-sm cursor-pointer"
                            >
                              {models.map((m) => (
                                <option key={m.name} value={m.name} className="bg-bg-surface">
                                  {m.displayName || m.name.replace('models/', '')}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-500">
                                Default: gemini-1.5-flash
                              </span>
                              <button
                                onClick={() => fetchModels(apiKey)}
                                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                              >
                                <RefreshCw size={10} /> Check Models
                              </button>
                            </div>
                          )
                        ) : (
                          <select
                            value={selectedGroqModel}
                            onChange={(e) => setSelectedGroqModel(e.target.value)}
                            className="w-full bg-transparent border-none p-0 text-text-primary focus:ring-0 font-mono text-sm cursor-pointer"
                          >
                            {GROQ_MODELS.map((m) => (
                              <option key={m.id} value={m.id} className="bg-bg-surface">
                                {m.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    {provider === 'gemini' && !apiKey && (
                      <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary-hover text-sm font-medium flex items-center gap-1 hover:underline"
                      >
                        Get Gemini Key <ChevronDown size={14} className="-rotate-90" />
                      </a>
                    )}
                    {provider === 'groq' && !groqKey && (
                      <a
                        href="https://console.groq.com/keys"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-warning hover:text-warning-hover text-sm font-medium flex items-center gap-1 hover:underline"
                      >
                        Get Groq Key <ChevronDown size={14} className="-rotate-90" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
            {/* Default Server Mode Banner */}
            {!useCustomKey && (
              <div className="bg-bg-surface p-6 rounded-2xl md:rounded-3xl border border-border-default flex flex-col items-center justify-center text-center gap-2">
                <div className="p-3 bg-primary/10 rounded-full text-primary mb-2">
                  <Sparkles size={24} />
                </div>
                <h3 className="font-bold text-text-primary">AI Generator Ready</h3>
                <p className="text-sm text-text-muted max-w-md">
                  Using optimized server-side models. No API key required.
                </p>
              </div>
            )}
          </div>

          {/* Help Guide Accordion - Only shown on request or simplified */}
          <div className="bg-bg-surface rounded-xl border border-border-default overflow-hidden">
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="w-full flex items-center justify-between p-4 hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-colors"
            >
              <div className="flex items-center gap-2 text-primary">
                <HelpCircle size={18} />
                <span className="font-bold text-sm">Parameters & Guide</span>
              </div>
              {showHelp ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {showHelp && (
              <div className="p-4 pt-0 text-sm text-text-muted border-t border-border-default">
                <ol className="list-decimal list-inside space-y-2 mt-4">
                  <li>
                    <strong>Select Mode:</strong> Choose a card below.
                  </li>
                  <li>
                    <strong>Enter Topic:</strong> Be specific for better results.
                  </li>
                  <li>
                    <strong>Generate:</strong> Wait for the AI magic.
                  </li>
                </ol>
              </div>
            )}
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 md:gap-3 px-1">
            <AppSelectableTile
              title="Vocabulary"
              description="Words, flashcards and exercises."
              icon={<List size={16} />}
              tone="primary"
              selected={mode === 'vocab'}
              onClick={() => setMode('vocab')}
            />
            <AppSelectableTile
              title="Reading"
              description="Stories and comprehension."
              icon={<BookOpen size={16} />}
              tone="info"
              selected={mode === 'reading'}
              onClick={() => setMode('reading')}
            />
            <AppSelectableTile
              title="Cheat Codes"
              description="Grammar hacks and patterns."
              icon={<Zap size={16} />}
              tone="warning"
              selected={mode === 'cheat_codes'}
              onClick={() => setMode('cheat_codes')}
            />
            <AppSelectableTile
              title="Blueprints"
              description="Complete lesson scenarios."
              icon={<GraduationCap size={16} />}
              tone="primary"
              selected={mode === 'blueprints'}
              onClick={() => setMode('blueprints')}
            />
            <AppSelectableTile
              title="Superset Studio"
              description="Connected multi-module generation."
              icon={<Layers size={16} />}
              tone="info"
              onClick={() => navigate('/import/superset')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 block">
                Native Lang
              </label>
              <div className="relative">
                <select
                  value={sourceLanguage}
                  onChange={(e) => setSourceLanguage(e.target.value)}
                  className="w-full bg-bg-surface border border-border-default rounded-xl pl-4 pr-10 py-2.5 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-primary/50 appearance-none transition-all"
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Italian">Italian</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Chinese">Chinese</option>
                  <option value="Korean">Korean</option>
                  <option value="Russian">Russian</option>
                </select>
                <ChevronDown
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                  size={14}
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 block">
                Target Lang
              </label>
              <div className="relative">
                <select
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="w-full bg-bg-surface border border-border-default rounded-xl pl-4 pr-10 py-2.5 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-primary/50 appearance-none transition-all"
                >
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Italian">Italian</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Chinese">Chinese</option>
                  <option value="Korean">Korean</option>
                  <option value="Russian">Russian</option>
                  <option value="Portuguese">Portuguese</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Telugu">Telugu</option>
                </select>
                <ChevronDown
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                  size={14}
                />
              </div>
            </div>
          </div>

          {/* Main Input Area */}
          <div className="bg-bg-surface border border-border-default rounded-2xl p-4 md:p-6 shadow-sm">
            <label className="text-sm font-bold text-text-primary uppercase tracking-wider mb-2 flex items-center justify-between">
              Topic / Theme
              <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                Required
              </span>
            </label>
            <div className="relative">
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="E.g. Navigating a Japanese Train Station, Ordering coffee in Paris..."
                className="w-full h-24 bg-bg-elevated/50 border border-border-default rounded-xl p-4 text-base focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none placeholder:text-text-muted/50 text-text-primary"
              />
              {/* Image Upload Trigger */}
              <div className="absolute bottom-3 right-3 flex gap-2">
                <input
                  type="file"
                  id="image-upload"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <label
                  htmlFor="image-upload"
                  className={clsx(
                    'p-2 rounded-lg cursor-pointer transition-all border',
                    selectedImage
                      ? 'bg-primary text-white border-primary'
                      : 'bg-bg-surface text-text-muted border-border-default hover:text-primary hover:border-primary',
                  )}
                  title="Upload Image for Context"
                >
                  <ImagePlus size={18} />
                </label>
              </div>
            </div>

            {/* Image Preview */}
            {selectedImage && (
              <div className="mt-4 relative inline-block group">
                <img
                  src={selectedImage}
                  alt="Context Upload"
                  className="h-20 w-auto rounded-lg border border-border-default object-cover"
                />
                <button
                  onClick={clearImage}
                  className="absolute -top-2 -right-2 bg-error text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          {/* CEFR Level Selector - Applies to ALL modules */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 block">
                CEFR Proficiency Level
              </label>
              <div className="relative">
                <select
                  value={cefrLevel}
                  onChange={(e) => setCefrLevel(e.target.value as any)}
                  className="w-full bg-bg-surface border border-border-default rounded-xl pl-4 pr-10 py-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-primary/50 appearance-none transition-all"
                >
                  {(Object.entries(CEFR_LEVELS) as [string, { name: string; canDo: string }][]).map(
                    ([key, val]) => (
                      <option key={key} value={key} className="bg-bg-elevated">
                        {key} — {val.name}
                      </option>
                    ),
                  )}
                </select>
                <ChevronDown
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                  size={16}
                />
              </div>
              <p className="text-[10px] text-text-muted mt-1.5 pl-1 italic">
                {CEFR_LEVELS[cefrLevel]?.canDo}
              </p>
            </div>
          </div>

          {/* Advanced Options Toggle */}
          <div className="border-t border-border-default pt-4">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-sm text-primary hover:text-primary-hover transition-colors font-medium"
            >
              {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              Advanced Options
            </button>

            {showAdvanced && (
              <div className="mt-4 space-y-4 animate-in slide-in-from-top-2">
                {/* Reading-specific Advanced Options */}
                {mode === 'reading' && (
                  <>
                    {/* Content Mode Selection */}
                    <div>
                      <label className="text-xs text-text-muted block mb-2">Reading Mode</label>
                      <div className="flex gap-2">
                        {['Story', 'Conversation', 'News'].map((m) => (
                          <button
                            key={m}
                            onClick={() => setReadingMode(m as any)}
                            className={clsx(
                              'px-4 py-1.5 rounded-lg text-xs font-medium border transition-all',
                              readingMode === m
                                ? 'bg-info/20 border-info/50 text-info'
                                : 'bg-bg-surface border-border-default text-text-muted hover:bg-bg-elevated',
                            )}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Learning Objective */}
                    <div>
                      <label className="text-xs text-text-muted block mb-2">
                        Learning Objective (Focus Area)
                      </label>
                      <textarea
                        value={learningObjective}
                        onChange={(e) => setLearningObjective(e.target.value)}
                        placeholder="e.g., Focus on past tense, furniture vocabulary, or medical terms..."
                        rows={2}
                        className="w-full bg-bg-surface border border-border-default rounded-xl px-3 py-2 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 placeholder:text-text-muted/40 resize-none"
                      />
                    </div>

                    {/* Genre Selector */}
                    <div>
                      <label className="text-xs text-text-muted block mb-2">Genre</label>
                      <div className="flex flex-wrap gap-2">
                        {READING_GENRES.map((g) => (
                          <button
                            key={g}
                            onClick={() => setGenre(g)}
                            className={clsx(
                              'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize',
                              genre === g
                                ? 'bg-info/20 border-info/50 text-info'
                                : 'bg-bg-surface border-border-default text-text-muted hover:bg-bg-elevated',
                            )}
                          >
                            {g.replace(/_/g, ' ')}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Theme Selector */}
                    <div>
                      <label className="text-xs text-text-muted block mb-2">Theme</label>
                      <div className="flex flex-wrap gap-2">
                        {READING_THEMES.map((t) => (
                          <button
                            key={t}
                            onClick={() => setReadingTheme(t)}
                            className={clsx(
                              'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize',
                              readingTheme === t
                                ? 'bg-info/20 border-info/50 text-info'
                                : 'bg-bg-surface border-border-default text-text-muted hover:bg-bg-elevated',
                            )}
                          >
                            {t.replace(/_/g, ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Placeholder for future mode-specific advanced options */}
                {(mode === 'vocab' || mode === 'cheat_codes' || mode === 'blueprints') && (
                  <div className="p-4 bg-bg-surface/50 rounded-xl border border-dashed border-border-default text-center">
                    <p className="text-xs text-text-muted italic">
                      Advanced options for this mode coming soon.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ACTION ZONE (Below Advanced Options) */}
          <div className="space-y-4 pt-4 border-t border-border-default">
            {/* Usage Badge Area */}
            {!useCustomKey && (
              <div className="flex items-center justify-between px-1">
                <span className="text-xs text-text-muted font-medium uppercase tracking-wider">
                  Daily Usage
                </span>
                <UsageBadge feature="ai_generations" compact />
              </div>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex flex-col gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={isGenerationLimitReached ? () => setShowLimitModal(true) : handleGenerate}
                disabled={isGenerateDisabled}
                className={clsx(
                  'flex-1 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg',
                  isGenerateDisabled
                    ? 'bg-bg-elevated text-text-disabled cursor-not-allowed'
                    : isGenerationLimitReached
                      ? 'bg-amber-500/15 border border-amber-400/30 text-amber-200 hover:bg-amber-500/20'
                      : 'bg-linear-to-r from-emerald-500 to-teal-500 text-text-primary shadow-lg shadow-emerald-500/20 hover:scale-[1.02]',
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={24} className="animate-spin" />
                    Generating...
                  </>
                ) : isGenerationLimitReached ? (
                  <>
                    <Zap size={20} />
                    Limit Reached
                  </>
                ) : (
                  <>
                    {generatedJson ? <RefreshCw size={20} /> : <Sparkles size={24} />}
                    {generatedJson ? 'Regenerate' : `Generate`}
                  </>
                )}
              </button>

              {generatedJson && !isLoading && (
                <button
                  onClick={handleImport}
                  className="flex-1 py-4 bg-bg-elevated hover:bg-bg-surface text-text-primary rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg border border-border-default hover:border-border-strong"
                >
                  <Save size={24} />
                  Import
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="mt-2 bg-bg-surface rounded-2xl p-6 flex flex-col relative overflow-hidden mx-4 md:mx-8">
          {generatedJson ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-text-primary font-bold flex items-center gap-2">
                  <Check size={18} className="text-emerald-400" />
                  Content Generated!
                </h3>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-xs text-text-muted hover:text-text-primary flex items-center gap-1 transition-colors"
                >
                  {showPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  {showPreview ? 'Hide JSON' : 'Show JSON Syntax'}
                </button>
              </div>

              {!showPreview && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-emerald-500/5 rounded-xl border border-emerald-500/10 mb-4 animate-in fade-in duration-300">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4 text-emerald-400">
                    <Check size={32} />
                  </div>
                  <h4 className="text-xl font-bold text-text-primary mb-2">Ready to Import</h4>
                  <p className="text-text-muted text-sm mb-6 max-w-xs mx-auto">
                    Your{' '}
                    {mode === 'vocab'
                      ? 'vocabulary list'
                      : mode === 'reading'
                        ? 'story'
                        : mode === 'cheat_codes'
                          ? 'cheat code sheet'
                          : 'blueprint'}{' '}
                    is ready.
                  </p>
                  <button
                    onClick={handleImport}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Save size={20} />
                    Import to Library
                  </button>
                </div>
              )}

              {showPreview && (
                <div className="flex-1 bg-bg-base rounded-xl p-4 overflow-y-auto mb-4 border border-white/10 animate-in slide-in-from-top-2">
                  <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap">
                    {generatedJson}
                  </pre>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col p-2">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-text-primary flex items-center gap-2 mb-2">
                  <Sparkles size={18} className="text-purple-400" />
                  Mastering the Prompt
                </h3>
                <p className="text-xs text-text-muted leading-relaxed">
                  The quality of the output depends on your imagination. Be specific, weird,
                  practical, or wild.
                </p>
              </div>

              <div className="space-y-3">
                {(mode === 'vocab'
                  ? [
                      {
                        emoji: '🏥',
                        text: 'The ER Vocabulary Kit: Medical terms for a foreign emergency room',
                      },
                      {
                        emoji: '🍳',
                        text: 'The Kitchen Arsenal: Cooking verbs and utensil names for any recipe',
                      },
                      {
                        emoji: '🔧',
                        text: "The Handyman's Lexicon: Tools and 20 ways to say 'it's broken'",
                      },
                      {
                        emoji: '💼',
                        text: "The Corporate Mask: Office jargon for 'I'm drowning in work'",
                      },
                      {
                        emoji: '🌿',
                        text: 'The Nature Whisperer: Flora, fauna, and weather for poetic conversations',
                      },
                      {
                        emoji: '🎭',
                        text: "The Emotion Palette: 20 shades of 'happy' and 'sad' beyond basics",
                      },
                      {
                        emoji: '🛒',
                        text: "The Market Haggler's Cheat Sheet: Numbers and bargaining phrases",
                      },
                      {
                        emoji: '🚗',
                        text: "The Road Trip Survival Kit: Car parts and 'we're lost' vocabulary",
                      },
                      {
                        emoji: '👗',
                        text: "The Fashionista's Glossary: Clothing, fabrics, and fitting room phrases",
                      },
                      {
                        emoji: '🍷',
                        text: "The Sommelier's Tongue: Wine and sophisticated dining vocabulary",
                      },
                    ]
                  : mode === 'reading'
                    ? [
                        {
                          emoji: '🌃',
                          text: 'The Cyberpunk Noir: A high-speed chase through Neo-Seoul using heavy street slang',
                        },
                        {
                          emoji: '📰',
                          text: "The Editorial Sting: A news report where 'Truth' is hidden behind formal distancing",
                        },
                        {
                          emoji: '🍱',
                          text: "The Rhythmic Narrative: Every sentence follows a 'Bento-Box' structure",
                        },
                        {
                          emoji: '😏',
                          text: "The Sarcastic Dialogue: 'Thank you' means 'I hate this'",
                        },
                        {
                          emoji: '⚖️',
                          text: 'The Legal X-Ray: A complex rental contract deconstructed',
                        },
                        {
                          emoji: '👨‍🍳',
                          text: "The Chef's Secret: Verbs hidden in 'Noun-Heavy' formal structures",
                        },
                        {
                          emoji: '💭',
                          text: "The Inner Monologue: Messy, fast, highly 'native' private thoughts",
                        },
                        {
                          emoji: '🤖',
                          text: 'The Technical Briefing: Dense subordinate clauses and passive voice',
                        },
                        {
                          emoji: '👻',
                          text: 'The Ghost Story: Atmospheric inversions to build tension',
                        },
                        {
                          emoji: '💌',
                          text: 'The Lost Letter: Old-fashioned literary hacks we never see in texts',
                        },
                      ]
                    : mode === 'cheat_codes'
                      ? [
                          {
                            emoji: '🌀',
                            text: "The Reality Glitch: The Spanish Subjunctive feels like a reality I can't enter",
                          },
                          {
                            emoji: '🧩',
                            text: 'The Word-Order Tetris: Why does the German verb jump to the end?',
                          },
                          {
                            emoji: '🔮',
                            text: 'The Particle Mystery: These tiny Japanese particles (wa/ga) change everything',
                          },
                          {
                            emoji: '⏳',
                            text: "The Time-Travel Dial: Talking about 'what would have happened'",
                          },
                          {
                            emoji: '🎲',
                            text: "The Gender Coin-Flip: Stop guessing if a table is 'he' or 'she'",
                          },
                          {
                            emoji: '🤖',
                            text: 'The Ghost in the Machine: Why does my literal translation sound robotic?',
                          },
                          {
                            emoji: '🎯',
                            text: "The Case System Cipher: Decoding the Dative as a 'Target Tool'",
                          },
                          {
                            emoji: '🔄',
                            text: 'The Vowel Swap Hack: How one letter flips a statement into a command',
                          },
                          {
                            emoji: '🔓',
                            text: 'The 80/20 Verb Engine: The 5 irregular verbs powering 80% of daily talk',
                          },
                          {
                            emoji: '🪤',
                            text: "The Preposition Trap: 'Dream with' vs 'Dream of'",
                          },
                        ]
                      : [
                          // Blueprints
                          {
                            emoji: '🏠',
                            text: 'The Hostile Landlord: Recover your security deposit',
                          },
                          {
                            emoji: '🛍️',
                            text: 'The Ginza Return: Return a luxury item in Tokyo without a receipt',
                          },
                          {
                            emoji: '🍾',
                            text: 'The Passive-Aggressive Roommate: Confront about bottles in the kitchen',
                          },
                          {
                            emoji: '🛂',
                            text: 'The Border Checkpoint: Convince the officer with only a digital ID',
                          },
                          {
                            emoji: '💰',
                            text: 'The Salary Standoff: Negotiate a 15% raise',
                          },
                          {
                            emoji: '🍝',
                            text: 'The Overbearing Nonna: Refuse a third plate of pasta politely',
                          },
                          {
                            emoji: '🇫🇷',
                            text: "The Accidental Insult: You used 'Tu' instead of 'Vous' with a French VIP",
                          },
                          {
                            emoji: '🧵',
                            text: 'The Market Haggle: Get an antique rug in Cairo for 40% less',
                          },
                          {
                            emoji: '💔',
                            text: 'The Dating Minefield: End a first date in Madrid gracefully',
                          },
                          {
                            emoji: '🎉',
                            text: 'The VIP Shortcut: Convince a Seoul bouncer your friend is inside',
                          },
                        ]
                ).map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setTopic(example.text)}
                    className="w-full text-left p-3 rounded-xl bg-bg-elevated hover:bg-bg-surface border border-border-default hover:border-primary/30 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-lg grayscale group-hover:grayscale-0 transition-all">
                        {example.emoji}
                      </span>
                      <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                        {example.text}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-auto pt-6 text-center">
                <p className="text-[10px] text-text-disabled">
                  Click an example above to auto-fill the topic.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <LimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        feature="ai_generations"
      />
    </div>
  );
};

export default AIGenerator;
