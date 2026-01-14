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
    Layers
} from 'lucide-react';
import { getAnalyticsLogs, getAnalyticsSummary, clearAnalyticsLogs, getAverageTokensPerAction } from '../../lib/analyticsStorage';
import { getPricing, updatePricing, resetPricing, calculateCost, type ModelPricing } from '../../lib/pricingUtils';
import type { AIGenerationLog, AIModule } from '../../types/schema';

const MODULE_LABELS: Record<AIModule, { label: string; icon: React.ReactNode; color: string }> = {
    ai_generator: { label: 'AI Generator', icon: <Sparkles size={16} />, color: 'from-purple-500 to-indigo-600' },
    prosody_lab: { label: 'Prosody Lab', icon: <Mic size={16} />, color: 'from-emerald-500 to-teal-600' },
    roleplay_arena: { label: 'Roleplay Arena', icon: <MessageSquare size={16} />, color: 'from-amber-500 to-orange-600' },
    reading: { label: 'Reading', icon: <BarChart3 size={16} />, color: 'from-blue-500 to-cyan-600' },
    library: { label: 'Library', icon: <Layers size={16} />, color: 'from-pink-500 to-rose-600' }
};

// Default token estimates per action (fallback if no historical data)
const DEFAULT_TOKENS: Record<string, { input: number; output: number; label: string; icon: string }> = {
    generate_blueprints: { input: 800, output: 3000, label: 'Blueprints', icon: '📋' },
    generate_vocab: { input: 500, output: 1500, label: 'Vocab Cards', icon: '📚' },
    generate_cheat_codes: { input: 600, output: 2000, label: 'Cheat Codes', icon: '🧠' },
    roleplay_chat: { input: 400, output: 600, label: 'Roleplay Msgs', icon: '💬' },
    social_sim_chat: { input: 500, output: 800, label: 'Social Sim', icon: '🎭' },
    stress_chat: { input: 500, output: 700, label: 'Stress Mode', icon: '⚡' },
    forensic_report: { input: 1200, output: 3500, label: 'Forensic Reports', icon: '📊' },
    analyze_pronunciation: { input: 300, output: 500, label: 'Pronunciation', icon: '🎤' },
    generate_reading: { input: 600, output: 2500, label: 'Generate Reading', icon: '📖' },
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

    // Multi-Action Usage Forecaster state
    const [forecastModel, setForecastModel] = useState('gemini-2.5-flash');
    const [forecast, setForecast] = useState({
        generate_blueprints: 0,
        generate_vocab: 0,
        generate_cheat_codes: 0,
        roleplay_chat: 50,
        social_sim_chat: 20,
        stress_chat: 10,
        forensic_report: 5,
        analyze_pronunciation: 10,
        generate_reading: 0,
    });

    // Token overrides for custom predictions (user can edit these)
    const [tokenOverrides, setTokenOverrides] = useState<Record<string, { input: number; output: number }>>({});

    const loadData = () => {
        setLogs(getAnalyticsLogs());
        setSummary(getAnalyticsSummary());
        setPricing(getPricing());
    };

    useEffect(() => {
        loadData();
    }, []);

    // Multi-step clear confirmation
    const [clearStep, setClearStep] = useState<0 | 1 | 2>(0);

    const handleClearLogs = () => {
        if (clearStep === 0) {
            setClearStep(1);
        } else if (clearStep === 1) {
            setClearStep(2);
        } else {
            clearAnalyticsLogs();
            loadData();
            setClearStep(0);
        }
    };

    const cancelClear = () => setClearStep(0);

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

    const maxDayCost = useMemo(() => Math.max(...chartData.map(d => d.cost), 0.0001), [chartData]);
    const maxDayTokens = useMemo(() => Math.max(...chartData.map(d => d.tokens), 1), [chartData]);
    const maxModuleCost = summary ? Math.max(...Object.values(summary.byModule).map(m => m.cost), 0.0001) : 1;

    // Calculate average tokens per action from historical data (uses reusable function)
    const avgTokensPerAction = useMemo(() => {
        const historicalProfiles = getAverageTokensPerAction();
        const result: Record<string, { input: number; output: number; label: string; icon: string }> = {};

        for (const [action, defaults] of Object.entries(DEFAULT_TOKENS)) {
            const profile = historicalProfiles[action];
            if (profile && profile.sampleCount > 0) {
                // Use historical data when available
                result[action] = {
                    input: profile.avgInputTokens,
                    output: profile.avgOutputTokens,
                    label: defaults.label,
                    icon: defaults.icon
                };
            } else {
                // Fall back to defaults
                result[action] = defaults;
            }
        }
        return result;
    }, [logs]);

    // Calculate comprehensive forecast
    const forecastResult = useMemo(() => {
        let totalInputTokens = 0;
        let totalOutputTokens = 0;
        const breakdown: { action: string; count: number; input: number; output: number; cost: number; label: string; icon: string }[] = [];

        for (const [action, count] of Object.entries(forecast)) {
            if (count > 0) {
                // Priority: 1) User overrides, 2) Historical avg, 3) Defaults
                const override = tokenOverrides[action];
                const historical = avgTokensPerAction[action];
                const defaults = DEFAULT_TOKENS[action];

                const inputTokens = count * (override?.input ?? historical?.input ?? defaults?.input ?? 500);
                const outputTokens = count * (override?.output ?? historical?.output ?? defaults?.output ?? 500);
                const cost = calculateCost(forecastModel, inputTokens, outputTokens);
                totalInputTokens += inputTokens;
                totalOutputTokens += outputTokens;
                breakdown.push({ action, count, input: inputTokens, output: outputTokens, cost, label: defaults?.label ?? action, icon: defaults?.icon ?? '📦' });
            }
        }
        const totalCost = calculateCost(forecastModel, totalInputTokens, totalOutputTokens);
        return { totalInputTokens, totalOutputTokens, totalTokens: totalInputTokens + totalOutputTokens, totalCost, breakdown: breakdown.sort((a, b) => b.cost - a.cost) };
    }, [forecast, forecastModel, avgTokensPerAction, tokenOverrides]);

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
                    <button onClick={() => setShowSettings(!showSettings)} className={clsx("px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all", showSettings ? "bg-white/10" : "bg-white/5 hover:bg-white/10")}>
                        <Settings size={18} /> Pricing {showSettings ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {clearStep === 0 ? (
                        <button onClick={handleClearLogs} className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl font-medium flex items-center gap-2 transition-all">
                            <Trash2 size={18} /> Clear
                        </button>
                    ) : (
                        <div className="flex gap-2">
                            <button onClick={handleClearLogs} className={clsx("px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all", clearStep === 1 ? "bg-orange-500/20 text-orange-400" : "bg-red-600 text-white")}>
                                <Trash2 size={18} /> {clearStep === 1 ? "Confirm?" : "DELETE ALL"}
                            </button>
                            <button onClick={cancelClear} className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-sm">
                                Cancel
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* Pricing Settings Panel */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 space-y-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-white">Model Pricing (per 1M tokens, USD)</h3>
                                <button onClick={handleResetPricing} className="text-sm text-slate-400 hover:text-white flex items-center gap-1"><RefreshCw size={14} /> Reset</button>
                            </div>
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-64 overflow-y-auto pr-2">
                                {pricing.filter(p => p.model !== 'default').map((p) => (
                                    <div key={p.model} className="bg-black/30 rounded-xl p-4 border border-white/5">
                                        <div className="font-mono text-sm text-emerald-400 mb-2 truncate" title={p.model}>{p.model}</div>
                                        {editingModel === p.model ? (
                                            <div className="flex gap-2 items-center">
                                                <input type="number" step="0.01" value={tempInput} onChange={(e) => setTempInput(e.target.value)} className="w-20 bg-slate-800 border border-white/10 rounded px-2 py-1 text-sm" placeholder="Input" />
                                                <input type="number" step="0.01" value={tempOutput} onChange={(e) => setTempOutput(e.target.value)} className="w-20 bg-slate-800 border border-white/10 rounded px-2 py-1 text-sm" placeholder="Output" />
                                                <button onClick={() => handleSavePricing(p.model)} className="text-emerald-400 text-sm font-medium">Save</button>
                                            </div>
                                        ) : (
                                            <div className="flex justify-between items-center">
                                                <div className="text-sm text-slate-300">In: <span className="text-white font-medium">${p.inputPer1M}</span> | Out: <span className="text-white font-medium">${p.outputPer1M}</span></div>
                                                <button onClick={() => { setEditingModel(p.model); setTempInput(p.inputPer1M.toString()); setTempOutput(p.outputPer1M.toString()); }} className="text-xs text-slate-500 hover:text-white">Edit</button>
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
                    <div className="flex items-center gap-2 text-emerald-400 mb-2"><DollarSign size={20} /><span className="text-xs font-bold uppercase tracking-wider">Total Cost</span></div>
                    <div className="text-3xl font-bold text-white">{formatCurrency(summary?.totalCostUSD || 0)}</div>
                </div>
                <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/5 border border-purple-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 text-purple-400 mb-2"><Zap size={20} /><span className="text-xs font-bold uppercase tracking-wider">Total Tokens</span></div>
                    <div className="text-3xl font-bold text-white">{formatTokens(summary?.totalTokens || 0)}</div>
                    <div className="text-xs text-slate-500 mt-1">{formatTokens(summary?.totalInputTokens || 0)} in / {formatTokens(summary?.totalOutputTokens || 0)} out</div>
                </div>
                <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 text-amber-400 mb-2"><Activity size={20} /><span className="text-xs font-bold uppercase tracking-wider">API Calls</span></div>
                    <div className="text-3xl font-bold text-white">{logs.length}</div>
                    <div className="text-xs text-slate-500 mt-1">Avg {formatTokens(summary?.avgTokensPerCall || 0)} tokens/call</div>
                </div>
                <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-blue-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 text-blue-400 mb-2"><TrendingUp size={20} /><span className="text-xs font-bold uppercase tracking-wider">Monthly Projection</span></div>
                    <div className="text-3xl font-bold text-white">{formatCurrency(summary?.projectedMonthlyCost || 0)}</div>
                    <div className="text-xs text-slate-500 mt-1">Based on {formatCurrency(summary?.avgDailyCost || 0)}/day</div>
                </div>
            </div>

            {/* Daily Chart */}
            {summary && summary.byDay.length > 0 && (
                <section className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2"><Calendar size={20} className="text-emerald-400" /> Daily Cost & Tokens</h3>
                        <div className="flex bg-white/5 p-1 rounded-lg">
                            <button onClick={() => setChartTimeRange(14)} className={clsx("px-3 py-1 rounded-md text-xs font-bold transition-colors", chartTimeRange === 14 ? "bg-emerald-500 text-white" : "text-slate-400")}>14 Days</button>
                            <button onClick={() => setChartTimeRange(30)} className={clsx("px-3 py-1 rounded-md text-xs font-bold transition-colors", chartTimeRange === 30 ? "bg-emerald-500 text-white" : "text-slate-400")}>30 Days</button>
                        </div>
                    </div>
                    {hoveredBar && (
                        <div className="mb-4 p-3 rounded-xl bg-black/40 border border-white/10 inline-flex gap-6">
                            <div><span className="text-xs text-slate-500">Date</span><div className="text-white font-bold">{hoveredBar.date}</div></div>
                            <div><span className="text-xs text-slate-500">Cost</span><div className="text-emerald-400 font-bold">{formatCurrency(hoveredBar.cost)}</div></div>
                            <div><span className="text-xs text-slate-500">Tokens</span><div className="text-purple-400 font-bold">{formatTokens(hoveredBar.tokens)}</div></div>
                            <div><span className="text-xs text-slate-500">Calls</span><div className="text-amber-400 font-bold">{hoveredBar.count}</div></div>
                        </div>
                    )}
                    <div className="flex items-end gap-1 h-48">
                        {chartData.map((day) => {
                            const costH = (day.cost / maxDayCost) * 100;
                            const tokenH = (day.tokens / maxDayTokens) * 100;
                            const isHov = hoveredBar?.date === day.date;
                            return (
                                <div key={day.date} className="flex-1 flex flex-col items-center gap-1 cursor-pointer" onMouseEnter={() => setHoveredBar(day)} onMouseLeave={() => setHoveredBar(null)}>
                                    <div className="w-full flex gap-0.5" style={{ height: '160px' }}>
                                        <div className={clsx("flex-1 rounded-t-sm bg-gradient-to-t from-emerald-500 to-teal-400", isHov && "ring-2 ring-white/30")} style={{ height: `${Math.max(costH, 2)}%`, marginTop: 'auto' }} />
                                        <div className={clsx("flex-1 rounded-t-sm bg-gradient-to-t from-purple-500 to-violet-400", isHov && "ring-2 ring-white/30")} style={{ height: `${Math.max(tokenH, 2)}%`, marginTop: 'auto' }} />
                                    </div>
                                    <span className="text-[9px] text-slate-500 transform -rotate-45 origin-left">{day.date.slice(5)}</span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-4 flex gap-4 text-xs text-slate-400">
                        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-gradient-to-r from-emerald-500 to-teal-400" /> Cost</div>
                        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-gradient-to-r from-purple-500 to-violet-400" /> Tokens</div>
                    </div>
                </section>
            )}

            {/* Usage Forecaster */}
            <section className="bg-gradient-to-br from-amber-500/5 via-slate-900/50 to-purple-500/5 border border-amber-500/20 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Calculator size={20} className="text-amber-400" /> Usage Forecaster</h3>
                <p className="text-sm text-slate-400 mb-6">Plan monthly usage by action type. Token estimates are based on historical usage when available.</p>
                <div className="mb-6">
                    <label className="text-xs text-slate-400 uppercase tracking-wider">Forecast Model</label>
                    <select value={forecastModel} onChange={(e) => setForecastModel(e.target.value)} className="w-full mt-1 bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-sm text-white">
                        {pricing.filter(p => p.model !== 'default').map(p => (
                            <option key={p.model} value={p.model} className="bg-slate-900">{p.model} (${p.inputPer1M} in / ${p.outputPer1M} out)</option>
                        ))}
                    </select>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                    {Object.entries(DEFAULT_TOKENS).map(([action, meta]) => {
                        const hist = avgTokensPerAction[action];
                        const override = tokenOverrides[action];
                        const isHist = logs.some(l => l.action === action);
                        const currentIn = override?.input ?? hist?.input ?? meta.input;
                        const currentOut = override?.output ?? hist?.output ?? meta.output;
                        return (
                            <div key={action} className="bg-black/20 rounded-xl p-3 border border-white/5">
                                <div className="flex items-center gap-2 mb-2"><span className="text-lg">{meta.icon}</span><span className="text-xs text-slate-300 font-medium">{meta.label}</span></div>
                                <input type="number" min="0" value={forecast[action as keyof typeof forecast]} onChange={(e) => setForecast(prev => ({ ...prev, [action]: Math.max(0, Number(e.target.value)) }))} className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-lg font-bold text-center mb-2" placeholder="Count" />
                                <div className="flex gap-1 text-[10px]">
                                    <div className="flex-1">
                                        <label className="text-slate-500">In</label>
                                        <input type="number" min="0" value={currentIn} onChange={(e) => setTokenOverrides(prev => ({ ...prev, [action]: { input: Math.max(0, Number(e.target.value)), output: currentOut } }))} className="w-full bg-black/40 border border-white/5 rounded px-1 py-0.5 text-slate-300 text-center" />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-slate-500">Out</label>
                                        <input type="number" min="0" value={currentOut} onChange={(e) => setTokenOverrides(prev => ({ ...prev, [action]: { input: currentIn, output: Math.max(0, Number(e.target.value)) } }))} className="w-full bg-black/40 border border-white/5 rounded px-1 py-0.5 text-slate-300 text-center" />
                                    </div>
                                </div>
                                <div className="text-[10px] text-slate-500 mt-1 text-center">
                                    {isHist ? <span className="text-emerald-400">✓ from history</span> : <span>defaults</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="border-t border-white/10 pt-6">
                    <div className="grid md:grid-cols-4 gap-4 mb-6">
                        <div className="text-center p-4 rounded-xl bg-purple-500/10 border border-purple-500/20"><div className="text-xs text-purple-300 uppercase mb-1">Total Input</div><div className="text-xl font-bold text-white">{formatTokens(forecastResult.totalInputTokens)}</div></div>
                        <div className="text-center p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"><div className="text-xs text-blue-300 uppercase mb-1">Total Output</div><div className="text-xl font-bold text-white">{formatTokens(forecastResult.totalOutputTokens)}</div></div>
                        <div className="text-center p-4 rounded-xl bg-slate-500/10 border border-slate-500/20"><div className="text-xs text-slate-300 uppercase mb-1">Total Tokens</div><div className="text-xl font-bold text-white">{formatTokens(forecastResult.totalTokens)}</div></div>
                        <div className="text-center p-4 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30"><div className="text-xs text-emerald-300 uppercase mb-1">Total Cost</div><div className="text-2xl font-bold text-emerald-400">{formatCurrency(forecastResult.totalCost)}</div></div>
                    </div>
                    {forecastResult.breakdown.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="text-sm font-bold text-white mb-3">Cost Breakdown</h4>
                            {forecastResult.breakdown.map(item => {
                                const pct = (item.cost / forecastResult.totalCost) * 100;
                                return (
                                    <div key={item.action} className="flex items-center gap-3">
                                        <span className="text-lg w-8">{item.icon}</span>
                                        <span className="text-sm text-slate-300 w-32">{item.label}</span>
                                        <span className="text-xs text-slate-500 w-12 text-right">×{item.count}</span>
                                        <div className="flex-1 h-2 bg-black/30 rounded-full overflow-hidden">
                                            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400" />
                                        </div>
                                        <span className="text-sm font-bold text-white w-20 text-right">{formatCurrency(item.cost)}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Model + Module Breakdown */}
            <div className="grid md:grid-cols-2 gap-6">
                <section className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><PieChart size={20} className="text-purple-400" /> Cost by Model</h3>
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                        {summary && Object.entries(summary.byModel).sort((a, b) => b[1].cost - a[1].cost).slice(0, 8).map(([model, data]) => {
                            const max = Math.max(...Object.values(summary.byModel).map(m => m.cost), 0.0001);
                            const pct = (data.cost / max) * 100;
                            return (
                                <div key={model} className="space-y-1">
                                    <div className="flex justify-between text-sm"><span className="text-slate-300 font-mono truncate flex-1" title={model}>{model}</span><span className="text-white font-medium ml-2">{formatCurrency(data.cost)}</span></div>
                                    <div className="h-2 bg-black/30 rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500" /></div>
                                    <div className="text-xs text-slate-500">{formatTokens(data.tokens)} tokens • {data.count} calls</div>
                                </div>
                            );
                        })}
                        {(!summary || Object.keys(summary.byModel).length === 0) && <p className="text-slate-500 text-center py-8">No model usage data yet</p>}
                    </div>
                </section>
                <section className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">Cost by Module</h3>
                    <div className="space-y-4">
                        {(Object.keys(MODULE_LABELS) as AIModule[]).map((module) => {
                            const data = summary?.byModule[module];
                            const cost = data?.cost || 0;
                            const pct = maxModuleCost > 0 ? (cost / maxModuleCost) * 100 : 0;
                            return (
                                <div key={module} className="space-y-2">
                                    <div className="flex justify-between items-center text-sm">
                                        <div className="flex items-center gap-2 text-slate-300">{MODULE_LABELS[module].icon} {MODULE_LABELS[module].label}</div>
                                        <div className="text-white font-medium">{formatCurrency(cost)} ({formatTokens(data?.tokens || 0)} tokens)</div>
                                    </div>
                                    <div className="h-3 bg-black/30 rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(pct, 1)}%` }} className={clsx("h-full rounded-full bg-gradient-to-r", MODULE_LABELS[module].color)} /></div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            {/* Logs Table */}
            <section className="bg-slate-900/50 border border-white/10 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-white/5"><h3 className="text-lg font-bold text-white">Recent API Calls</h3></div>
                <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-sm">
                        <thead className="bg-black/30 sticky top-0">
                            <tr className="text-left text-slate-400 uppercase text-xs tracking-wider">
                                <th className="p-3">Timestamp</th><th className="p-3">Module</th><th className="p-3">Action</th><th className="p-3">Model</th><th className="p-3 text-right">Tokens</th><th className="p-3 text-right">Cost</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.length === 0 ? (
                                <tr><td colSpan={6} className="p-8 text-center text-slate-500">No AI generations logged yet. Start using AI features!</td></tr>
                            ) : (
                                logs.slice().reverse().slice(0, 50).map((log) => (
                                    <tr key={log.id} className="border-t border-white/5 hover:bg-white/5">
                                        <td className="p-3 text-slate-400 font-mono text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td className="p-3"><span className={clsx("px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1", log.module === 'ai_generator' && "bg-purple-500/20 text-purple-300", log.module === 'prosody_lab' && "bg-emerald-500/20 text-emerald-300", log.module === 'roleplay_arena' && "bg-amber-500/20 text-amber-300")}>{MODULE_LABELS[log.module]?.icon} {MODULE_LABELS[log.module]?.label || log.module}</span></td>
                                        <td className="p-3 text-slate-300 font-mono text-xs">{log.action}</td>
                                        <td className="p-3 text-slate-400 font-mono text-xs truncate max-w-[150px]" title={log.model}>{log.model.replace('models/', '')}</td>
                                        <td className="p-3 text-right text-slate-300">{formatTokens(log.totalTokens)}<span className="text-slate-500 text-xs ml-1">({formatTokens(log.promptTokens)} / {formatTokens(log.candidatesTokens)})</span></td>
                                        <td className="p-3 text-right text-emerald-400 font-medium">{formatCurrency(log.estimatedCostUSD)}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {logs.length > 50 && <div className="p-3 text-center text-slate-500 text-sm border-t border-white/5">Showing last 50 of {logs.length} entries</div>}
            </section>
        </div>
    );
};

export default CostAnalyticsPage;
