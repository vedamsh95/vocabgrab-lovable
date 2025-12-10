import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader, AlertCircle } from 'lucide-react';
import { useSessionStore } from '../../store/useSessionStore';
import { useSessionGeneration } from '../../hooks/useSessionGeneration';

const SessionGenerator: React.FC = () => {
    const { startSession, setGenerating, setError: setStoreError, error: storeError } = useSessionStore();
    const { generateSession, isGenerating, stage, progress, error: genError } = useSessionGeneration();

    const [topic, setTopic] = useState('');
    const [level, setLevel] = useState('B1');
    const [apiKey, setApiKey] = useState('');

    useEffect(() => {
        const key = localStorage.getItem('groq_api_key');
        if (key) setApiKey(key);
    }, []);

    // Sync local generation state with global store
    useEffect(() => {
        setGenerating(isGenerating);
    }, [isGenerating, setGenerating]);

    useEffect(() => {
        if (genError) setStoreError(genError);
    }, [genError, setStoreError]);

    const handleGenerate = async () => {
        if (!topic.trim()) return;
        if (!apiKey) {
            setStoreError("Please add your Groq API Key in Settings first.");
            return;
        }

        setStoreError(null);

        const session = await generateSession(topic, level, apiKey);

        if (session) {
            startSession(session);
        }
    };

    const getStatusText = () => {
        switch (stage) {
            case 'text': return "Drafting Story...";
            case 'analysis': return "Analyzing Vocabulary & Grammar...";
            case 'complete': return "Finalizing Session...";
            default: return "Generating Session...";
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md w-full space-y-8"
            >
                <div className="space-y-2">
                    <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Sparkles size={32} className="text-purple-400" />
                    </div>
                    <h1 className="text-3xl font-black text-white">New Session</h1>
                    <p className="text-slate-400">
                        Enter a topic, and AI will build a complete 20-minute lesson for you.
                    </p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2 text-left">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Topic</label>
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="e.g., Ordering Coffee, Space Travel, The Beatles"
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                            disabled={isGenerating}
                        />
                    </div>

                    <div className="space-y-2 text-left">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Level</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['A1', 'A2', 'B1', 'B2', 'C1'].map((l) => (
                                <button
                                    key={l}
                                    onClick={() => setLevel(l)}
                                    disabled={isGenerating}
                                    className={`p-3 rounded-lg font-bold text-sm transition-all ${level === l
                                        ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25'
                                        : 'bg-white/5 text-slate-400 hover:bg-white/10'
                                        }`}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {(storeError || !apiKey) && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2 text-left">
                        <AlertCircle size={16} className="shrink-0" />
                        <span>{storeError || "Groq API Key missing. Please add it in Settings."}</span>
                    </div>
                )}

                <button
                    onClick={handleGenerate}
                    disabled={!topic.trim() || isGenerating || !apiKey}
                    className="w-full py-4 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl font-bold text-white shadow-xl shadow-purple-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 relative overflow-hidden"
                >
                    {isGenerating ? (
                        <>
                            <div className="absolute inset-0 bg-black/10" style={{ width: `${progress}%`, transition: 'width 0.5s ease' }} />
                            <Loader size={20} className="animate-spin relative z-10" />
                            <span className="relative z-10">{getStatusText()}</span>
                        </>
                    ) : (
                        <>
                            <Sparkles size={20} />
                            Start Session
                        </>
                    )}
                </button>
            </motion.div>
        </div>
    );
};

export default SessionGenerator;
