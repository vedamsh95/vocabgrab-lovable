import React from 'react';
import type { StepProps } from '../types';
import { clsx } from 'clsx';
import { Briefcase, Plane, Heart, BookOpen, Globe } from 'lucide-react';

const StepDrive: React.FC<StepProps> = ({ data, updateData }) => {

    const motivations = [
        { id: 'Culture', icon: Globe, label: 'Culture', desc: "Understand art & history" },
        { id: 'Travel', icon: Plane, label: 'Travel', desc: "Explore the world" },
        { id: 'Career', icon: Briefcase, label: 'Career', desc: "Boost opportunities" },
        { id: 'Love', icon: Heart, label: 'Love', desc: "Connect with family" },
    ];

    return (
        <div className="bg-bg-surface/80 backdrop-blur-xl border border-border-default p-8 rounded-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-serif text-text-primary mb-2">The Drive</h1>
            <p className="text-lg text-text-secondary mb-8">What fuels your journey?</p>

            <div className="grid grid-cols-1 gap-3">
                {motivations.map((m) => (
                    <button
                        key={m.id}
                        onClick={() => updateData({ motivation: m.id })}
                        className={clsx(
                            "flex items-center gap-4 p-4 rounded-xl border transition-all duration-200",
                            data.motivation === m.id
                                ? "bg-bg-elevated border-primary ring-1 ring-primary"
                                : "bg-bg-elevated/50 border-transparent hover:bg-bg-elevated hover:border-border-default"
                        )}
                    >
                        <div className={clsx(
                            "p-3 rounded-lg flex-shrink-0 transition-colors",
                            data.motivation === m.id ? "bg-primary text-white" : "bg-bg-surface text-text-secondary"
                        )}>
                            <m.icon size={24} />
                        </div>
                        <div className="text-left">
                            <div className={clsx("font-bold", data.motivation === m.id ? "text-primary" : "text-text-primary")}>
                                {m.label}
                            </div>
                            <div className="text-xs text-text-secondary">{m.desc}</div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};
export default StepDrive;
