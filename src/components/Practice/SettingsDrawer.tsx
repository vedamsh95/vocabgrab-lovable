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
    isAdmin?: boolean;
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
    isLoadingModels,
    isAdmin = false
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
                        className="fixed inset-0 bg-bg-overlay backdrop-blur-sm z-[100]"
                        onClick={onClose}
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-bg-elevated border-l border-border-default shadow-2xl z-[101] overflow-y-auto"
                    >
                        {/* Header */}
                        <div className="sticky top-0 bg-bg-elevated border-b border-border-subtle p-6 flex items-center justify-between z-10">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-primary-muted text-primary">
                                    <Brain size={20} />
                                </div>
                                <h2 className="text-xl font-bold text-text-primary">Settings</h2>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-8">
                            {/* Target Language */}
                            <section>
                                <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4 flex items-center gap-2">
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
                                                    ? "border-primary/50 bg-primary-muted text-text-primary"
                                                    : "border-border-default bg-bg-surface text-text-muted hover:border-border-strong"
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
                                <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4 flex items-center gap-2">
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
                                                    ? "border-primary/50 bg-primary-muted text-text-primary"
                                                    : "border-border-default bg-bg-surface text-text-muted hover:border-border-strong"
                                            )}
                                        >
                                            <span className="text-xs font-bold w-full text-left">{lang.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </section>


                            {/* AI Provider (Admin Only) */}
                            {isAdmin && (
                                <section>
                                    <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <Cpu size={14} /> AI Provider
                                    </h3>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => onProviderChange('gemini')}
                                            className={clsx(
                                                "flex-1 p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2",
                                                provider === 'gemini'
                                                    ? "border-info/50 bg-info/10"
                                                    : "border-border-default bg-bg-surface hover:border-border-strong"
                                            )}
                                        >
                                            <Cpu size={24} className={provider === 'gemini' ? "text-info" : "text-text-muted"} />
                                            <span className={clsx("font-bold", provider === 'gemini' ? "text-info" : "text-text-muted")}>
                                                Gemini
                                            </span>
                                            <span className="text-[10px] text-text-muted">Google AI</span>
                                        </button>
                                        <button
                                            onClick={() => onProviderChange('groq')}
                                            className={clsx(
                                                "flex-1 p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2",
                                                provider === 'groq'
                                                    ? "border-warning/50 bg-warning/10"
                                                    : "border-border-default bg-bg-surface hover:border-border-strong"
                                            )}
                                        >
                                            <Zap size={24} className={provider === 'groq' ? "text-warning" : "text-text-muted"} />
                                            <span className={clsx("font-bold", provider === 'groq' ? "text-warning" : "text-text-muted")}>
                                                Groq
                                            </span>
                                            <span className="text-[10px] text-text-muted">Fast Inference</span>
                                        </button>
                                    </div>
                                </section>
                            )}

                            {/* API Key (Admin Only) */}
                            {isAdmin && (
                                <section>
                                    <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4 flex items-center gap-2">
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
                                        className="input w-full"
                                    />
                                    {!activeKey && (
                                        <a
                                            href={provider === 'gemini' ? "https://aistudio.google.com/apikey" : "https://console.groq.com/keys"}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={clsx(
                                                "text-xs mt-2 block text-right hover:underline",
                                                provider === 'gemini' ? "text-info" : "text-warning"
                                            )}
                                        >
                                            Get {provider === 'gemini' ? 'Gemini' : 'Groq'} API Key →
                                        </a>
                                    )}
                                    {activeKey && (
                                        <div className="flex items-center gap-2 mt-2 text-success text-xs">
                                            <div className="w-2 h-2 rounded-full bg-success" />
                                            API Key configured
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* Model Selection */}
                            <section>
                                <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Brain size={14} /> AI Model
                                </h3>
                                {provider === 'gemini' && isLoadingModels ? (
                                    <div className="p-4 bg-bg-surface rounded-xl text-text-muted text-sm animate-pulse">
                                        Loading available models...
                                    </div>
                                ) : (
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => onModelChange(e.target.value)}
                                        className="input w-full appearance-none cursor-pointer"
                                    >
                                        {provider === 'gemini' ? (
                                            geminiModels.length > 0 ? (
                                                geminiModels.map(m => (
                                                    <option key={m.name} value={m.name} className="bg-bg-surface">
                                                        {m.displayName || m.name.split('/').pop()}
                                                    </option>
                                                ))
                                            ) : (
                                                <option value="models/gemini-1.5-flash" className="bg-bg-surface">
                                                    Gemini 1.5 Flash (Default)
                                                </option>
                                            )
                                        ) : (
                                            GROQ_MODELS.map(m => (
                                                <option key={m.id} value={m.id} className="bg-bg-surface">
                                                    {m.name}
                                                </option>
                                            ))
                                        )}
                                    </select>
                                )}
                            </section>

                            {/* Current Config Summary */}
                            <section className="p-4 rounded-xl bg-primary-muted border border-primary-border">
                                <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-3">Current Configuration</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-text-muted">Target</span>
                                        <span className="text-text-primary font-bold">{targetLanguage}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-text-muted">Native</span>
                                        <span className="text-text-primary font-bold">{nativeLanguage}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-text-muted">Provider</span>
                                        <span className="text-text-primary font-bold">{provider === 'gemini' ? 'Google Gemini' : 'Groq'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-text-muted">Model</span>
                                        <span className="text-text-primary font-bold text-right max-w-[150px] truncate">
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
