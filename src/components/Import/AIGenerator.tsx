import React, { useState, useEffect } from 'react';
import { Sparkles, BookOpen, MessageSquare, Languages, ArrowRight, Loader2, AlertCircle, Check, RefreshCw, Save, ChevronDown, ChevronUp, Cpu, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface AIGeneratorProps {
    onGenerate: (data: any) => void;
    onClose: () => void;
}

const GROQ_MODELS = [
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fast)' },
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
];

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
            let prompt = '';

            if (mode === 'vocab') {
                prompt = `Generate a vocabulary list for ${targetLanguage} learners.
                Topic: ${topic}
                Level: ${difficulty}
                Count: ${count} words.
                Format: JSON object with a "vocabulary" array containing objects: { "term": "word", "definition": "english definition", "example": "sentence in target language" }.
                Also include a "title" field for the set.
                Ensure strictly valid JSON output.`;
            } else if (mode === 'reading') {
                prompt = `Generate a reading passage in ${targetLanguage}.
                Topic: ${topic}
                Level: ${difficulty}
                Scenario: ${scenarioType}
                Format: JSON object with fields: "title", "content" (the story text), and "questions" (array of objects with "question", "options" (array), "answer").
                Ensure strictly valid JSON output.`;
            } else {
                prompt = `Generate a grammar lesson for ${targetLanguage}.
                Topic: ${topic}
                Level: ${difficulty}
                Include ${grammarExamples} examples.
                Format: JSON object with fields: "title", "explanation", "examples" (array of strings), and "quiz" (array of objects with "question", "options", "answer").
                Ensure strictly valid JSON output.`;
            }

            let resultText = '';

            if (provider === 'gemini') {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${activeKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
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
                            { role: 'system', content: "You are a helpful language teacher. Output strictly valid JSON." },
                            { role: 'user', content: prompt }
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
                // Adapt the parsed data to the expected format for onGenerate
                // The previous AIGenerator likely passed raw data or a specific structure.
                // Based on JsonImporter usage, it expects { type, data, topic, language }

                // We need to map the "old" style generation to the "new" handler in JsonImporter
                // OR, since we reverted, we might need to check what JsonImporter expects.
                // Checking JsonImporter (which we just edited), it expects: { type, data, topic, language }

                // Let's construct that:
                onGenerate({
                    type: mode,
                    data: parsed.vocabulary || parsed, // For vocab, pass array? Or full object? JsonImporter handles both?
                    // Let's look at JsonImporter.handleAIGenerated again.
                    // It expects:
                    // vocab: data is array of {term, definition, example}
                    // reading: data is {title, content}
                    // grammar: data is array of questions?

                    // My prompt above generates:
                    // Vocab: { vocabulary: [...] }
                    // Reading: { title, content, questions }
                    // Grammar: { title, explanation, quiz }

                    // So I should pass the relevant part:
                    data: mode === 'vocab' ? parsed.vocabulary :
                        mode === 'reading' ? parsed :
                            parsed.quiz, // For grammar, JsonImporter expects array of questions for 'grammar' type?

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
