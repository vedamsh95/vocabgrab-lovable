import React from 'react';
import type { StepProps } from '../types';

const StepIdentity: React.FC<StepProps> = ({ data, updateData }) => {

    // Mock Transliteration Logic
    const getTransliteration = (text: string, lang: string) => {
        if (!text) return "...";
        // Simple mock mapping for demo purposes
        if (lang === 'Japanese') return text.split('').map(c => c.toUpperCase() + 'u').join(' • ');
        if (lang === 'Korean') return "김 " + text;
        if (lang === 'German') return "Herr/Frau " + text;
        return text;
    };

    return (
        <div className="bg-bg-surface/80 backdrop-blur-xl border border-border-default p-8 rounded-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-serif text-text-primary mb-2">The Identity</h1>
            <p className="text-lg text-text-secondary mb-8">What shall we call you?</p>

            <div className="space-y-6">
                <input
                    type="text"
                    placeholder="Your Name (e.g. Sarah)"
                    value={data.name}
                    onChange={(e) => updateData({ name: e.target.value })}
                    className="w-full bg-bg-elevated border border-border-default rounded-2xl p-6 text-2xl text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-center font-bold"
                />

                <div className="text-center text-text-muted text-sm italic">
                    Your digital passport is being generated...
                </div>
            </div>
        </div>
    );
};
export default StepIdentity;
