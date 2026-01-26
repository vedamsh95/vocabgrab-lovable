import React from 'react';
import type { StepProps } from '../types';
import { clsx } from 'clsx';
import { Clock, Zap, Coffee } from 'lucide-react';

const StepRitual: React.FC<StepProps> = ({ data, updateData }) => {

    const options = [
        { id: '15min', icon: Zap, label: 'Casual (15m)', desc: "A quick daily spark." },
        { id: '30min', icon: Coffee, label: 'Steady (30m)', desc: "The perfect coffee break." },
        { id: '1h', icon: Clock, label: 'Intense (1h)', desc: "Deep dive mastery." },
    ];

    return (
        <div className="bg-bg-surface/80 backdrop-blur-xl border border-border-default p-8 rounded-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-serif text-text-primary mb-2">The Ritual</h1>
            <p className="text-lg text-text-secondary mb-8">How much time can you dedicate?</p>

            <div className="space-y-4">
                {options.map((opt) => (
                    <button
                        key={opt.id}
                        onClick={() => updateData({ timeCommitment: opt.id })}
                        className={clsx(
                            "w-full flex items-center justify-between p-6 rounded-2xl border transition-all duration-200",
                            data.timeCommitment === opt.id
                                ? "bg-gradient-to-r from-bg-elevated to-bg-surface border-primary shadow-lg scale-[1.02]"
                                : "bg-bg-elevated/50 border-transparent hover:bg-bg-elevated hover:border-border-default"
                        )}
                    >
                        <div className="flex items-center gap-4">
                            <div className={clsx(
                                "p-3 rounded-full",
                                data.timeCommitment === opt.id ? "bg-primary/20 text-primary" : "bg-bg-surface text-text-muted"
                            )}>
                                <opt.icon size={24} />
                            </div>
                            <div className="text-left">
                                <div className="font-bold text-lg text-text-primary">{opt.label}</div>
                                <div className="text-sm text-text-secondary">{opt.desc}</div>
                            </div>
                        </div>

                        <div className={clsx(
                            "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                            data.timeCommitment === opt.id ? "border-primary bg-primary" : "border-border-default"
                        )}>
                            {data.timeCommitment === opt.id && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                    </button>
                ))}
            </div>

            <div className="mt-8 bg-warning/10 text-warning p-4 rounded-xl text-xs flex gap-2">
                <span>⚠️</span>
                <span>Consistency beats intensity. It's better to do 15 minutes everyday than 2 hours once a week.</span>
            </div>
        </div>
    );
};
export default StepRitual;
