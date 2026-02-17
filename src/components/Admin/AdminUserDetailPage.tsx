import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/auth';
import { Loader2, ArrowLeft, RefreshCw, Layers, MessageCircle, BarChart2, User, Calendar, Shield, AlertTriangle, Check, Pencil, Save, Eraser } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

// Helper for Limits (Mirrors PL/PGSQL logic + Overrides)
const getLimit = (usage: any, feature: string) => {
    const tier = usage?.tier || 'free';
    const isPro = tier === 'pro';

    // Check for Custom Override first
    const limitKey = `limit_${feature}`;
    if (usage?.[limitKey] !== null && usage?.[limitKey] !== undefined) {
        return usage[limitKey];
    }

    // Default Fallback
    switch (feature) {
        case 'ai_generations': return isPro ? 200 : 20;
        case 'roleplay_turns': return isPro ? 300 : 30;
        case 'roleplay_scenarios': return isPro ? 50 : 5;
        case 'forensic_reports': return isPro ? 50 : 5;
        case 'prosody_generations': return isPro ? 50 : 5;
        case 'prosody_analysis': return isPro ? 50 : 5;
        default: return 0;
    }
};

export const AdminUserDetailPage: React.FC = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isResetting, setIsResetting] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    // Edit State
    const [editingFeature, setEditingFeature] = useState<{ label: string, key: string, currentValue: number, currentLimit?: number | null } | null>(null);
    const [editUsageValue, setEditUsageValue] = useState<string>('');
    const [editLimitValue, setEditLimitValue] = useState<string>('');
    const [isSaving, setIsSaving] = useState(false);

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

    const handleEditClick = (item: any) => {
        const limitKey = `limit_${item.key}`;
        // If usage has a value for limitKey, use it, otherwise undefined indicates default
        const explicitLimit = stats?.usage?.[limitKey];

        setEditingFeature({
            label: item.label,
            key: item.key,
            currentValue: item.value,
            currentLimit: explicitLimit
        });
        setEditUsageValue(item.value.toString());
        setEditLimitValue(explicitLimit !== null && explicitLimit !== undefined ? explicitLimit.toString() : '');
    };

    const handleSaveEdit = async () => {
        if (!editingFeature) return;

        setIsSaving(true);
        const newUsage = parseInt(editUsageValue);
        // If empty, we send NULL to reset to default
        const newLimit = editLimitValue.trim() === '' ? null : parseInt(editLimitValue);

        if (isNaN(newUsage) || newUsage < 0) {
            alert("Please enter a valid non-negative number for Usage");
            setIsSaving(false);
            return;
        }
        if (newLimit !== null && (isNaN(newLimit) || newLimit < 0)) {
            alert("Please enter a valid non-negative number for Limit (or leave empty for default)");
            setIsSaving(false);
            return;
        }

        // 1. Update Usage
        const { error: usageError } = await supabase.rpc('admin_update_usage', {
            target_user_id: userId,
            feature_name: editingFeature.key,
            new_amount: newUsage
        });

        if (usageError) {
            alert("Usage Update failed: " + usageError.message);
            setIsSaving(false);
            return;
        }

        // 2. Update Limit (rpc needs to be called separately)
        const { error: limitError } = await supabase.rpc('admin_update_limit', {
            target_user_id: userId,
            feature_name: editingFeature.key,
            new_limit: newLimit
        });

        if (limitError) {
            alert("Limit Update failed: " + limitError.message);
        } else {
            setEditingFeature(null);
            fetchDetails();
        }
        setIsSaving(false);
    };


    if (isLoading) return <div className="flex h-96 items-center justify-center"><Loader2 className="animate-spin text-red-500" size={40} /></div>;
    if (!stats) return <div>User not found</div>;

    const { usage, auth_meta } = stats;

    // Chart Data Preparation
    // Mapping keys to RPC input names
    const usageBreakdown = [
        { label: 'Vocabulary', key: 'ai_generations', value: usage?.ai_generations || 0, color: 'bg-emerald-500', icon: Layers },
        { label: 'Roleplay Turns', key: 'roleplay_turns', value: usage?.roleplay_turns || 0, color: 'bg-blue-500', icon: MessageCircle },
        { label: 'Roleplay Scenarios', key: 'roleplay_scenarios', value: usage?.roleplay_scenarios || 0, color: 'bg-indigo-500', icon: User },
        { label: 'Forensics', key: 'forensic_reports', value: usage?.forensic_reports || 0, color: 'bg-amber-500', icon: Shield },
        { label: 'Prosody Gen', key: 'prosody_generations', value: usage?.prosody_generations || 0, color: 'bg-rose-500', icon: User },
        { label: 'Prosody Analysis', key: 'prosody_analysis', value: usage?.prosody_analysis || 0, color: 'bg-purple-500', icon: BarChart2 },
    ];

    const total = usageBreakdown.reduce((acc, item) => acc + item.value, 0);

    return (
        <div className="space-y-8 animate-in fade-in duration-500 relative">

            {/* Edit Modal */}
            <AnimatePresence>
                {editingFeature && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
                        >
                            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                <Pencil size={20} className="text-red-500" />
                                Edit {editingFeature.label}
                            </h3>

                            <div className="space-y-6">
                                {/* Usage Input */}
                                <div>
                                    <label className="text-xs uppercase text-slate-500 font-bold tracking-wider block mb-2">Current Usage</label>
                                    <input
                                        type="number"
                                        value={editUsageValue}
                                        onChange={(e) => setEditUsageValue(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50 text-lg font-mono"
                                    />
                                    <p className="text-[10px] text-slate-500 mt-1">Adjust the amount they have used.</p>
                                </div>

                                {/* Limit Input */}
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="text-xs uppercase text-slate-500 font-bold tracking-wider block">Max Limit</label>
                                        <button
                                            onClick={() => setEditLimitValue('')}
                                            className="text-[10px] text-red-500 hover:text-red-400 flex items-center gap-1"
                                            title="Reset to default tier limit"
                                        >
                                            <Eraser size={10} /> Reset to Default
                                        </button>
                                    </div>
                                    <input
                                        type="number"
                                        value={editLimitValue}
                                        onChange={(e) => setEditLimitValue(e.target.value)}
                                        placeholder={getLimit({ ...usage, [`limit_${editingFeature.key}`]: null }, editingFeature.key).toString() + " (Default)"}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-red-500/50 text-lg font-mono placeholder:text-slate-700"
                                    />
                                    <p className="text-[10px] text-slate-500 mt-1">Leave empty to use the default Tier limit.</p>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={() => setEditingFeature(null)}
                                        className="flex-1 py-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSaveEdit}
                                        disabled={isSaving}
                                        className="flex-1 py-3 rounded-xl bg-red-600 text-white hover:bg-red-500 font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                        {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                        Save
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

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
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {usageBreakdown.map((item) => {
                                const limit = getLimit(usage, item.key);
                                const percent = limit > 0 ? Math.min(100, (item.value / limit) * 100) : 100;
                                const isCustom = usage?.[`limit_${item.key}`] !== null && usage?.[`limit_${item.key}`] !== undefined;

                                return (
                                    <div key={item.label} className={clsx("bg-slate-950 border p-4 rounded-xl relative group transition-all", isCustom ? "border-red-900/50 bg-red-900/5" : "border-slate-800 hover:border-slate-700")}>

                                        <div className="flex items-center gap-3 mb-3">
                                            <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center text-white", item.color)}>
                                                <item.icon size={16} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-xs text-slate-500 uppercase font-bold truncate flex items-center gap-2">
                                                    {item.label}
                                                    {isCustom && <span className="text-[9px] bg-red-500 text-white px-1 py-0.5 rounded ml-1">CUSTOM</span>}
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleEditClick(item)}
                                                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-all"
                                                title="Edit Value"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                        </div>

                                        <div className="flex items-end justify-between mb-2">
                                            <div className="text-2xl font-bold text-white leading-none">
                                                {item.value}
                                                <span className="text-base text-slate-600 font-medium ml-1">/ {limit}</span>
                                            </div>
                                            <div className="text-xs font-bold font-mono text-slate-500">{percent.toFixed(0)}%</div>
                                        </div>

                                        {/* Mini Progress Bar */}
                                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className={clsx("h-full rounded-full transition-all", percent > 90 ? "bg-red-500" : percent > 75 ? "bg-yellow-500" : "bg-emerald-500")}
                                                style={{ width: `${percent}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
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
