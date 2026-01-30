import React from 'react';
import { Lock, Zap } from 'lucide-react';
import { useUsageStore } from '../../store/useUsageStore';

interface LimitModalProps {
    isOpen: boolean;
    onClose: () => void;
    feature: string;
}

export const LimitModal: React.FC<LimitModalProps> = ({ isOpen, onClose, feature }) => {
    const { usage } = useUsageStore();

    if (!isOpen) return null;

    const isPro = usage?.tier === 'pro';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-bg-surface w-full max-w-sm rounded-2xl border border-border-default shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-6 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center mx-auto text-error mb-2">
                        <Lock size={32} />
                    </div>

                    <h3 className="text-xl font-bold text-text-primary">
                        {isPro ? "Monthly Limit Reached" : "Usage Limit Reached"}
                    </h3>

                    <p className="text-text-muted text-sm leading-relaxed">
                        {isPro
                            ? "You've hit the Pro limit for this billing cycle. Your credits will reset next month."
                            : `You've used all your free credits for ${feature.replace(/_/g, ' ')}. Upgrade to Pro for 10x more capacity and monthly refills!`
                        }
                    </p>

                    {!isPro && (
                        <div className="bg-bg-elevated rounded-xl p-4 text-left space-y-2 border border-border-subtle">
                            <h4 className="font-bold text-sm text-text-primary flex items-center gap-2">
                                <Zap size={14} className="text-accent" /> Pro Benefits
                            </h4>
                            <ul className="text-xs text-text-muted space-y-1 ml-6 list-disc">
                                <li>200 AI Generations / mo</li>
                                <li>300 Roleplay Turns / mo</li>
                                <li>Advanced Analytics</li>
                            </ul>
                        </div>
                    )}

                    <div className="flex flex-col gap-2 pt-2">
                        {!isPro && (
                            <button
                                onClick={onClose} // Functionality to be added
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                            >
                                <Zap size={18} />
                                Upgrade to Pro
                            </button>
                        )}
                        <button
                            onClick={onClose}
                            className="w-full py-3 rounded-xl bg-bg-elevated text-text-primary font-medium hover:bg-bg-elevated-hover transition-colors"
                        >
                            Maybe Later
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
