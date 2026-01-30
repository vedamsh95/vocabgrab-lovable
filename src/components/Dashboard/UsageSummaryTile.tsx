import React, { useEffect } from 'react';
import { useUsageStore } from '../../store/useUsageStore';
import { UsageBadge } from '../Common/UsageBadge';
import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const UsageSummaryTile: React.FC = () => {
    const { fetchUsage, usage, isLoading } = useUsageStore();

    useEffect(() => {
        fetchUsage();
    }, [fetchUsage]);

    if (isLoading && !usage) return <div className="animate-pulse h-40 bg-bg-surface/50 rounded-3xl" />;

    // Determine title based on tier
    const isPro = usage?.tier === 'pro';

    return (
        <div className="bg-bg-surface/50 border border-border-subtle rounded-3xl p-6 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-text-primary font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
                    <Zap size={16} className={isPro ? "text-accent" : "text-primary"} />
                    {isPro ? "Pro Balance" : "Free Credits"}
                </h3>
                {!isPro && (
                    <Link to="/upgrade" className="text-xs font-bold text-accent hover:underline">
                        Upgrade
                    </Link>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <UsageBadge feature="ai_generations" label="AI Gens" />
                <UsageBadge feature="roleplay_turns" label="Roleplay Turns" />
                <UsageBadge feature="roleplay_scenarios" label="Scenarios" />
                <UsageBadge feature="forensic_reports" label="Forensics" />
                <UsageBadge feature="prosody_generations" label="Prosody Gen" />
                <UsageBadge feature="prosody_analysis" label="Prosody Analysis" />
            </div>

            {isPro && (
                <div className="mt-4 text-[10px] text-text-muted text-center">
                    Resets on {new Date(usage?.last_reset_date || Date.now()).toLocaleDateString()}
                </div>
            )}
        </div>
    );
};

export default UsageSummaryTile;
