import React, { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import {
    BarChart3,
    DollarSign,
    Zap,
    Sparkles,
    MessageSquare,
    Mic,
    Settings,
    Trash2,
    RefreshCw,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import { getAnalyticsLogs, getAnalyticsSummary, clearAnalyticsLogs } from '../../lib/analyticsStorage';
import { getPricing, updatePricing, resetPricing, type ModelPricing } from '../../lib/pricingUtils';
import type { AIGenerationLog, AIModule } from '../../types/schema';

const MODULE_LABELS: Record<AIModule, { label: string; icon: React.ReactNode; color: string }> = {
    ai_generator: { label: 'AI Generator', icon: <Sparkles size={16} />, color: 'from-purple-500 to-indigo-600' },
    prosody_lab: { label: 'Prosody Lab', icon: <Mic size={16} />, color: 'from-emerald-500 to-teal-600' },
    roleplay_arena: { label: 'Roleplay Arena', icon: <MessageSquare size={16} />, color: 'from-amber-500 to-orange-600' }
};

const CostAnalyticsPage: React.FC = () => {
    const [logs, setLogs] = useState<AIGenerationLog[]>([]);
    const [summary, setSummary] = useState<ReturnType<typeof getAnalyticsSummary> | null>(null);
    const [pricing, setPricing] = useState<ModelPricing[]>([]);
    const [showSettings, setShowSettings] = useState(false);
    const [editingModel, setEditingModel] = useState<string | null>(null);
    const [tempInput, setTempInput] = useState('');
    const [tempOutput, setTempOutput] = useState('');

    const loadData = () => {
        setLogs(getAnalyticsLogs());
        setSummary(getAnalyticsSummary());
        setPricing(getPricing());
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleClearLogs = () => {
        if (window.confirm('Are you sure you want to clear all analytics logs? This cannot be undone.')) {
            clearAnalyticsLogs();
            loadData();
        }
    };

    const handleResetPricing = () => {
        if (window.confirm('Reset all pricing to defaults?')) {
            resetPricing();
            loadData();
        }
    };

    const handleSavePricing = (model: string) => {
        const inputVal = parseFloat(tempInput);
        const outputVal = parseFloat(tempOutput);
        if (!isNaN(inputVal) && !isNaN(outputVal)) {
            updatePricing(model, inputVal, outputVal);
            loadData();
        }
        setEditingModel(null);
    };

    const formatCurrency = (value: number) => {
        return value < 0.01 ? `$${value.toFixed(6)}` : `$${value.toFixed(4)}`;
    };

    const formatTokens = (value: number) => {
        if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
        if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
        return value.toString();
    };

    // Calculate max for bar chart scaling
    const maxModuleCost = summary ? Math.max(...Object.values(summary.byModule).map(m => m.cost), 0.0001) : 1;

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto pb-32 space-y-8">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <BarChart3 className="text-emerald-400" /> AI Cost Analytics
                    </h1>
                    <p className="text-slate-400 mt-1">Track your AI generation costs and usage</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowSettings(!showSettings)}
                        className={clsx(
                            "px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all",
                            showSettings ? "bg-white/10" : "bg-white/5 hover:bg-white/10"
                        )}
                    >
                        <Settings size={18} /> Pricing
                        {showSettings ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <button
                        onClick={handleClearLogs}
                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl font-medium flex items-center gap-2 transition-all"
                    >
                        <Trash2 size={18} /> Clear Logs
                    </button>
                </div>
            </header>

            {/* Pricing Settings Panel */}
            {showSettings && (
                <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 space-y-4 animate-in slide-in-from-top-2 duration-300">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-white">Model Pricing (per 1M tokens, USD)</h3>
                        <button
                            onClick={handleResetPricing}
                            className="text-sm text-slate-400 hover:text-white flex items-center gap-1"
                        >
                            <RefreshCw size={14} /> Reset to Defaults
                        </button>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {pricing.filter(p => p.model !== 'default').map((p) => (
                            <div key={p.model} className="bg-black/30 rounded-xl p-4 border border-white/5">
                                <div className="font-mono text-sm text-emerald-400 mb-2 truncate" title={p.model}>
                                    {p.model}
                                </div>
                                {editingModel === p.model ? (
                                    <div className="flex gap-2 items-center">
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={tempInput}
                                            onChange={(e) => setTempInput(e.target.value)}
                                            className="w-20 bg-slate-800 border border-white/10 rounded px-2 py-1 text-sm"
                                            placeholder="Input"
                                        />
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={tempOutput}
                                            onChange={(e) => setTempOutput(e.target.value)}
                                            className="w-20 bg-slate-800 border border-white/10 rounded px-2 py-1 text-sm"
                                            placeholder="Output"
                                        />
                                        <button
                                            onClick={() => handleSavePricing(p.model)}
                                            className="text-emerald-400 text-sm font-medium"
                                        >
                                            Save
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex justify-between items-center">
                                        <div className="text-sm text-slate-300">
                                            In: <span className="text-white font-medium">${p.inputPer1M}</span> |
                                            Out: <span className="text-white font-medium">${p.outputPer1M}</span>
                                        </div>
                                        <button
                                            onClick={() => {
                                                setEditingModel(p.model);
                                                setTempInput(p.inputPer1M.toString());
                                                setTempOutput(p.outputPer1M.toString());
                                            }}
                                            className="text-xs text-slate-500 hover:text-white"
                                        >
                                            Edit
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 rounded-2xl p-6">
                    <div className="flex items-center gap-3 text-emerald-400 mb-2">
                        <DollarSign size={24} />
                        <span className="text-sm font-bold uppercase tracking-wider">Total Cost</span>
                    </div>
                    <div className="text-4xl font-bold text-white">
                        {formatCurrency(summary?.totalCostUSD || 0)}
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/5 border border-purple-500/20 rounded-2xl p-6">
                    <div className="flex items-center gap-3 text-purple-400 mb-2">
                        <Zap size={24} />
                        <span className="text-sm font-bold uppercase tracking-wider">Total Tokens</span>
                    </div>
                    <div className="text-4xl font-bold text-white">
                        {formatTokens(summary?.totalTokens || 0)}
                    </div>
                </div>
                <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20 rounded-2xl p-6">
                    <div className="flex items-center gap-3 text-amber-400 mb-2">
                        <Sparkles size={24} />
                        <span className="text-sm font-bold uppercase tracking-wider">Generations</span>
                    </div>
                    <div className="text-4xl font-bold text-white">
                        {logs.length}
                    </div>
                </div>
            </div>

            {/* Module Breakdown (Bar Chart) */}
            <section className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6">Cost by Module</h3>
                <div className="space-y-4">
                    {(Object.keys(MODULE_LABELS) as AIModule[]).map((module) => {
                        const data = summary?.byModule[module];
                        const cost = data?.cost || 0;
                        const percentage = maxModuleCost > 0 ? (cost / maxModuleCost) * 100 : 0;
                        return (
                            <div key={module} className="space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-2 text-slate-300">
                                        {MODULE_LABELS[module].icon}
                                        {MODULE_LABELS[module].label}
                                    </div>
                                    <div className="text-white font-medium">
                                        {formatCurrency(cost)} ({formatTokens(data?.tokens || 0)} tokens, {data?.count || 0} calls)
                                    </div>
                                </div>
                                <div className="h-3 bg-black/30 rounded-full overflow-hidden">
                                    <div
                                        className={clsx("h-full rounded-full bg-gradient-to-r transition-all duration-500", MODULE_LABELS[module].color)}
                                        style={{ width: `${Math.max(percentage, 1)}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Daily Cost Chart */}
            {summary && summary.byDay.length > 0 && (
                <section className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">Cost Over Time</h3>
                    <div className="flex items-end gap-2 h-40">
                        {summary.byDay.slice(-14).map((day) => { // Last 14 days
                            const maxDayCost = Math.max(...summary.byDay.map(d => d.cost), 0.0001);
                            const heightPct = (day.cost / maxDayCost) * 100;
                            return (
                                <div key={day.date} className="flex-1 flex flex-col items-center gap-1 group">
                                    <div
                                        className="w-full bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-md transition-all group-hover:opacity-80"
                                        style={{ height: `${Math.max(heightPct, 5)}%` }}
                                        title={`${day.date}: ${formatCurrency(day.cost)}`}
                                    />
                                    <span className="text-[10px] text-slate-500 transform -rotate-45 origin-left whitespace-nowrap">
                                        {day.date.slice(5)} {/* MM-DD */}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Logs Table */}
            <section className="bg-slate-900/50 border border-white/10 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Generation Log</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-black/30">
                            <tr className="text-left text-slate-400 uppercase text-xs tracking-wider">
                                <th className="p-3">Timestamp</th>
                                <th className="p-3">Module</th>
                                <th className="p-3">Action</th>
                                <th className="p-3">Model</th>
                                <th className="p-3 text-right">Tokens</th>
                                <th className="p-3 text-right">Cost</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-500">
                                        No AI generations logged yet. Start using AI features and they'll appear here!
                                    </td>
                                </tr>
                            ) : (
                                logs.slice().reverse().slice(0, 50).map((log) => (
                                    <tr key={log.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-3 text-slate-400 font-mono text-xs">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </td>
                                        <td className="p-3">
                                            <span className={clsx(
                                                "px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1",
                                                log.module === 'ai_generator' && "bg-purple-500/20 text-purple-300",
                                                log.module === 'prosody_lab' && "bg-emerald-500/20 text-emerald-300",
                                                log.module === 'roleplay_arena' && "bg-amber-500/20 text-amber-300"
                                            )}>
                                                {MODULE_LABELS[log.module]?.icon}
                                                {MODULE_LABELS[log.module]?.label || log.module}
                                            </span>
                                        </td>
                                        <td className="p-3 text-slate-300 font-mono text-xs">{log.action}</td>
                                        <td className="p-3 text-slate-400 font-mono text-xs truncate max-w-[150px]" title={log.model}>
                                            {log.model.replace('models/', '')}
                                        </td>
                                        <td className="p-3 text-right text-slate-300">
                                            {formatTokens(log.totalTokens)}
                                            <span className="text-slate-500 text-xs ml-1">
                                                ({formatTokens(log.promptTokens)} in / {formatTokens(log.candidatesTokens)} out)
                                            </span>
                                        </td>
                                        <td className="p-3 text-right text-emerald-400 font-medium">
                                            {formatCurrency(log.estimatedCostUSD)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {logs.length > 50 && (
                    <div className="p-3 text-center text-slate-500 text-sm border-t border-white/5">
                        Showing last 50 of {logs.length} entries
                    </div>
                )}
            </section>
        </div>
    );
};

export default CostAnalyticsPage;
