import React, { useState, useEffect } from 'react';
import { Sparkles, BookOpen, MessageSquare, Languages, ArrowRight, Loader2, AlertCircle, Cpu, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

interface AIGeneratorProps {
    onGenerate: (data: any) => void;
    onClose: () => void;
}

type GenerationType = 'vocabulary' | 'reading' | 'grammar';
type AIProvider = 'gemini' | 'groq';

const GROQ_MODELS = [
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fast)' },
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
];

const AIGenerator: React.FC<AIGeneratorProps> = ({ onGenerate, onClose }) => {
    const [type, setType] = useState<GenerationType>('vocabulary');
    const [topic, setTopic] = useState('');
    const [targetLanguage, setTargetLanguage] = useState('Spanish');
    const [difficulty, setDifficulty] = useState('Beginner');
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Provider State
    const [provider, setProvider] = useState<AIProvider>('gemini');
    const [geminiKey, setGeminiKey] = useState('');
    const [groqKey, setGroqKey] = useState('');
    const [selectedModel, setSelectedModel] = useState('');

    useEffect(() => {
        const gKey = localStorage.getItem('gemini_api_key');
        const grKey = localStorage.getItem('groq_api_key');
        if (gKey) setGeminiKey(gKey);
        if (grKey) setGroqKey(grKey);

        // Default models
        if (provider === 'groq') setSelectedModel(GROQ_MODELS[0].id);
        else setSelectedModel('models/gemini-1.5-flash');
    }, [provider]);

    const handleKeyChange = (val: string) => {
        if (provider === 'gemini') {
            setGeminiKey(val);
            localStorage.setItem('gemini_api_key', val);
        } else {
            setGroqKey(val);
            localStorage.setItem('groq_api_key', val);
        }
    };

    const activeKey = provider === 'gemini' ? geminiKey : groqKey;

    const generateContent = async () => {
        if (!activeKey) {
            setError("Please enter an API Key");
            return;
        }

        setIsGenerating(true);
        setError(null);

        try {
            let prompt = '';
            if (type === 'vocabulary') {
                prompt = `Generate a vocabulary list for ${targetLanguage} learners.
                Topic: ${topic}
                Level: ${difficulty}
                Format: JSON array with objects { "term": "word", "definition": "english definition", "example": "sentence in target language" }
                Count: 10 items.
                Ensure strictly valid JSON output.`;
            } else if (type === 'reading') {
                prompt = `Generate a short reading passage in ${targetLanguage}.
                Topic: ${topic}
                Level: ${difficulty}
                Format: JSON object { "title": "story title", "content": "story text", "questions": [{ "question": "Q1", "options": ["A", "B", "C"], "answer": "correct option" }] }
                Ensure strictly valid JSON output.`;
            } else {
                prompt = `Generate grammar exercises for ${targetLanguage}.
                Topic: ${topic}
                Level: ${difficulty}
                Format: JSON array with objects { "question": "sentence with blank", "options": ["A", "B", "C", "D"], "answer": "correct answer", "explanation": "why it is correct" }
                Count: 5 items.
                Ensure strictly valid JSON output.`;
            }

            let resultText = '';

            if (provider === 'gemini') {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${selectedModel}:generateContent?key=${activeKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: { responseMimeType: "application/json" }
                    })
                });

                if (!response.ok) throw new Error("Gemini API Error");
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
                        model: selectedModel,
                        response_format: { type: "json_object" }
                    })
                });

                if (!response.ok) throw new Error("Groq API Error");
                const data = await response.json();
                resultText = data.choices?.[0]?.message?.content;
            }

            if (!resultText) throw new Error("No content generated");

            const parsedData = JSON.parse(resultText);
            onGenerate({ type, data: parsedData, topic, language: targetLanguage });
            onClose();

        } catch (err) {
            setError("Failed to generate content. Please check your API key and try again.");
            console.error(err);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#0F172A] border border-white/10 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl"
            >
                {/* Header */}
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
                            <Sparkles size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">AI Study Set Generator</h2>
                            <p className="text-sm text-slate-400">Create custom lessons in seconds</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors">
                        <AlertCircle size={24} className="rotate-45" />
                    </button>
                </div>

                <div className="p-8">
                    {/* Provider Selection (Top) */}
                    <div className="mb-8 p-1 bg-black/40 rounded-xl border border-white/10 flex">
                        <button
                            onClick={() => setProvider('gemini')}
                            className={clsx(
                                "flex-1 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                                provider === 'gemini' ? "bg-blue-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                            )}
                        >
                            <Cpu size={16} /> Gemini
                        </button>
                        <button
                            onClick={() => setProvider('groq')}
                            className={clsx(
                                "flex-1 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                                provider === 'groq' ? "bg-orange-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                            )}
                        >
                            <Zap size={16} /> Groq (Free)
                        </button>
                    </div>

                    {/* API Key Input */}
                    <div className="mb-8">
                        <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">
                            {provider === 'gemini' ? 'Gemini API Key' : 'Groq API Key'}
                        </label>
                        <input
                            type="password"
                            value={activeKey}
                            onChange={(e) => handleKeyChange(e.target.value)}
                            placeholder={provider === 'gemini' ? "AIzaSy..." : "gsk_..."}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50 transition-colors"
                        />
                        {provider === 'groq' && !activeKey && (
                            <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-xs text-orange-400 hover:underline mt-2 block text-right">
                                Get Free Groq Key &rarr;
                            </a>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                        {/* Left Column: Options */}
                        <div className="space-y-6">
                            <div>
                                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">Content Type</label>
                                <div className="grid grid-cols-1 gap-2">
                                    {[
                                        { id: 'vocabulary', label: 'Vocabulary List', icon: BookOpen },
                                        { id: 'reading', label: 'Reading Passage', icon: Languages },
                                        { id: 'grammar', label: 'Grammar Quiz', icon: MessageSquare },
                                    ].map((item) => (
                                        <button
                                            key={item.id}
                                            onClick={() => setType(item.id as GenerationType)}
                                            className={clsx(
                                                "p-3 rounded-xl flex items-center gap-3 transition-all text-left border",
                                                type === item.id
                                                    ? "bg-purple-500/20 border-purple-500/50 text-white"
                                                    : "bg-white/5 border-transparent hover:bg-white/10 text-slate-400"
                                            )}
                                        >
                                            <item.icon size={18} />
                                            <span className="font-medium text-sm">{item.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">Target Language</label>
                                <select
                                    value={targetLanguage}
                                    onChange={(e) => setTargetLanguage(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                                >
                                    <option value="English" className="bg-slate-900">English</option>
                                    <option value="Spanish" className="bg-slate-900">Spanish</option>
                                    <option value="French" className="bg-slate-900">French</option>
                                    <option value="German" className="bg-slate-900">German</option>
                                    <option value="Japanese" className="bg-slate-900">Japanese</option>
                                    <option value="Chinese" className="bg-slate-900">Chinese</option>
                                </select>
                            </div>
                        </div>

                        {/* Right Column: Details */}
                        <div className="space-y-6">
                            <div>
                                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">Topic / Theme</label>
                                <input
                                    type="text"
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="e.g., Travel, Food, Business..."
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50 transition-colors"
                                />
                            </div>

                            <div>
                                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">Difficulty Level</label>
                                <div className="flex gap-2">
                                    {['Beginner', 'Intermediate', 'Advanced'].map((level) => (
                                        <button
                                            key={level}
                                            onClick={() => setDifficulty(level)}
                                            className={clsx(
                                                "flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
                                                difficulty === level
                                                    ? "bg-white text-black"
                                                    : "bg-white/5 text-slate-400 hover:bg-white/10"
                                            )}
                                        >
                                            {level}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2 block">AI Model</label>
                                <select
                                    value={selectedModel}
                                    onChange={(e) => setSelectedModel(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none focus:border-purple-500/50"
                                >
                                    {provider === 'gemini' ? (
                                        <>
                                            <option value="models/gemini-1.5-flash" className="bg-slate-900">Gemini 1.5 Flash</option>
                                            <option value="models/gemini-1.5-pro" className="bg-slate-900">Gemini 1.5 Pro</option>
                                            <option value="models/gemini-2.0-flash-exp" className="bg-slate-900">Gemini 2.0 Flash Exp</option>
                                        </>
                                    ) : (
                                        GROQ_MODELS.map(m => (
                                            <option key={m.id} value={m.id} className="bg-slate-900">{m.name}</option>
                                        ))
                                    )}
                                </select>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <div className="mt-8 flex justify-end">
                        <button
                            onClick={generateContent}
                            disabled={isGenerating || !topic || !activeKey}
                            className={clsx(
                                "py-4 px-8 rounded-xl font-bold text-lg flex items-center gap-3 transition-all shadow-lg",
                                isGenerating || !topic || !activeKey
                                    ? "bg-white/5 text-slate-500 cursor-not-allowed"
                                    : "bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:scale-105 hover:shadow-purple-500/25"
                            )}
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 size={24} className="animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    Generate Study Set <ArrowRight size={24} />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AIGenerator;
