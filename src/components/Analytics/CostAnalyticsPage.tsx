import React, { useState, useEffect, useMemo } from 'react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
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
    ChevronUp,
    TrendingUp,
    Calculator,
    Calendar,
    Activity,
    PieChart,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react';
import { getAnalyticsLogs, getAnalyticsSummary, clearAnalyticsLogs } from '../../lib/analyticsStorage';
import { getPricing, updatePricing, resetPricing, calculateCost, type ModelPricing } from '../../lib/pricingUtils';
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
    const [chartTimeRange, setChartTimeRange] = useState<14 | 30>(14);
    const [hoveredBar, setHoveredBar] = useState<{ date: string; cost: number; tokens: number; count: number } | null>(null);

    // Cost Calculator state
    const [calcModel, setCalcModel] = useState('gemini-2.5-flash');
    const [calcMsgsPerDay, setCalcMsgsPerDay] = useState(10);
    const [calcAvgTokens, setCalcAvgTokens] = useState(1500);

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

    // Get chart data with time range
    const chartData = useMemo(() => {
        if (!summary) return [];
        return summary.byDay.slice(-chartTimeRange);
    }, [summary, chartTimeRange]);

    const maxDayCost = useMemo(() => {
        return Math.max(...chartData.map(d => d.cost), 0.0001);
    }, [chartData]);

    const maxDayTokens = useMemo(() => {
        return Math.max(...chartData.map(d => d.tokens), 1);
    }, [chartData]);

    // Calculated projection
    const calculatedCost = useMemo(() => {
        const tokensPerMsg = calcAvgTokens;
        const dailyTokens = calcMsgsPerDay * tokensPerMsg;
        const inputTokens = Math.floor(dailyTokens * 0.6);
        const outputTokens = Math.floor(dailyTokens * 0.4);
        const dailyCost = calculateCost(calcModel, inputTokens, outputTokens);
        return {
            daily: dailyCost,
            weekly: dailyCost * 7,
            monthly: dailyCost * 30
        };
    }, [calcModel, calcMsgsPerDay, calcAvgTokens]);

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
                        <Trash2 size={18} /> Clear
                    </button>
                </div>
            </header>

            {/* Pricing Settings Panel */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 space-y-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-white">Model Pricing (per 1M tokens, USD)</h3>
                                <button
                                    onClick={handleResetPricing}
                                    className="text-sm text-slate-400 hover:text-white flex items-center gap-1"
                                >
                                    <RefreshCw size={14} /> Reset to Defaults
                                </button>
                            </div>
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-64 overflow-y-auto pr-2">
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
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Summary Cards */}
            <div className="grid md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 text-emerald-400 mb-2">
                        <DollarSign size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">Total Cost</span>
                    </div>
                    <div className="text-3xl font-bold text-white">
                        {formatCurrency(summary?.totalCostUSD || 0)}
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/5 border border-purple-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 text-purple-400 mb-2">
                        <Zap size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">Total Tokens</span>
                    </div>
                    <div className="text-3xl font-bold text-white">
                        {formatTokens(summary?.totalTokens || 0)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                        {formatTokens(summary?.totalInputTokens || 0)} in / {formatTokens(summary?.totalOutputTokens || 0)} out
                    </div>
                </div>
                <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 text-amber-400 mb-2">
                        <Activity size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">API Calls</span>
                    </div>
                    <div className="text-3xl font-bold text-white">
                        {logs.length}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                        Avg {formatTokens(summary?.avgTokensPerCall || 0)} tokens/call
                    </div>
                </div>
                <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-blue-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 text-blue-400 mb-2">
                        <TrendingUp size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">Monthly Projection</span>
                    </div>
                    <div className="text-3xl font-bold text-white">
                        {formatCurrency(summary?.projectedMonthlyCost || 0)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        Based on {formatCurrency(summary?.avgDailyCost || 0)}/day avg
                    </div>
                </div>
            </div>

            {/* Interactive Daily Chart */}
            {summary && summary.byDay.length > 0 && (
                <section className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Calendar size={20} className="text-emerald-400" /> Daily Cost & Tokens
                        </h3>
                        <div className="flex bg-white/5 p-1 rounded-lg">
                            <button
                                onClick={() => setChartTimeRange(14)}
                                className={clsx(
                                    "px-3 py-1 rounded-md text-xs font-bold transition-colors",
                                    chartTimeRange === 14 ? "bg-emerald-500 text-white" : "text-slate-400 hover:text-white"
                                )}
                            >
                                14 Days
                            </button>
                            <button
                                onClick={() => setChartTimeRange(30)}
                                className={clsx(
                                    "px-3 py-1 rounded-md text-xs font-bold transition-colors",
                                    chartTimeRange === 30 ? "bg-emerald-500 text-white" : "text-slate-400 hover:text-white"
                                )}
                            >
                                30 Days
                            </button>
                        </div>
                    </div>

                    {/* Tooltip */}
                    {hoveredBar && (
                        <div className="mb-4 p-3 rounded-xl bg-black/40 border border-white/10 inline-flex gap-6">
                            <div>
                                <span className="text-xs text-slate-500">Date</span>
                                <div className="text-white font-bold">{hoveredBar.date}</div>
                            </div>
                            <div>
                                <span className="text-xs text-slate-500">Cost</span>
                                <div className="text-emerald-400 font-bold">{formatCurrency(hoveredBar.cost)}</div>
                            </div>
                            <div>
                                <span className="text-xs text-slate-500">Tokens</span>
                                <div className="text-purple-400 font-bold">{formatTokens(hoveredBar.tokens)}</div>
                            </div>
                            <div>
                                <span className="text-xs text-slate-500">Calls</span>
                                <div className="text-amber-400 font-bold">{hoveredBar.count}</div>
                            </div>
                        </div>
                    )}

                    <div className="flex items-end gap-1 h-48">
                        {chartData.map((day) => {
                            const costHeight = (day.cost / maxDayCost) * 100;
                            const tokenHeight = (day.tokens / maxDayTokens) * 100;
                            const isHovered = hoveredBar?.date === day.date;
                            return (
                                <div
                                    key={day.date}
                                    className="flex-1 flex flex-col items-center gap-1 group cursor-pointer"
                                    onMouseEnter={() => setHoveredBar(day)}
                                    onMouseLeave={() => setHoveredBar(null)}
                                >
                                    <div className="w-full flex gap-0.5" style={{ height: '160px' }}>
                                        {/* Cost bar */}
                                        <div
                                            className={clsx(
                                                "flex-1 rounded-t-sm transition-all bg-gradient-to-t from-emerald-500 to-teal-400",
                                                isHovered && "ring-2 ring-white/30"
                                            )}
                                            style={{ height: `${Math.max(costHeight, 2)}%`, marginTop: 'auto' }}
                                        />
                                        {/* Token bar */}
                                        <div
                                            className={clsx(
                                                "flex-1 rounded-t-sm transition-all bg-gradient-to-t from-purple-500 to-violet-400",
                                                isHovered && "ring-2 ring-white/30"
                                            )}
                                            style={{ height: `${Math.max(tokenHeight, 2)}%`, marginTop: 'auto' }}
                                        />
                                    </div>
                                    <span className="text-[9px] text-slate-500 transform -rotate-45 origin-left whitespace-nowrap">
                                        {day.date.slice(5)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-4 flex gap-4 text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-gradient-to-r from-emerald-500 to-teal-400" />
                            Cost
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-gradient-to-r from-purple-500 to-violet-400" />
                            Tokens
                        </div>
                    </div>
                </section>
            )}

            {/* Cost Calculator + Model Breakdown */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Cost Calculator */}
                <section className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <Calculator size={20} className="text-amber-400" /> Cost Calculator
                    </h3>

                    <div className="space-y-5">
                        <div>
                            <label className="text-xs text-slate-400 uppercase tracking-wider">Model</label>
                            <select
                                value={calcModel}
                                onChange={(e) => setCalcModel(e.target.value)}
                                className="w-full mt-1 bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                            >
                                {pricing.filter(p => p.model !== 'default').map(p => (
                                    <option key={p.model} value={p.model} className="bg-slate-900">
                                        {p.model} (${p.inputPer1M}/${p.outputPer1M})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Messages/Day</span>
                                <span className="text-white font-bold">{calcMsgsPerDay}</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="100"
                                value={calcMsgsPerDay}
                                onChange={(e) => setCalcMsgsPerDay(Number(e.target.value))}
                                className="w-full mt-2 accent-amber-500"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Avg Tokens/Message</span>
                                <span className="text-white font-bold">{formatTokens(calcAvgTokens)}</span>
                            </div>
                            <input
                                type="range"
                                min="100"
                                max="10000"
                                step="100"
                                value={calcAvgTokens}
                                onChange={(e) => setCalcAvgTokens(Number(e.target.value))}
                                className="w-full mt-2 accent-amber-500"
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10">
                            <div className="text-center p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                <div className="text-xs text-amber-300 mb-1">Daily</div>
                                <div className="text-lg font-bold text-white">{formatCurrency(calculatedCost.daily)}</div>
                            </div>
                            <div className="text-center p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                <div className="text-xs text-purple-300 mb-1">Weekly</div>
                                <div className="text-lg font-bold text-white">{formatCurrency(calculatedCost.weekly)}</div>
                            </div>
                            <div className="text-center p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                <div className="text-xs text-emerald-300 mb-1">Monthly</div>
                                <div className="text-lg font-bold text-white">{formatCurrency(calculatedCost.monthly)}</div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Model Breakdown */}
                <section className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <PieChart size={20} className="text-purple-400" /> Cost by Model
                    </h3>
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                        {summary && Object.entries(summary.byModel)
                            .sort((a, b) => b[1].cost - a[1].cost)
                            .slice(0, 8)
                            .map(([model, data]) => {
                                const maxCost = Math.max(...Object.values(summary.byModel).map(m => m.cost), 0.0001);
                                const pct = (data.cost / maxCost) * 100;
                                return (
                                    <div key={model} className="space-y-1">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-300 font-mono truncate flex-1" title={model}>{model}</span>
                                            <span className="text-white font-medium ml-2">{formatCurrency(data.cost)}</span>
                                        </div>
                                        <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${pct}%` }}
                                                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500"
                                            />
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            {formatTokens(data.tokens)} tokens • {data.count} calls
                                        </div>
                                    </div>
                                );
                            })}
                        {(!summary || Object.keys(summary.byModel).length === 0) && (
                            <p className="text-slate-500 text-center py-8">No model usage data yet</p>
                        )}
                    </div>
                </section>
            </div>

            {/* Module Breakdown */}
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
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.max(percentage, 1)}%` }}
                                        className={clsx("h-full rounded-full bg-gradient-to-r", MODULE_LABELS[module].color)}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Logs Table */}
            <section className="bg-slate-900/50 border border-white/10 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Recent API Calls</h3>
                </div>
                <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-sm">
                        <thead className="bg-black/30 sticky top-0">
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
                                                ({formatTokens(log.promptTokens)} / {formatTokens(log.candidatesTokens)})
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
