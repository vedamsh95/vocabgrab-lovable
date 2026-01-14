// SettingsDrawer - Slide-out panel for API and language settings

import React from 'react';
import { clsx } from 'clsx';
import { X, Cpu, Zap, Globe, Key, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SUPPORTED_LANGUAGES, SUPPORTED_NATIVE_LANGUAGES } from '../../lib/prompts';

interface SettingsDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    // Language
    targetLanguage: string;
    onTargetLanguageChange: (lang: string) => void;
    nativeLanguage: string;
    onNativeLanguageChange: (lang: string) => void;
    // Provider
    provider: 'gemini' | 'groq';
    onProviderChange: (provider: 'gemini' | 'groq') => void;
    // API Keys
    geminiKey: string;
    groqKey: string;
    onGeminiKeyChange: (key: string) => void;
    onGroqKeyChange: (key: string) => void;
    // Model
    selectedModel: string;
    onModelChange: (model: string) => void;
    geminiModels: Array<{ name: string; displayName?: string }>;
    isLoadingModels: boolean;
}



const GROQ_MODELS = [
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fast)' },
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
];

const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
    isOpen,
    onClose,
    targetLanguage,
    onTargetLanguageChange,
    nativeLanguage,
    onNativeLanguageChange,
    provider,
    onProviderChange,
    geminiKey,
    groqKey,
    onGeminiKeyChange,
    onGroqKeyChange,
    selectedModel,
    onModelChange,
    geminiModels,
    isLoadingModels
}) => {
    const activeKey = provider === 'gemini' ? geminiKey : groqKey;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                        onClick={onClose}
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-[#0f111a] border-l border-white/10 shadow-2xl z-[101] overflow-y-auto"
                    >
                        {/* Header */}
                        <div className="sticky top-0 bg-[#0f111a] border-b border-white/10 p-6 flex items-center justify-between z-10">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                                    <Brain size={20} />
                                </div>
                                <h2 className="text-xl font-bold text-white">Settings</h2>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-8">
                            {/* Target Language */}
                            <section>
                                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Globe size={14} /> Target Language
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {SUPPORTED_LANGUAGES.map((lang) => (
                                        <button
                                            key={lang.value}
                                            onClick={() => onTargetLanguageChange(lang.value)}
                                            className={clsx(
                                                "p-3 rounded-xl border-2 transition-all flex items-center gap-3",
                                                targetLanguage === lang.value
                                                    ? "border-emerald-500/50 bg-emerald-500/10 text-white"
                                                    : "border-white/10 bg-white/5 text-slate-400 hover:border-white/30"
                                            )}
                                        >
                                            <span className="text-2xl">{lang.flag}</span>
                                            <span className="text-xs font-bold text-left">{lang.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </section>

                            {/* Native Language */}
                            <section>
                                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Globe size={14} /> Native Language
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {SUPPORTED_NATIVE_LANGUAGES.map((lang) => (
                                        <button
                                            key={lang.value}
                                            onClick={() => onNativeLanguageChange(lang.value)}
                                            className={clsx(
                                                "p-3 rounded-xl border-2 transition-all flex items-center gap-3",
                                                nativeLanguage === lang.value
                                                    ? "border-emerald-500/50 bg-emerald-500/10 text-white"
                                                    : "border-white/10 bg-white/5 text-slate-400 hover:border-white/30"
                                            )}
                                        >
                                            <span className="text-xs font-bold w-full text-left">{lang.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </section>


                            {/* AI Provider */}
                            <section>
                                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Cpu size={14} /> AI Provider
                                </h3>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => onProviderChange('gemini')}
                                        className={clsx(
                                            "flex-1 p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2",
                                            provider === 'gemini'
                                                ? "border-blue-500/50 bg-blue-500/10"
                                                : "border-white/10 bg-white/5 hover:border-white/30"
                                        )}
                                    >
                                        <Cpu size={24} className={provider === 'gemini' ? "text-blue-400" : "text-slate-500"} />
                                        <span className={clsx("font-bold", provider === 'gemini' ? "text-blue-400" : "text-slate-400")}>
                                            Gemini
                                        </span>
                                        <span className="text-[10px] text-slate-500">Google AI</span>
                                    </button>
                                    <button
                                        onClick={() => onProviderChange('groq')}
                                        className={clsx(
                                            "flex-1 p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2",
                                            provider === 'groq'
                                                ? "border-orange-500/50 bg-orange-500/10"
                                                : "border-white/10 bg-white/5 hover:border-white/30"
                                        )}
                                    >
                                        <Zap size={24} className={provider === 'groq' ? "text-orange-400" : "text-slate-500"} />
                                        <span className={clsx("font-bold", provider === 'groq' ? "text-orange-400" : "text-slate-400")}>
                                            Groq
                                        </span>
                                        <span className="text-[10px] text-slate-500">Fast Inference</span>
                                    </button>
                                </div>
                            </section>

                            {/* API Key */}
                            <section>
                                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Key size={14} /> {provider === 'gemini' ? 'Gemini' : 'Groq'} API Key
                                </h3>
                                <input
                                    type="password"
                                    value={activeKey}
                                    onChange={(e) => {
                                        if (provider === 'gemini') {
                                            onGeminiKeyChange(e.target.value);
                                        } else {
                                            onGroqKeyChange(e.target.value);
                                        }
                                    }}
                                    placeholder={provider === 'gemini' ? "AIzaSy..." : "gsk_..."}
                                    className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:border-white/30 focus:outline-none"
                                />
                                {!activeKey && (
                                    <a
                                        href={provider === 'gemini' ? "https://aistudio.google.com/apikey" : "https://console.groq.com/keys"}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={clsx(
                                            "text-xs mt-2 block text-right hover:underline",
                                            provider === 'gemini' ? "text-blue-400" : "text-orange-400"
                                        )}
                                    >
                                        Get {provider === 'gemini' ? 'Gemini' : 'Groq'} API Key →
                                    </a>
                                )}
                                {activeKey && (
                                    <div className="flex items-center gap-2 mt-2 text-emerald-400 text-xs">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                        API Key configured
                                    </div>
                                )}
                            </section>

                            {/* Model Selection */}
                            <section>
                                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Brain size={14} /> AI Model
                                </h3>
                                {provider === 'gemini' && isLoadingModels ? (
                                    <div className="p-4 bg-white/5 rounded-xl text-slate-500 text-sm animate-pulse">
                                        Loading available models...
                                    </div>
                                ) : (
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => onModelChange(e.target.value)}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-white/30 focus:outline-none appearance-none cursor-pointer"
                                    >
                                        {provider === 'gemini' ? (
                                            geminiModels.length > 0 ? (
                                                geminiModels.map(m => (
                                                    <option key={m.name} value={m.name} className="bg-slate-900">
                                                        {m.displayName || m.name.split('/').pop()}
                                                    </option>
                                                ))
                                            ) : (
                                                <option value="models/gemini-1.5-flash" className="bg-slate-900">
                                                    Gemini 1.5 Flash (Default)
                                                </option>
                                            )
                                        ) : (
                                            GROQ_MODELS.map(m => (
                                                <option key={m.id} value={m.id} className="bg-slate-900">
                                                    {m.name}
                                                </option>
                                            ))
                                        )}
                                    </select>
                                )}
                            </section>

                            {/* Current Config Summary */}
                            <section className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3">Current Configuration</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Target</span>
                                        <span className="text-white font-bold">{targetLanguage}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Native</span>
                                        <span className="text-white font-bold">{nativeLanguage}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Provider</span>
                                        <span className="text-white font-bold">{provider === 'gemini' ? 'Google Gemini' : 'Groq'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Model</span>
                                        <span className="text-white font-bold text-right max-w-[150px] truncate">
                                            {selectedModel.split('/').pop()}
                                        </span>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </motion.div>
                </>
            )
            }
        </AnimatePresence >
    );
};

export default SettingsDrawer;
