import React, { useState } from 'react';
import type { StepProps } from '../types';
import { clsx } from 'clsx';
import { ArrowRightLeft } from 'lucide-react';

const StepPortal: React.FC<StepProps> = ({ data, updateData }) => {
    const [mode, setMode] = useState<'native' | 'target'>('native');

    // Expanded Language List
    const languages = [
        { id: 'English', flag: '🇬🇧', label: 'English' },
        { id: 'German', flag: '🇩🇪', label: 'German' },
        { id: 'Japanese', flag: '🇯🇵', label: 'Japanese' },
        { id: 'Korean', flag: '🇰🇷', label: 'Korean' },
        { id: 'Spanish', flag: '🇪🇸', label: 'Spanish' },
        { id: 'French', flag: '🇫🇷', label: 'French' },
    ];

    const currentSelection = mode === 'native' ? data.nativeLanguage : data.targetLanguage;

    const handleSelect = (langId: string) => {
        if (mode === 'native') {
            updateData({ nativeLanguage: langId });
            setTimeout(() => setMode('target'), 300); // Auto-advance for flow
        } else {
            updateData({ targetLanguage: langId });
        }
    };

    return (
        <div className="bg-bg-surface/80 backdrop-blur-xl border border-border-default p-8 rounded-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-serif text-text-primary mb-2">The Portal</h1>
            <p className="text-lg text-text-secondary mb-8">Establish your linguistic bridge.</p>

            {/* Tabs */}
            <div className="flex bg-bg-elevated p-1 rounded-xl mb-6 border border-border-default">
                <button
                    onClick={() => setMode('native')}
                    className={clsx(
                        "flex-1 py-3 rounded-lg text-sm font-bold transition-all",
                        mode === 'native' ? "bg-bg-surface text-text-primary shadow-sm" : "text-text-muted hover:text-text-secondary"
                    )}
                >
                    I Start From...
                </button>
                <button
                    onClick={() => setMode('target')}
                    className={clsx(
                        "flex-1 py-3 rounded-lg text-sm font-bold transition-all",
                        mode === 'target' ? "bg-primary text-white shadow-sm" : "text-text-muted hover:text-text-secondary"
                    )}
                >
                    I Want To Learn...
                </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {languages.map((lang) => (
                    <button
                        key={lang.id}
                        onClick={() => handleSelect(lang.id)}
                        className={clsx(
                            "group relative p-4 rounded-xl border text-left transition-all duration-200 flex items-center gap-3",
                            currentSelection === lang.id
                                ? (mode === 'native' ? "bg-bg-elevated border-text-primary ring-1 ring-text-primary" : "bg-primary/10 border-primary ring-1 ring-primary")
                                : "bg-bg-elevated border-border-default hover:bg-bg-elevated-hover"
                        )}
                    >
                        <span className="text-2xl">{lang.flag}</span>
                        <span className={clsx(
                            "font-medium",
                            currentSelection === lang.id ? "text-text-primary" : "text-text-secondary"
                        )}>
                            {lang.label}
                        </span>

                        {currentSelection === lang.id && (
                            <div className="ml-auto">
                                <div className={clsx("w-2 h-2 rounded-full", mode === 'native' ? "bg-text-primary" : "bg-primary")}></div>
                            </div>
                        )}
                    </button>
                ))}
            </div>

            {/* Bridge visualization hint */}
            <div className="mt-8 flex items-center justify-between text-xs text-text-muted px-4 py-3 bg-bg-elevated rounded-xl border border-border-default opacity-80">
                <div className="flex items-center gap-2">
                    <span>{languages.find(l => l.id === data.nativeLanguage)?.flag}</span>
                    <span>{data.nativeLanguage}</span>
                </div>
                <ArrowRightLeft size={16} className="text-primary/50" />
                <div className="flex items-center gap-2">
                    <span>{data.targetLanguage}</span>
                    <span>{languages.find(l => l.id === data.targetLanguage)?.flag}</span>
                </div>
            </div>

        </div>
    );
};
export default StepPortal;
