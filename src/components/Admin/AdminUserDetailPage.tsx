import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/auth';
import { Loader2, ArrowLeft, RefreshCw, Layers, MessageCircle, BarChart2, User, Calendar, Shield, AlertTriangle, Check } from 'lucide-react';
import { clsx } from 'clsx';

export const AdminUserDetailPage: React.FC = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isResetting, setIsResetting] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    useEffect(() => {
        if (userId) fetchDetails();
    }, [userId]);

    const fetchDetails = async () => {
        setIsLoading(true);
        const { data, error } = await supabase.rpc('get_user_detailed_stats', { target_user_id: userId });
        if (error) {
            console.error(error);
        } else {
            console.log("Stats", data);
            setStats(data);
        }
        setIsLoading(false);
    };

    const handleResetCredits = async () => {
        setIsResetting(true);
        const { error } = await supabase.rpc('admin_reset_credits', { target_user_id: userId });
        if (error) {
            alert("Failed to reset: " + error.message);
        } else {
            setShowConfirm(false);
            fetchDetails(); // Refresh
        }
        setIsResetting(false);
    };

    if (isLoading) return <div className="flex h-96 items-center justify-center"><Loader2 className="animate-spin text-red-500" size={40} /></div>;
    if (!stats) return <div>User not found</div>;

    const { usage, auth_meta } = stats;

    // Chart Data Preparation
    const usageBreakdown = [
        { label: 'Vocabulary', value: usage?.ai_generations || 0, color: 'bg-emerald-500', icon: Layers }, // Assuming ai_generations maps to vocab mostly for now
        { label: 'Roleplay Turns', value: usage?.roleplay_turns || 0, color: 'bg-blue-500', icon: MessageCircle },
        { label: 'Roleplay Scenarios', value: usage?.roleplay_scenarios || 0, color: 'bg-indigo-500', icon: User },
        { label: 'Forensics', value: usage?.forensic_reports || 0, color: 'bg-amber-500', icon: Shield },
        { label: 'Prosody', value: usage?.prosody_generations || 0, color: 'bg-rose-500', icon: User }, // Reuse User icon or other
        { label: 'Analysis', value: usage?.prosody_analysis || 0, color: 'bg-purple-500', icon: BarChart2 },
    ];

    const total = usageBreakdown.reduce((acc, item) => acc + item.value, 0);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/admin/users')}
                    className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        {auth_meta?.email}
                        <span className="text-sm font-normal text-slate-500 font-mono bg-slate-900 px-2 py-1 rounded border border-slate-800">
                            {userId}
                        </span>
                    </h1>
                    <div className="flex items-center gap-4 mt-1 text-slate-400 text-sm">
                        <span className="flex items-center gap-1.5"><Calendar size={14} /> Joined {new Date(auth_meta?.created_at).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1.5"><RefreshCw size={14} /> Last Active: {auth_meta?.last_sign_in ? new Date(auth_meta?.last_sign_in).toLocaleString() : 'Never'}</span>
                    </div>
                </div>
                <div className="ml-auto">
                    <span className={clsx(
                        "px-3 py-1.5 rounded-lg text-sm font-bold uppercase tracking-wider",
                        usage?.tier === 'pro' ? "bg-purple-500 text-white shadow-lg shadow-purple-500/20" : "bg-slate-800 text-slate-300 border border-slate-700"
                    )}>
                        {usage?.tier || 'Free'} Plan
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Stats Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Usage Breakdown Card */}
                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <BarChart2 className="text-red-500" size={20} />
                            Usage Breakdown
                        </h3>

                        {/* Visual Bar */}
                        <div className="h-4 w-full bg-slate-800 rounded-full overflow-hidden flex mb-8">
                            {usageBreakdown.map((item, i) => (
                                item.value > 0 && (
                                    <div
                                        key={i}
                                        className={item.color}
                                        style={{ width: `${(item.value / Math.max(1, total)) * 100}%` }}
                                        title={`${item.label}: ${item.value}`}
                                    />
                                )
                            ))}
                        </div>

                        {/* Grid Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {usageBreakdown.map((item) => (
                                <div key={item.label} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
                                    <div className={clsx("w-10 h-10 rounded-lg flex items-center justify-center text-white", item.color)}>
                                        <item.icon size={20} />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-white">{item.value}</div>
                                        <div className="text-xs text-slate-500 uppercase font-medium">{item.label}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Actions Column */}
                <div className="space-y-6">
                    {/* Danger Zone */}
                    <div className="bg-red-500/5 border border-red-900/30 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-red-500 mb-4 flex items-center gap-2">
                            <AlertTriangle size={20} />
                            Danger Zone
                        </h3>

                        {!showConfirm ? (
                            <button
                                onClick={() => setShowConfirm(true)}
                                className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                            >
                                <RefreshCw size={18} />
                                Reset Credits to 0
                            </button>
                        ) : (
                            <div className="bg-slate-950 p-4 rounded-xl border border-red-500/30 animate-in zoom-in-95">
                                <p className="text-sm text-slate-300 mb-4 text-center">
                                    Are you sure? This will wipe all usage counts for this user.
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setShowConfirm(false)}
                                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleResetCredits}
                                        disabled={isResetting}
                                        className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                                    >
                                        {isResetting ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />}
                                        Confirm
                                    </button>
                                </div>
                            </div>
                        )}
                        <p className="text-xs text-red-500/60 mt-4 text-center">
                            This action cannot be undone.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
