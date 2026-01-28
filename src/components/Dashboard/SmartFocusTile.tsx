import React from 'react';
import { motion } from 'framer-motion';
import { Target, Zap, Clock, Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { StudySet } from '../../types/schema';

interface SmartFocusTileProps {
    activeSet: StudySet | null;
    allSets: StudySet[];
    onActivateSet: (id: string) => void;
}

const SmartFocusTile: React.FC<SmartFocusTileProps> = ({ activeSet, allSets, onActivateSet }) => {
    const navigate = useNavigate();

    // Determine the smartest action
    const getSmartRecommendation = () => {
        if (!activeSet) {
            // Case 0: No active set
            if (allSets.length > 0) {
                // Recommend the most recently created set
                const newest = [...allSets].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
                return {
                    type: 'start',
                    title: "Start Learning",
                    subtitle: `Dive into "${newest.title}"`,
                    icon: <Sparkles size={20} className="text-accent" />,
                    action: () => { onActivateSet(newest.id); },
                    colorClass: 'bg-accent hover:bg-accent-hover shadow-accent/30'
                };
            } else {
                // No sets at all
                return {
                    type: 'create',
                    title: "Create Your First Set",
                    subtitle: "Import or generate content to begin",
                    icon: <Sparkles size={20} className="text-primary" />,
                    action: () => navigate('/import'),
                    colorClass: 'bg-primary hover:bg-primary-hover shadow-primary/30'
                };
            }
        }

        // Case 1: Active set hasn't been touched in > 3 days
        const lastUsed = activeSet.lastUsed ? new Date(activeSet.lastUsed) : new Date(activeSet.createdAt);
        const daysSince = (new Date().getTime() - lastUsed.getTime()) / (1000 * 3600 * 24);

        if (daysSince > 3) {
            return {
                type: 'review',
                title: "Time to Review",
                subtitle: `It's been ${Math.floor(daysSince)} days. Keep the memory fresh!`,
                icon: <Clock size={20} className="text-warning" />,
                action: () => navigate('/study?tab=practice'),
                colorClass: 'bg-warning hover:bg-warning/80 shadow-warning/30'
            };
        }

        // Case 2: Default - Continue Learning
        return {
            type: 'continue',
            title: "Continue Learning",
            subtitle: `Master "${activeSet.title}"`,
            icon: <Zap size={20} className="text-warning" />,
            action: () => navigate('/study?tab=practice'),
            colorClass: 'bg-warning hover:bg-warning/80 shadow-warning/30'
        };
    };

    const recommendation = getSmartRecommendation();

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card p-6 rounded-2xl border border-border-default shadow-lg relative overflow-hidden group"
        >
            {/* Background Glow */}
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl opacity-10 bg-primary pointer-events-none" />

            <div className="flex items-center justify-between mb-4 relative z-10">
                <h3 className="text-text-primary font-semibold flex items-center gap-2">
                    <Target size={20} className="text-primary" />
                    Smart Focus
                </h3>
                <div className="px-2 py-1 rounded-full bg-bg-elevated border border-border-default text-[10px] text-text-muted font-mono uppercase tracking-wider">
                    AI Recommended
                </div>
            </div>

            <div className="relative z-10">
                <h4 className="text-2xl font-bold text-text-primary mb-1">{recommendation.title}</h4>
                <p className="text-text-muted text-sm mb-6">{recommendation.subtitle}</p>

                <button
                    onClick={recommendation.action}
                    className={`w-full py-3 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 shadow-lg ${recommendation.colorClass}`}
                >
                    {recommendation.icon}
                    Let's Go
                    <ArrowRight size={18} />
                </button>
            </div>
        </motion.div>
    );
};

export default SmartFocusTile;
