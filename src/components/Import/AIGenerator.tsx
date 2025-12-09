import React, { useState, useEffect } from 'react';
import { Sparkles, BookOpen, MessageSquare, Languages, Loader2, AlertCircle, Check, RefreshCw, Save, ChevronDown, ChevronUp, Cpu, Zap } from 'lucide-react';
import { clsx } from 'clsx';

interface AIGeneratorProps {
    onGenerate: (data: any) => void;
    onClose: () => void;
}

const GROQ_MODELS = [
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fast)' },
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
];

// Prompts copied from JsonImporter to ensure consistency
const SYSTEM_PROMPT_VOCAB = `
You are a language learning content generator. Output ONLY valid JSON.
Schema:
{
  "title": "Topic Name",
  "targetLanguage": "German",
  "vocabulary": [
    { 
      "word": "Apfel", 
      "translation": "Apple", 
      "exampleSentence": "Ich esse einen Apfel.", 
      "grammarTip": "Masculine noun (der Apfel)",
      "morphology": [
        { "segment": "Apfel", "gloss": "apple", "type": "root" }
      ]
    }
  ],
  "flashcards": [
    { "front": "Apfel", "back": "Apple" }
  ],
  "exercises": {
    "fillInBlanks": [
        { "id": "unique_id_1", "question": "Ich esse einen ___.", "answer": "Apfel" }
    ],
    "multipleChoice": [
        { "id": "unique_id_2", "question": "What is 'Apple'?", "answer": "Apfel", "options": ["Apfel", "Birne", "Banane"] }
    ]
  }
}
Generate 10-15 vocab items, flashcards, and mixed exercises.
`;

const SYSTEM_PROMPT_READING = `
You are a language learning content generator. Output ONLY valid JSON.
Schema:
{
  "title": "Story Title",
  "targetLanguage": "German",
  "readingSections": [
    {
      "id": "unique_section_id",
      "title": "Chapter 1",
      "targetLanguage": "German", // Optional, inherits from set
      "mode": "Story", // or "Conversation"
      "content": [
        {
          "id": "sent_1",
          "speaker": "Narrator", // Optional for Story, Required for Conversation
          "sentence": "Der alte Mann saß auf der Bank.",
          "translation": "The old man sat on the bench.",
          "formationNote": "Verb 'saß' is in Präteritum (past tense). Do not just define words. Explain the structure. (Example: 'Notice that the adjective comes after the noun here, which is common in this language.') If it is a dialogue, explain the social tone (e.g., 'This is a formal way to ask, appropriate for a waiter.').",
          "smartLesson": {
            "construction": "clause: Subject (Der alte Mann) + Verb (saß) + Place (auf der Bank). This is the most important part. Explain the grammar lesson about this construction for example why verb is before adjective. Do not be generic. Bad Construction Note: 'This is a verb.' Good Construction Note: 'Notice that the verb 'kaufe' is at the start because this is a Yes/No question'",
            "constructionNote": "explain the above construction grammar tips in words",
            "situation": "Narrative past tense, used in written stories. Bad Situation Note: 'Used in German.' Good Situation Note: 'This phrase is very polite. Use it with strangers or bosses, but never with close friends.'"
          },
          "grammarTags": ["Präteritum", "Dative Preposition"],
          "grammarAnalysis": [
             { "segment": "Der alte Mann", "color": "blue", "label": "Subject" },
             { "segment": "saß", "color": "red", "label": "Verb" },
             { "segment": "auf der Bank", "color": "green", "label": "Place" }
          ]
        }
      ]
    }
  ]
}
Generate a short story or conversation with 8-12 sentences.
For "Story" mode, ensure sentences flow naturally like a book paragraph.
For "Conversation" mode, include "speaker" names.
Color Rules for grammarAnalysis:
"blue": Subject / Actor
"red": Verb / Action
"green": Object / Receiver / Place / Time
"yellow": Adjectives, Adverbs, Connectors
"gray": Other
`;

const SYSTEM_PROMPT_GRAMMAR = `
You are an expert Applied Linguist and Curriculum Designer specializing in Second Language Acquisition (SLA).
Your goal is to generate a high-quality, modern grammar lesson structured in strict JSON format using the PPP Method (Presentation, Practice, Production).

Pedagogical Guidelines:
1. Context First: Always start with a functional "Hook" (a situation where the grammar is strictly necessary).
2. Inductive Approach: Prioritize showing examples before explaining the rule.
3. Contrastive Analysis: Explicitly highlight "false friends" or common errors learners make with this specific topic.
4. Tone: Encouraging, clear, and culturally relevant to the target language.
5. Linguistic Precision: Use Universal Dependencies for structure and Leipzig Glossing Rules for morphology (split roots/suffixes).

Output ONLY valid JSON.
Schema:
{
  "title": "Topic Name",
  "targetLanguage": "German",
  "difficulty": "B1",
  "grammarLessons": [
    {
      "lesson_meta": {
        "topic_id": "unique_id",
        "target_language": "German",
        "topic_name": "Topic Name",
        "cefr_level": "B1",
        "learning_objective": "By the end of this lesson..."
      },
      "pedagogy": {
        "hook": {
          "description": "Short scenario...",
          "content": "Dialogue or story...",
          "audio_script": "Optional script..."
        },
        "inductive_discovery": {
          "description": "Examples...",
          "examples": [
            { 
              "sentence": "...", 
              "translation": "...", 
              "highlight_indices": [0, 5],
              "morphology": [
                { "segment": "...", "gloss": "...", "type": "root" },
                { "segment": "...", "gloss": "...", "type": "suffix" }
              ]
            }
          ]
        },
        "deductive_explanation": {
          "morphology": { "description": "...", "formula": "...", "exceptions": ["..."] },
          "pragmatics": { "description": "...", "usage_notes": "..." }
        },
        "contrastive_analysis": {
          "description": "Common mistakes...",
          "common_pitfalls": [
            { "incorrect": "...", "correct": "...", "explanation": "..." }
          ]
        }
      },
      "practice": {
        "scaffolded_exercises": [
          { "type": "multiple_choice", "question": "...", "options": ["..."], "correct_answer": "...", "hint": "..." }
        ]
      }
    }
  ],
  "vocabulary": [
    { "word": "...", "translation": "...", "exampleSentence": "...", "grammarTip": "..." }
  ],
  "flashcards": [
    { "front": "...", "back": "..." }
  ],
  "readingSections": [
    {
      "id": "reading_1",
      "title": "Short Story",
      "targetLanguage": "German",
      "mode": "Story",
      "content": [
        {
          "id": "sent_1",
          "speaker": "Narrator",
          "sentence": "...",
          "translation": "...",
          "formationNote": "...",
          "smartLesson": { "construction": "...", "situation": "..." },
          "grammarTags": ["..."]
        }
      ]
    }
  ],
  "exercises": {
    "fillInBlanks": [ { "id": "...", "question": "...", "answer": "..." } ],
    "multipleChoice": [ { "id": "...", "question": "...", "answer": "...", "options": ["..."] } ]
  }
}
Generate a complete lesson with 5 vocab items, 5 flashcards, 1 short story (5-8 sentences), and 5 exercises of each type.
`;

const AIGenerator: React.FC<AIGeneratorProps> = ({ onGenerate, onClose }) => {
    const [mode, setMode] = useState<'vocab' | 'reading' | 'grammar'>('vocab');
    const [topic, setTopic] = useState('');
    const [targetLanguage, setTargetLanguage] = useState('Spanish');
    const [difficulty, setDifficulty] = useState('Beginner');
    const [count, setCount] = useState(10);
    const [scenarioType, setScenarioType] = useState('General');
    const [grammarExamples, setGrammarExamples] = useState(3);

    // API & Provider State
    const [provider, setProvider] = useState<'gemini' | 'groq'>('gemini');
    const [apiKey, setApiKey] = useState(''); // Gemini Key
    const [groqKey, setGroqKey] = useState(''); // Groq Key
    const [selectedGroqModel, setSelectedGroqModel] = useState(GROQ_MODELS[0].id);

    // Dynamic Gemini Models
    const [geminiModels, setGeminiModels] = useState<any[]>([]);
    const [selectedGeminiModel, setSelectedGeminiModel] = useState('');
    const [isLoadingModels, setIsLoadingModels] = useState(false);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedJson, setGeneratedJson] = useState<string | null>(null);
    const [showPreview, setShowPreview] = useState(false);

    useEffect(() => {
        const storedGemini = localStorage.getItem('gemini_api_key');
        const storedGroq = localStorage.getItem('groq_api_key');
        if (storedGemini) setApiKey(storedGemini);
        if (storedGroq) setGroqKey(storedGroq);
    }, []);

    // Fetch Gemini Models
    useEffect(() => {
        if (provider === 'gemini' && apiKey) {
            fetchGeminiModels(apiKey);
        }
    }, [provider, apiKey]);

    const fetchGeminiModels = async (key: string) => {
        setIsLoadingModels(true);
        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
            if (!response.ok) return;
            const data = await response.json();
            const available = data.models?.filter((m: any) =>
                m.supportedGenerationMethods?.includes('generateContent')
            ) || [];
            setGeminiModels(available);

            // Auto-select best model
            const preferred = available.find((m: any) => m.name.includes('gemini-2.0-flash')) ||
                available.find((m: any) => m.name.includes('gemini-1.5-pro')) ||
                available.find((m: any) => m.name.includes('gemini-1.5-flash'));

            if (preferred) setSelectedGeminiModel(preferred.name);
            else if (available.length > 0) setSelectedGeminiModel(available[0].name);

        } catch (e) {
            console.error("Failed to fetch models", e);
        } finally {
            setIsLoadingModels(false);
        }
    };

    const handleKeyChange = (val: string) => {
        if (provider === 'gemini') {
            setApiKey(val);
            localStorage.setItem('gemini_api_key', val);
        } else {
            setGroqKey(val);
            localStorage.setItem('groq_api_key', val);
        }
    };

    const activeKey = provider === 'gemini' ? apiKey : groqKey;

    const handleGenerate = async () => {
        if (!activeKey) {
            setError("Please enter an API Key");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedJson(null);

        try {
            let systemPrompt = '';
            let userPrompt = '';

            if (mode === 'vocab') {
                systemPrompt = SYSTEM_PROMPT_VOCAB;
                userPrompt = `Topic: ${topic}\nTarget Language: ${targetLanguage}\nLevel: ${difficulty}\nCount: ${count} words`;
            } else if (mode === 'reading') {
                systemPrompt = SYSTEM_PROMPT_READING;
                userPrompt = `Topic: ${topic}\nTarget Language: ${targetLanguage}\nLevel: ${difficulty}\nScenario: ${scenarioType}`;
            } else {
                systemPrompt = SYSTEM_PROMPT_GRAMMAR;
                userPrompt = `Topic: ${topic}\nTarget Language: ${targetLanguage}\nLevel: ${difficulty}\nExamples: ${grammarExamples}`;
            }

            let resultText = '';

            if (provider === 'gemini') {
                const modelToUse = selectedGeminiModel || 'models/gemini-1.5-flash';
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${modelToUse}:generateContent?key=${activeKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [
                                { text: systemPrompt },
                                { text: userPrompt }
                            ]
                        }],
                        generationConfig: { responseMimeType: "application/json" }
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error?.message || "Gemini API Error");
                }
                const data = await response.json();
                resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            } else {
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
                resultText = data.choices?.[0]?.message?.content;
            }

            if (!resultText) throw new Error("No content generated");

            // Validate JSON
            try {
                JSON.parse(resultText);
                setGeneratedJson(resultText);
            } catch (e) {
                throw new Error("AI generated invalid JSON. Please try again.");
            }

        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleImport = () => {
        if (generatedJson) {
            try {
                const parsed = JSON.parse(generatedJson);

                let dataToPass = parsed;

                if (mode === 'vocab') {
                    // JsonImporter expects array of items for 'vocabulary' type
                    dataToPass = (parsed.vocabulary || []).map((item: any) => ({
                        term: item.word,
                        definition: item.translation,
                        example: item.exampleSentence
                    }));
                } else if (mode === 'reading') {
                    // For reading, we'll just take the first sentence of the first section as 'content' 
                    // because that's all the importer supports currently.
                    const firstSection = parsed.readingSections?.[0];
                    const firstSentence = firstSection?.content?.[0]?.sentence || '';
                    dataToPass = {
                        title: parsed.title,
                        content: firstSentence
                    };
                } else {
                    // Grammar
                    // Importer expects array of questions for multiple choice
                    dataToPass = parsed.exercises?.multipleChoice || [];
                }

                onGenerate({
                    type: mode === 'vocab' ? 'vocabulary' : mode,
                    data: dataToPass,
                    topic: parsed.title || topic,
                    language: targetLanguage
                });
            } catch (e) {
                setError("Failed to parse generated content for import.");
            }
        }
    };

    return (
        <div className="h-full flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Sparkles className="text-emerald-400" />
                        AI Generator
                    </h2>
                    <p className="text-slate-400 text-sm">Create custom study sets instantly.</p>
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-white">
                    Close
                </button>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
                {/* Controls */}
                <div className="glass-panel rounded-2xl p-6 flex flex-col gap-6 overflow-y-auto">

                    {/* Provider Selection */}
                    <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                        <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-3 block">AI Provider</label>
                        <div className="flex gap-2 mb-4">
                            <button
                                onClick={() => setProvider('gemini')}
                                className={clsx(
                                    "flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                                    provider === 'gemini' ? "bg-blue-500 text-white shadow-lg" : "bg-white/5 text-slate-400 hover:text-white"
                                )}
                            >
                                <Cpu size={14} /> Gemini
                            </button>
                            <button
                                onClick={() => setProvider('groq')}
                                className={clsx(
                                    "flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                                    provider === 'groq' ? "bg-orange-500 text-white shadow-lg" : "bg-white/5 text-slate-400 hover:text-white"
                                )}
                            >
                                <Zap size={14} /> Groq
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="text-xs text-slate-500 block mb-1">
                                    {provider === 'gemini' ? 'Gemini API Key' : 'Groq API Key'}
                                </label>
                                <input
                                    type="password"
                                    value={activeKey}
                                    onChange={(e) => handleKeyChange(e.target.value)}
                                    placeholder={provider === 'gemini' ? "AIzaSy..." : "gsk_..."}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                />
                            </div>

                            {provider === 'groq' && (
                                <div>
                                    <label className="text-xs text-slate-500 block mb-1">Model</label>
                                    <select
                                        value={selectedGroqModel}
                                        onChange={(e) => setSelectedGroqModel(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                    >
                                        {GROQ_MODELS.map(m => (
                                            <option key={m.id} value={m.id} className="bg-slate-900">{m.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {provider === 'gemini' && (
                                <div>
                                    <label className="text-xs text-slate-500 block mb-1">Model</label>
                                    {isLoadingModels ? (
                                        <div className="text-xs text-slate-500 animate-pulse py-2">Loading models...</div>
                                    ) : (
                                        <select
                                            value={selectedGeminiModel}
                                            onChange={(e) => setSelectedGeminiModel(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                        >
                                            {geminiModels.length > 0 ? (
                                                geminiModels.map(m => (
                                                    <option key={m.name} value={m.name} className="bg-slate-900">
                                                        {m.displayName || m.name.split('/').pop()}
                                                    </option>
                                                ))
                                            ) : (
                                                <option value="" className="bg-slate-900">Default (Gemini 1.5 Flash)</option>
                                            )}
                                        </select>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mode Selection */}
                    <div>
                        <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-3 block">Generation Mode</label>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { id: 'vocab', label: 'Vocabulary', icon: BookOpen },
                                { id: 'reading', label: 'Reading', icon: Languages },
                                { id: 'grammar', label: 'Grammar', icon: MessageSquare },
                            ].map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setMode(item.id as any)}
                                    className={clsx(
                                        "p-3 rounded-xl flex flex-col items-center gap-2 transition-all border",
                                        mode === item.id
                                            ? "bg-emerald-500/20 border-emerald-500/50 text-white"
                                            : "bg-white/5 border-transparent hover:bg-white/10 text-slate-400"
                                    )}
                                >
                                    <item.icon size={20} />
                                    <span className="text-xs font-medium">{item.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Common Inputs */}
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs text-slate-400 block mb-2">Topic / Theme</label>
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder="e.g., Travel, Food, Business..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs text-slate-400 block mb-2">Target Language</label>
                                <select
                                    value={targetLanguage}
                                    onChange={(e) => setTargetLanguage(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                >
                                    <option value="English" className="bg-slate-900">English</option>
                                    <option value="Spanish" className="bg-slate-900">Spanish</option>
                                    <option value="French" className="bg-slate-900">French</option>
                                    <option value="German" className="bg-slate-900">German</option>
                                    <option value="Japanese" className="bg-slate-900">Japanese</option>
                                    <option value="Chinese" className="bg-slate-900">Chinese</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-slate-400 block mb-2">Difficulty</label>
                                <select
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                >
                                    <option value="Beginner" className="bg-slate-900">Beginner (A1-A2)</option>
                                    <option value="Intermediate" className="bg-slate-900">Intermediate (B1-B2)</option>
                                    <option value="Advanced" className="bg-slate-900">Advanced (C1-C2)</option>
                                </select>
                            </div>
                        </div>

                        {/* Mode Specific Inputs */}
                        {mode === 'vocab' && (
                            <div>
                                <label className="text-xs text-slate-400 block mb-2">Word Count: {count}</label>
                                <input
                                    type="range"
                                    min="5"
                                    max="20"
                                    value={count}
                                    onChange={(e) => setCount(parseInt(e.target.value))}
                                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                />
                            </div>
                        )}

                        {mode === 'reading' && (
                            <div>
                                <label className="text-xs text-slate-400 block mb-2">Scenario Context</label>
                                <select
                                    value={scenarioType}
                                    onChange={(e) => setScenarioType(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                >
                                    <option value="General" className="bg-slate-900">General</option>
                                    <option value="Business" className="bg-slate-900">Business</option>
                                    <option value="Travel" className="bg-slate-900">Travel</option>
                                    <option value="Academic" className="bg-slate-900">Academic</option>
                                    <option value="Casual" className="bg-slate-900">Casual</option>
                                </select>
                            </div>
                        )}

                        {mode === 'grammar' && (
                            <div>
                                <label className="text-xs text-slate-400 block mb-2">Examples Count: {grammarExamples}</label>
                                <input
                                    type="range"
                                    min="1"
                                    max="5"
                                    value={grammarExamples}
                                    onChange={(e) => setGrammarExamples(parseInt(e.target.value))}
                                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                />
                            </div>
                        )}
                    </div>

                    <div className="mt-auto flex flex-col gap-3">
                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
                                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                                <p>{error}</p>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={handleGenerate}
                                disabled={isLoading || !topic || !activeKey}
                                className={clsx(
                                    "flex-1 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg",
                                    isLoading || !topic || !activeKey
                                        ? "bg-white/5 text-slate-500 cursor-not-allowed"
                                        : "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20 hover:scale-[1.02]"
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
                                        {generatedJson ? 'Regenerate' : `Generate ${mode === 'vocab' ? 'Vocab' : mode === 'reading' ? 'Story' : 'Lesson'}`}
                                    </>
                                )}
                            </button>

                            {generatedJson && !isLoading && (
                                <button
                                    onClick={handleImport}
                                    className="flex-1 py-4 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg border border-white/10 hover:border-white/20"
                                >
                                    <Save size={24} />
                                    Import Set
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Preview */}
                <div className="glass-panel rounded-2xl p-6 flex flex-col relative overflow-hidden">
                    {generatedJson ? (
                        <>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-white font-bold flex items-center gap-2">
                                    <Check size={18} className="text-emerald-400" />
                                    Content Generated!
                                </h3>
                                <button
                                    onClick={() => setShowPreview(!showPreview)}
                                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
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
                                    <h4 className="text-xl font-bold text-white mb-2">Ready to Import</h4>
                                    <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">
                                        Your {mode === 'vocab' ? 'vocabulary list' : mode === 'reading' ? 'story' : 'grammar lesson'} is ready.
                                        Click "Import Set" to add it to your library.
                                    </p>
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
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-center p-8">
                            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                                <Sparkles size={40} className="opacity-20" />
                            </div>
                            <h3 className="text-lg font-medium text-white mb-2">AI Generator</h3>
                            <p className="max-w-xs mx-auto">
                                Enter a topic and let AI create a custom study set for you in seconds.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIGenerator;
