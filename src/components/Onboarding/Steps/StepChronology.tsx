import React from 'react';
import type { StepProps } from '../types';

const StepChronology: React.FC<StepProps> = ({ data, updateData }) => {
    const getTrivia = (lang: string) => {
        switch (lang) {
            case 'German': return "Did you know? In Germany, wishing someone 'Happy Birthday' before the actual day is considered bad luck (a bad omen)!";
            case 'Korean': return "In Korea, everyone turns one year older on New Year's Day, regardless of their actual birth date!";
            case 'Japanese': return "In Japan, the 60th birthday (Kanreki) is a rebirth. You wear red to symbolize returning to childhood.";
            default: return "Every language structures time differently. You are about to view the world through a new lens.";
        }
    };

    return (
        <div className="bg-bg-surface/80 backdrop-blur-xl border border-border-default p-8 rounded-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-serif text-text-primary mb-2">The Chronology</h1>
            <p className="text-lg text-text-secondary mb-8">When did your story begin?</p>

            <div className="space-y-6">
                <input
                    type="date"
                    value={data.birthDate}
                    onChange={(e) => updateData({ birthDate: e.target.value })}
                    className="w-full bg-bg-elevated border border-border-default rounded-2xl p-6 text-xl text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all font-mono"
                />

                {/* Cultural Trivia Card */}
                <div className="bg-primary/10 border border-primary/20 p-6 rounded-2xl flex gap-4 items-start">
                    <div className="text-2xl">💡</div>
                    <div>
                        <h4 className="font-bold text-primary mb-1 uppercase tracking-wide text-xs">Cultural Insight</h4>
                        <p className="text-sm text-text-primary leading-relaxed">
                            {getTrivia(data.targetLanguage)}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default StepChronology;
