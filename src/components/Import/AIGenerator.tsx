import React, { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { Sparkles, Key, Globe, AlertCircle, Check, Loader2, Save, RefreshCw, Cpu, BookOpen, List, HelpCircle, ChevronDown, ChevronUp, Zap, GraduationCap, ImagePlus, X, Shield } from 'lucide-react';
import { addStudySet } from '../../lib/storage';
import { logAIGeneration } from '../../lib/analyticsStorage';
import { calculateCost } from '../../lib/pricingUtils';
import { supabase } from '../../lib/auth';
import { aiService } from '../../lib/aiService';
import { v4 as uuidv4 } from 'uuid';
import type { StudySet } from '../../types/schema';
import { useUsageStore } from '../../store/useUsageStore';
import { UsageBadge } from '../Common/UsageBadge';
import { LimitModal } from '../Common/LimitModal';


const GROQ_MODELS = [
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)' },
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fast)' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
];

import {
    SYSTEM_PROMPT_VOCAB,
    SYSTEM_PROMPT_READING,
    SYSTEM_PROMPT_CHEAT_CODES,
    SYSTEM_PROMPT_BLUEPRINTS,
    SYSTEM_PROMPT_MULTIMODAL_CONTEXT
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
    const [provider, setProvider] = useState<'gemini' | 'groq'>('gemini');
    const [apiKey, setApiKey] = useState('');
    const [groqKey, setGroqKey] = useState('');
    const [topic, setTopic] = useState('');
    const [targetLanguage, setTargetLanguage] = useState('German');
    const [sourceLanguage, setSourceLanguage] = useState('English');
    const [difficulty, setDifficulty] = useState('Beginner');
    const [learningStyle, setLearningStyle] = useState('General');
    const [mode, setMode] = useState<'vocab' | 'reading' | 'cheat_codes' | 'blueprints'>('blueprints');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedJson, setGeneratedJson] = useState<string | null>(null);
    const [showHelp, setShowHelp] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);

    // Advanced Options State
    const [vocabCount, setVocabCount] = useState(15);
    const [readingLength, setReadingLength] = useState(12);
    const [grammarExamples, setGrammarExamples] = useState(5);
    const [scenarioType, setScenarioType] = useState('General');
    const [tone, setTone] = useState('Neutral');

    // Model selection state
    const [models, setModels] = useState<Model[]>([]);
    const [selectedModel, setSelectedModel] = useState<string>('');
    const [selectedGroqModel, setSelectedGroqModel] = useState(GROQ_MODELS[0].id);

    const [isLoadingModels, setIsLoadingModels] = useState(false);

    // Image Upload State
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    // Admin mode state
    const [isAdmin, setIsAdmin] = useState(false);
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
            const { data: { session } } = await supabase.auth.getSession();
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
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
            if (!response.ok) {
                console.warn("Failed to fetch models");
                return;
            }
            const data = await response.json();
            const availableModels = data.models?.filter((m: any) =>
                m.supportedGenerationMethods?.includes('generateContent')
            ) || [];

            setModels(availableModels);

            const preferred = availableModels.find((m: any) => m.name.includes('gemini-2.5-flash')) ||
                availableModels.find((m: any) => m.name.includes('gemini-1.5-pro')) ||
                availableModels.find((m: any) => m.name.includes('flash')) ||
                availableModels[0];

            if (preferred) setSelectedModel(preferred.name);

        } catch (err) {
            console.error("Error fetching models:", err);
        } finally {
            setIsLoadingModels(false);
        }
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
            setError("Please enter a topic.");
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
                const params = {
                    targetLanguage,
                    nativeLanguage: sourceLanguage,
                    difficulty,
                    topic,
                    theme: topic,
                    imageData: selectedImage ? selectedImage.split(',')[1] : undefined
                };

                switch (mode) {
                    case 'vocab':
                        parsed = await aiService.generateVocab(params);
                        break;
                    case 'reading':
                        parsed = await aiService.generateReading(params);
                        break;
                    case 'cheat_codes':
                        parsed = await aiService.generateCheatCodes(params);
                        break;
                    case 'blueprints':
                        parsed = await aiService.generateBlueprints(params);
                        break;
                }
            } else {
                // DIRECT API PATH (Legacy/Admin)
                const activeKey = provider === 'gemini' ? apiKey : groqKey;
                let systemPrompt = mode === 'vocab' ? SYSTEM_PROMPT_VOCAB :
                    mode === 'reading' ? SYSTEM_PROMPT_READING :
                        mode === 'blueprints' ? SYSTEM_PROMPT_BLUEPRINTS : SYSTEM_PROMPT_CHEAT_CODES;

                // Universal Language Injection
                systemPrompt = systemPrompt
                    .replace(/\${targetLanguage}/g, targetLanguage)
                    .replace(/\${sourceLanguage}/g, sourceLanguage);

                // Inject advanced constraints into system prompt
                if (mode === 'vocab') {
                    systemPrompt = systemPrompt.replace(/Generate \d+-\d+ vocab items/, `Generate ${vocabCount} vocab items`);
                } else if (mode === 'reading') {
                    systemPrompt += `\nGenerate a story with approximately ${readingLength} sentences.`;
                } else if (mode === 'cheat_codes') {
                    systemPrompt += `\nInclude exactly ${grammarExamples} examples in the inductive discovery section.`;
                }

                const userPrompt = `
                Topic: ${topic}
                Source Language (User's Native Language): ${sourceLanguage}
                Target Language: ${targetLanguage}
                Difficulty: ${difficulty}
                Mode: ${mode === 'vocab' ? 'Vocabulary & Exercises' : mode === 'reading' ? 'Reading Comprehension / Story' : mode === 'blueprints' ? 'Learning Blueprint' : 'Cheat Code Sheet'}
                Learning Style: ${mode === 'blueprints' ? learningStyle : 'General'}
                Tone: ${tone}
                Scenario Context: ${scenarioType}
                `;

                let text = '';

                if (provider === 'gemini') {
                    const modelToUse = selectedModel || 'models/gemini-1.5-flash';

                    // Prepare parts
                    const parts: any[] = [
                        { text: systemPrompt + (selectedImage ? "\n" + SYSTEM_PROMPT_MULTIMODAL_CONTEXT : "") },
                        { text: userPrompt }
                    ];

                    if (selectedImage) {
                        const base64Data = selectedImage.split(',')[1];
                        const mimeType = selectedImage.split(';')[0].split(':')[1];
                        parts.push({
                            inlineData: {
                                mimeType: mimeType,
                                data: base64Data
                            }
                        });
                    }

                    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${modelToUse}:generateContent?key=${activeKey}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            contents: [{ parts: parts }],
                            generationConfig: { responseMimeType: "application/json" }
                        })
                    });

                    if (!response.ok) {
                        const errData = await response.json();
                        throw new Error(errData.error?.message || "Failed to generate content");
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
                            estimatedCostUSD: cost
                        });
                    }

                } else {
                    // Groq API
                    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${activeKey}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            messages: [
                                { role: 'system', content: systemPrompt },
                                { role: 'user', content: userPrompt }
                            ],
                            model: selectedGroqModel,
                            response_format: { type: "json_object" }
                        })
                    });

                    if (!response.ok) {
                        const errData = await response.json();
                        throw new Error(errData.error?.message || "Groq API Error");
                    }

                    const data = await response.json();
                    text = data.choices?.[0]?.message?.content;
                }

                if (!text) throw new Error("No content generated");

                const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/);
                const jsonString = jsonMatch ? jsonMatch[1] : text;
                parsed = JSON.parse(jsonString);
            }

            // Common Validation & Normalization
            if (parsed.generation_schema?.blueprint_module) {
                parsed = parsed.generation_schema.blueprint_module;
            } else if (parsed.blueprint_module) {
                parsed = parsed.blueprint_module;
            }

            if (!parsed.title && !parsed.courseTitle && !parsed.cheat_code_module?.title && !parsed.generation_schema?.cheat_code_module?.title) {
                throw new Error("Generated JSON is missing required fields");
            }

            if (!parsed.difficulty) parsed.difficulty = difficulty;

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
                // STANDARD: Prompt produces generation_schema.blueprint_module
                const blueprintModule = parsed.generation_schema?.blueprint_module ||
                    parsed.blueprint_module ||
                    parsed; // Flat fallback

                newSet = {
                    id: uuidv4(),
                    title: blueprintModule.courseTitle || parsed.courseTitle || topic,
                    targetLanguage: blueprintModule.targetLanguage || parsed.targetLanguage || targetLanguage,
                    difficulty: blueprintModule.proficiencyLevel || parsed.proficiencyLevel || difficulty,
                    createdAt: new Date().toISOString(),
                    blueprints: blueprintModule.lessons || parsed.blueprints || parsed.lessons || [],
                    courseInfo: {
                        overview: blueprintModule.overview || parsed.overview || '',
                        proficiencyLevel: blueprintModule.proficiencyLevel || parsed.proficiencyLevel || difficulty,
                        learningStyle: learningStyle
                    },
                    vocabulary: [],
                    flashcards: [],
                    exercises: { fillInBlanks: [], multipleChoice: [] },
                    readingSections: [],
                    grammarLessons: []
                };
            } else {
                // Extract Cheat Code content with safe checks to prevent TS/Build errors
                const standardNav = parsed.generation_schema?.cheat_code_module;
                const flatNav = parsed.cheat_code_module;
                const legacyFallback = (parsed.title && parsed.pedagogy) ? parsed : null;

                const cheatCodeContent = standardNav ? [standardNav] :
                    flatNav ? [flatNav] :
                        legacyFallback ? [legacyFallback] : [];

                newSet = {
                    ...parsed,
                    title: parsed.title || parsed.courseTitle || standardNav?.title || flatNav?.title || topic,
                    id: uuidv4(),
                    createdAt: new Date().toISOString(),
                    vocabulary: parsed.vocabulary || [],
                    flashcards: parsed.flashcards || [],
                    exercises: parsed.exercises || { fillInBlanks: [], multipleChoice: [] },
                    readingSections: parsed.readingSections || [],
                    grammarLessons: parsed.grammarLessons || cheatCodeContent,
                    difficulty: parsed.difficulty || difficulty,
                    targetLanguage: parsed.targetLanguage || parsed.target_language || standardNav?.target_language || flatNav?.target_language || targetLanguage
                };
            }

            if (!userId) {
                setError("You must be signed in to import sets.");
                return;
            }
            addStudySet(newSet, userId);
            onSuccess();
            setTopic('');
            setGeneratedJson(null);
        } catch (err) {
            setError("Failed to import: " + (err as Error).message);
        }
    };

    return (
        <div className="h-full flex flex-col gap-4 md:gap-6 w-full overflow-y-auto pb-32">
            <div className="h-full flex flex-col gap-4 md:gap-6 w-full">

                {/* Header Area: Promo & API Key - Side by Side on desktop, only API Key on mobile */}
                <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 md:gap-6">

                    {/* Admin Toggle */}
                    {isAdmin && (
                        <div className="flex justify-end">
                            <button
                                onClick={() => setUseCustomKey(!useCustomKey)}
                                className="flex items-center gap-2 text-xs font-medium text-text-muted hover:text-primary transition-colors bg-bg-surface px-3 py-1.5 rounded-lg border border-border-default"
                            >
                                <Shield size={14} />
                                {useCustomKey ? "Using Custom Key Profile" : "Switch to Custom Key"}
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
                                            "px-4 py-2 rounded-md text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2",
                                            provider === 'gemini' ? "bg-info text-white shadow-lg" : "text-text-muted hover:text-text-primary"
                                        )}
                                    >
                                        <Cpu size={16} /> Gemini
                                    </button>
                                    <button
                                        onClick={() => setProvider('groq')}
                                        className={clsx(
                                            "px-4 py-2 rounded-md text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2",
                                            provider === 'groq' ? "bg-warning text-white shadow-lg" : "text-text-muted hover:text-text-primary"
                                        )}
                                    >
                                        <Zap size={16} /> Groq
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className={clsx("p-3 rounded-xl", provider === 'gemini' ? "bg-primary/20 text-primary" : "bg-warning/20 text-warning")}>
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
                                                if (provider === 'gemini' && apiKey && models.length === 0) fetchModels(apiKey);
                                            }}
                                            placeholder={provider === 'gemini' ? "Paste your Google Gemini API Key here" : "Paste your Groq API Key here"}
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
                                            <label className="text-xs text-text-muted block mb-1.5 font-medium uppercase tracking-wider">AI Model</label>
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
                                                        {models.map(m => (
                                                            <option key={m.name} value={m.name} className="bg-bg-surface">
                                                                {m.displayName || m.name.replace('models/', '')}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs text-slate-500">Default: gemini-1.5-flash</span>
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
                                                    {GROQ_MODELS.map(m => (
                                                        <option key={m.id} value={m.id} className="bg-[#0a0c14]">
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

                {/* Help Guide Accordion - Full Width Strip */}
                <div className="bg-bg-surface rounded-xl border border-border-default overflow-hidden">
                    <button
                        onClick={() => setShowHelp(!showHelp)}
                        className="w-full flex items-center justify-between p-4 hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-colors"
                    >
                        <div className="flex items-center gap-2 text-primary">
                            <HelpCircle size={18} />
                            <span className="font-medium text-sm">How to use AI Generator</span>
                        </div>
                    </button>

                    {showHelp && (
                        <div className="p-4 pt-0 text-sm text-text-muted border-t border-border-subtle bg-bg-surface/50">
                            <ol className="list-decimal list-inside space-y-2">
                                <li><strong>Get a Key:</strong> Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-primary hover:underline">Google AI Studio</a> and create a free API key.</li>
                                <li><strong>Paste Key:</strong> Paste it above. It's stored locally on your device.</li>
                                <li><strong>Select Mode:</strong> Choose "Vocabulary" for words/flashcards or "Reading" for stories.</li>
                                <li><strong>Enter Topic:</strong> Be specific! e.g., "Ordering at a French Bakery" or "Business Email Etiquette".</li>
                                <li><strong>Generate:</strong> Click generate and wait for the magic. Review and import!</li>
                            </ol>
                        </div>
                    )}
                </div>

                <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 min-h-0">
                    {/* Controls */}
                    <div className="bg-bg-surface rounded-2xl p-4 md:p-6 flex flex-col gap-4 md:gap-6">
                        {/* Mode Toggle - Always 2x2 grid */}
                        <div className="grid grid-cols-2 gap-2 md:gap-3">
                            <button
                                onClick={() => setMode('vocab')}
                                className={`relative p-3 rounded-xl border-2 transition-all overflow-hidden ${mode === 'vocab'
                                    ? 'bg-gradient-to-br from-primary/20 to-prosody/10 border-primary/50 text-text-primary shadow-lg'
                                    : 'bg-bg-surface border-border-default text-primary hover:bg-bg-elevated hover:border-primary/30'
                                    }`}
                            >
                                {mode === 'vocab' && <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-30 bg-primary" />}
                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`p-2 rounded-lg ${mode === 'vocab' ? 'bg-bg-base/50 text-primary' : 'bg-bg-elevated'}`}>
                                            <List className="w-5 h-5" />
                                        </div>
                                        <span className="font-bold">Vocabulary</span>
                                    </div>
                                    <p className="text-xs text-text-secondary">
                                        Words, definitions, and example sentences.
                                    </p>
                                </div>
                            </button>

                            <button
                                onClick={() => setMode('reading')}
                                className={`relative p-3 rounded-xl border-2 transition-all overflow-hidden ${mode === 'reading'
                                    ? 'bg-gradient-to-br from-info/20 to-reading/10 border-info/50 text-text-primary shadow-lg'
                                    : 'bg-bg-surface border-border-default text-info hover:bg-bg-elevated hover:border-info/30'
                                    }`}
                            >
                                {mode === 'reading' && <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-30 bg-info" />}
                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`p-2 rounded-lg ${mode === 'reading' ? 'bg-bg-base/50 text-info' : 'bg-bg-elevated'}`}>
                                            <BookOpen className="w-5 h-5" />
                                        </div>
                                        <span className="font-bold">Reading</span>
                                    </div>
                                    <p className="text-xs text-text-secondary">
                                        Short stories with comprehension questions.
                                    </p>
                                </div>
                            </button>

                            <button
                                onClick={() => setMode('cheat_codes')}
                                className={`relative p-3 rounded-xl border-2 transition-all overflow-hidden ${mode === 'cheat_codes'
                                    ? 'bg-gradient-to-br from-accent/20 to-warning/10 border-accent/50 text-text-primary shadow-lg'
                                    : 'bg-bg-surface border-border-default text-accent hover:bg-bg-elevated hover:border-accent/30'
                                    }`}
                            >
                                {mode === 'cheat_codes' && <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-30 bg-accent" />}
                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`p-2 rounded-lg ${mode === 'cheat_codes' ? 'bg-bg-base/50 text-accent' : 'bg-bg-elevated'}`}>
                                            <Zap className="w-5 h-5" />
                                        </div>
                                        <span className="font-bold">Cheat Codes</span>
                                    </div>
                                    <p className="text-xs text-text-secondary">
                                        Deconstruct grammar with hacker logic.
                                    </p>
                                </div>
                            </button>

                            <button
                                onClick={() => setMode('blueprints')}
                                className={`relative p-3 rounded-xl border-2 transition-all overflow-hidden ${mode === 'blueprints'
                                    ? 'bg-gradient-to-br from-blueprint/20 to-primary/10 border-blueprint/50 text-text-primary shadow-lg'
                                    : 'bg-bg-surface border-border-default text-blueprint hover:bg-bg-elevated hover:border-blueprint/30'
                                    }`}
                            >
                                {mode === 'blueprints' && <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-30 bg-blueprint" />}
                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`p-2 rounded-lg ${mode === 'blueprints' ? 'bg-bg-base/50 text-blueprint' : 'bg-bg-elevated'}`}>
                                            <GraduationCap className="w-5 h-5" />
                                        </div>
                                        <span className="font-bold">Blueprints</span>
                                    </div>
                                    <p className="text-xs text-text-secondary">
                                        Complete learning modules with immersion.
                                    </p>
                                </div>
                            </button>
                        </div>

                        <div>
                            <label className="text-sm text-text-primary block mb-2">Topic</label>
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder={mode === 'vocab' ? "e.g., Ordering Coffee" : mode === 'reading' ? "e.g., A Mystery Story" : mode === 'cheat_codes' ? "e.g., The Subjunctive Mood" : "e.g., Daily Routines"}
                                className="w-full bg-bg-surface border border-border-default rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-primary/50 transition-colors"
                            />
                        </div>

                        {/* Image Upload Area */}
                        <div>
                            <label className="text-sm text-text-primary block mb-2">Source Material (Optional)</label>

                            {!selectedImage ? (
                                <div className="relative group">
                                    <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-info/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <label className="relative flex items-center justify-center gap-3 w-full p-4 border-2 border-dashed border-border-default rounded-xl cursor-pointer hover:border-primary/50 hover:bg-bg-elevated transition-all">
                                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                            <ImagePlus size={20} />
                                        </div>
                                        <div className="text-left">
                                            <span className="block text-sm font-bold text-text-primary group-hover:text-primary transition-colors">Snap to Study</span>
                                            <span className="block text-xs text-text-muted">Upload a menu, page, or scene</span>
                                        </div>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            ) : (
                                <div className="relative rounded-xl overflow-hidden border border-border-default group">
                                    <img src={selectedImage} alt="Preview" className="w-full h-32 object-cover opacity-80" />
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={clearImage}
                                            className="p-2 bg-red-500/80 rounded-full text-white hover:bg-red-500 transform hover:scale-110 transition-all"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 rounded text-xs text-white font-medium flex items-center gap-1">
                                        <Check size={10} className="text-primary" />
                                        Image Attached
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <label className="text-sm text-text-primary block mb-2">Your Native Language</label>
                                <div className="relative">
                                    <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                                    <select
                                        value={sourceLanguage}
                                        onChange={(e) => setSourceLanguage(e.target.value)}
                                        className="w-full bg-bg-surface border border-border-default rounded-xl pl-10 pr-4 py-3 text-text-primary focus:outline-none focus:border-primary/50 appearance-none"
                                    >
                                        <option value="English" className="bg-bg-elevated">English</option>
                                        <option value="German" className="bg-bg-elevated">German</option>
                                        <option value="Spanish" className="bg-bg-elevated">Spanish</option>
                                        <option value="French" className="bg-bg-elevated">French</option>
                                        <option value="Italian" className="bg-bg-elevated">Italian</option>
                                        <option value="Japanese" className="bg-bg-elevated">Japanese</option>
                                        <option value="Chinese" className="bg-bg-elevated">Chinese</option>
                                        <option value="Korean" className="bg-bg-elevated">Korean</option>
                                        <option value="Russian" className="bg-bg-elevated">Russian</option>
                                        <option value="Portuguese" className="bg-bg-elevated">Portuguese</option>
                                        <option value="Hindi" className="bg-bg-elevated">Hindi</option>
                                        <option value="Telugu" className="bg-bg-elevated">Telugu</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm text-text-primary block mb-2">Language to Learn</label>
                                <div className="relative">
                                    <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                                    <select
                                        value={targetLanguage}
                                        onChange={(e) => setTargetLanguage(e.target.value)}
                                        className="w-full bg-bg-surface border border-border-default rounded-xl pl-10 pr-4 py-3 text-text-primary focus:outline-none focus:border-primary/50 appearance-none"
                                    >
                                        <option value="English" className="bg-bg-elevated">English</option>
                                        <option value="German" className="bg-bg-elevated">German</option>
                                        <option value="Spanish" className="bg-bg-elevated">Spanish</option>
                                        <option value="French" className="bg-bg-elevated">French</option>
                                        <option value="Italian" className="bg-bg-elevated">Italian</option>
                                        <option value="Japanese" className="bg-bg-elevated">Japanese</option>
                                        <option value="Chinese" className="bg-bg-elevated">Chinese</option>
                                        <option value="Korean" className="bg-bg-elevated">Korean</option>
                                        <option value="Russian" className="bg-bg-elevated">Russian</option>
                                        <option value="Portuguese" className="bg-bg-elevated">Portuguese</option>
                                        <option value="Hindi" className="bg-bg-elevated">Hindi</option>
                                        <option value="Telugu" className="bg-bg-elevated">Telugu</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm text-text-primary block mb-2">Difficulty</label>
                                <select
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value)}
                                    className="w-full bg-bg-surface border border-border-default rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-primary/50 appearance-none"
                                >
                                    <option value="Beginner" className="bg-bg-elevated">Beginner (A1-A2)</option>
                                    <option value="Intermediate" className="bg-bg-elevated">Intermediate (B1-B2)</option>
                                    <option value="Advanced" className="bg-bg-elevated">Advanced (C1-C2)</option>
                                </select>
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
                                    {/* Tone Selection */}
                                    <div>
                                        <label className="text-xs text-text-muted block mb-2">Tone / Style</label>
                                        <div className="flex gap-2">
                                            {['Neutral', 'Formal', 'Informal', 'Humorous'].map((t) => (
                                                <button
                                                    key={t}
                                                    onClick={() => setTone(t)}
                                                    className={clsx(
                                                        "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                                                        tone === t
                                                            ? "bg-primary/20 border-primary/50 text-primary"
                                                            : "bg-bg-surface border-border-default text-text-muted hover:bg-bg-elevated"
                                                    )}
                                                >
                                                    {t}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Mode Specific Options */}
                                    {mode === 'blueprints' && (
                                        <div className="space-y-2">
                                            <label className="text-xs text-text-muted block mb-2">Learning Style</label>
                                            <select
                                                value={learningStyle}
                                                onChange={(e) => setLearningStyle(e.target.value)}
                                                className="w-full bg-bg-surface border border-border-default rounded-xl px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary/50"
                                            >
                                                <option value="General" className="bg-bg-elevated">General</option>
                                                <option value="Travel Survival" className="bg-bg-elevated">Travel Survival</option>
                                                <option value="Business Professional" className="bg-bg-elevated">Business Professional</option>
                                                <option value="Casual / Street Slang" className="bg-bg-elevated">Casual / Street Slang</option>
                                                <option value="Romantic / Dating" className="bg-bg-elevated">Romantic / Dating</option>
                                                <option value="Academic / Literary" className="bg-bg-elevated">Academic / Literary</option>
                                            </select>
                                        </div>
                                    )}

                                    {/* Mode Specific Options */}
                                    {mode === 'vocab' && (
                                        <div>
                                            <div className="flex justify-between text-xs text-slate-400 mb-2">
                                                <span>Vocabulary Count</span>
                                                <span className="text-emerald-400">{vocabCount} items</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="5"
                                                max="50"
                                                step="5"
                                                value={vocabCount}
                                                onChange={(e) => setVocabCount(parseInt(e.target.value, 10))}
                                                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                            />
                                        </div>
                                    )}

                                    {mode === 'reading' && (
                                        <div>
                                            <div className="flex justify-between text-xs text-slate-400 mb-2">
                                                <span>Story Length</span>
                                                <span className="text-emerald-400">{readingLength} sentences</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="5"
                                                max="40"
                                                value={readingLength}
                                                onChange={(e) => setReadingLength(parseInt(e.target.value, 10))}
                                                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                            />
                                        </div>
                                    )}

                                    {mode === 'cheat_codes' && (
                                        <div className="space-y-4">
                                            <div>
                                                <div className="flex justify-between text-xs text-slate-400 mb-2">
                                                    <span>Example Sentences</span>
                                                    <span className="text-emerald-400">{grammarExamples} examples</span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="3"
                                                    max="10"
                                                    value={grammarExamples}
                                                    onChange={(e) => setGrammarExamples(parseInt(e.target.value, 10))}
                                                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs text-slate-400 block mb-2">Scenario Context</label>
                                                <select
                                                    value={scenarioType}
                                                    onChange={(e) => setScenarioType(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                                >
                                                    <option value="General" className="bg-slate-900">General</option>
                                                    <option value="Business" className="bg-slate-900">Business / Professional</option>
                                                    <option value="Travel" className="bg-slate-900">Travel / Tourism</option>
                                                    <option value="Academic" className="bg-slate-900">Academic</option>
                                                    <option value="Casual" className="bg-slate-900">Casual Conversation</option>
                                                    <option value="Medical" className="bg-slate-900">Medical</option>
                                                </select>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="mt-auto flex flex-col gap-3">
                            {/* Usage Badge Area */}
                            {!useCustomKey && (
                                <div className="flex items-center justify-between px-1">
                                    <span className="text-xs text-text-muted font-medium uppercase tracking-wider">Daily Usage</span>
                                    <UsageBadge feature="ai_generations" compact />
                                </div>
                            )}

                            {error && (
                                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
                                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                                    <p>{error}</p>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    onClick={handleGenerate}
                                    disabled={isLoading || !topic || ((isAdmin && useCustomKey) && ((provider === 'gemini' && !apiKey) || (provider === 'groq' && !groqKey))) || (!useCustomKey && isLimitReached('ai_generations'))}
                                    className={clsx(
                                        "flex-1 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg",
                                        isLoading || !topic || ((isAdmin && useCustomKey) && ((provider === 'gemini' && !apiKey) || (provider === 'groq' && !groqKey))) || (!useCustomKey && isLimitReached('ai_generations'))
                                            ? "bg-bg-elevated text-text-disabled cursor-not-allowed"
                                            : "bg-gradient-to-r from-emerald-500 to-teal-500 text-text-primary shadow-lg shadow-emerald-500/20 hover:scale-[1.02]"
                                    )}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 size={24} className="animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            {generatedJson ? <RefreshCw size={20} /> : <Sparkles size={24} />}
                                            {generatedJson ? 'Regenerate' : `Generate ${mode === 'vocab' ? 'Vocab' : mode === 'reading' ? 'Story' : mode === 'cheat_codes' ? 'Cheat Code' : 'Blueprint'}`}
                                        </>
                                    )}
                                </button>

                                {generatedJson && !isLoading && (
                                    <button
                                        onClick={handleImport}
                                        className="flex-1 py-4 bg-bg-elevated hover:bg-bg-surface text-text-primary rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg border border-border-default hover:border-border-strong"
                                    >
                                        <Save size={24} />
                                        Import Set
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="bg-bg-surface rounded-2xl p-6 flex flex-col relative overflow-hidden">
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
                                            Your {mode === 'vocab' ? 'vocabulary list' : mode === 'reading' ? 'story' : mode === 'cheat_codes' ? 'cheat code sheet' : 'blueprint'} is ready.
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
                                    <div className="flex-1 bg-[#02040a] rounded-xl p-4 overflow-y-auto mb-4 border border-white/10 animate-in slide-in-from-top-2">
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
                                        The quality of the output depends on your imagination. Be specific, weird, practical, or wild.
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    {(mode === 'vocab' ? [
                                        { emoji: '🏥', text: "The ER Vocabulary Kit: Medical terms for a foreign emergency room" },
                                        { emoji: '🍳', text: "The Kitchen Arsenal: Cooking verbs and utensil names for any recipe" },
                                        { emoji: '🔧', text: "The Handyman's Lexicon: Tools and 20 ways to say 'it's broken'" },
                                        { emoji: '💼', text: "The Corporate Mask: Office jargon for 'I'm drowning in work'" },
                                        { emoji: '🌿', text: "The Nature Whisperer: Flora, fauna, and weather for poetic conversations" },
                                        { emoji: '🎭', text: "The Emotion Palette: 20 shades of 'happy' and 'sad' beyond basics" },
                                        { emoji: '🛒', text: "The Market Haggler's Cheat Sheet: Numbers and bargaining phrases" },
                                        { emoji: '🚗', text: "The Road Trip Survival Kit: Car parts and 'we're lost' vocabulary" },
                                        { emoji: '👗', text: "The Fashionista's Glossary: Clothing, fabrics, and fitting room phrases" },
                                        { emoji: '🍷', text: "The Sommelier's Tongue: Wine and sophisticated dining vocabulary" }
                                    ] : mode === 'reading' ? [
                                        { emoji: '🌃', text: "The Cyberpunk Noir: A high-speed chase through Neo-Seoul using heavy street slang" },
                                        { emoji: '📰', text: "The Editorial Sting: A news report where 'Truth' is hidden behind formal distancing" },
                                        { emoji: '🍱', text: "The Rhythmic Narrative: Every sentence follows a 'Bento-Box' structure" },
                                        { emoji: '😏', text: "The Sarcastic Dialogue: 'Thank you' means 'I hate this'" },
                                        { emoji: '⚖️', text: "The Legal X-Ray: A complex rental contract deconstructed" },
                                        { emoji: '👨‍🍳', text: "The Chef's Secret: Verbs hidden in 'Noun-Heavy' formal structures" },
                                        { emoji: '💭', text: "The Inner Monologue: Messy, fast, highly 'native' private thoughts" },
                                        { emoji: '🤖', text: "The Technical Briefing: Dense subordinate clauses and passive voice" },
                                        { emoji: '👻', text: "The Ghost Story: Atmospheric inversions to build tension" },
                                        { emoji: '💌', text: "The Lost Letter: Old-fashioned literary hacks we never see in texts" }
                                    ] : mode === 'cheat_codes' ? [
                                        { emoji: '🌀', text: "The Reality Glitch: The Spanish Subjunctive feels like a reality I can't enter" },
                                        { emoji: '🧩', text: "The Word-Order Tetris: Why does the German verb jump to the end?" },
                                        { emoji: '🔮', text: "The Particle Mystery: These tiny Japanese particles (wa/ga) change everything" },
                                        { emoji: '⏳', text: "The Time-Travel Dial: Talking about 'what would have happened'" },
                                        { emoji: '🎲', text: "The Gender Coin-Flip: Stop guessing if a table is 'he' or 'she'" },
                                        { emoji: '🤖', text: "The Ghost in the Machine: Why does my literal translation sound robotic?" },
                                        { emoji: '🎯', text: "The Case System Cipher: Decoding the Dative as a 'Target Tool'" },
                                        { emoji: '🔄', text: "The Vowel Swap Hack: How one letter flips a statement into a command" },
                                        { emoji: '🔓', text: "The 80/20 Verb Engine: The 5 irregular verbs powering 80% of daily talk" },
                                        { emoji: '🪤', text: "The Preposition Trap: 'Dream with' vs 'Dream of'" }
                                    ] : [ // Blueprints
                                        { emoji: '🏠', text: "The Hostile Landlord: Recover your security deposit" },
                                        { emoji: '🛍️', text: "The Ginza Return: Return a luxury item in Tokyo without a receipt" },
                                        { emoji: '🍾', text: "The Passive-Aggressive Roommate: Confront about bottles in the kitchen" },
                                        { emoji: '🛂', text: "The Border Checkpoint: Convince the officer with only a digital ID" },
                                        { emoji: '💰', text: "The Salary Standoff: Negotiate a 15% raise" },
                                        { emoji: '🍝', text: "The Overbearing Nonna: Refuse a third plate of pasta politely" },
                                        { emoji: '🇫🇷', text: "The Accidental Insult: You used 'Tu' instead of 'Vous' with a French VIP" },
                                        { emoji: '🧵', text: "The Market Haggle: Get an antique rug in Cairo for 40% less" },
                                        { emoji: '💔', text: "The Dating Minefield: End a first date in Madrid gracefully" },
                                        { emoji: '🎉', text: "The VIP Shortcut: Convince a Seoul bouncer your friend is inside" }
                                    ]).map((example, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setTopic(example.text)}
                                            className="w-full text-left p-3 rounded-xl bg-bg-elevated hover:bg-bg-surface border border-border-default hover:border-primary/30 transition-all group"
                                        >
                                            <div className="flex items-start gap-3">
                                                <span className="text-lg grayscale group-hover:grayscale-0 transition-all">{example.emoji}</span>
                                                <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">{example.text}</span>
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
            </div>
            {/* Limit Modal */}
            <LimitModal
                isOpen={showLimitModal || (!useCustomKey && isLimitReached('ai_generations') && !generatedJson)}
                onClose={() => setShowLimitModal(false)}
                feature="ai_generations"
            />
        </div>
    );
};

export default AIGenerator;
