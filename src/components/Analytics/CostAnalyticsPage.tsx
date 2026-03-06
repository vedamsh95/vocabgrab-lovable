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
  Layers,
} from 'lucide-react';
import {
  getAnalyticsLogs,
  getAnalyticsSummary,
  clearAnalyticsLogs,
  getAverageTokensPerAction,
} from '../../lib/analyticsStorage';
import {
  getPricing,
  updatePricing,
  resetPricing,
  calculateCost,
  type ModelPricing,
} from '../../lib/pricingUtils';
import type { AIGenerationLog, AIModule } from '../../types/schema';
import { Logo } from '../Common/Logo';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import StandardAppShell from '../Layout/StandardAppShell';

const MODULE_LABELS: Record<AIModule, { label: string; icon: React.ReactNode; color: string }> = {
  ai_generator: {
    label: 'AI Generator',
    icon: <Sparkles size={16} />,
    color: 'from-accent to-accent-hover',
  },
  prosody_lab: {
    label: 'Prosody Lab',
    icon: <Mic size={16} />,
    color: 'from-primary to-primary-hover',
  },
  roleplay_arena: {
    label: 'Roleplay Arena',
    icon: <MessageSquare size={16} />,
    color: 'from-warning to-orange-600',
  },
  reading: { label: 'Reading', icon: <BarChart3 size={16} />, color: 'from-info to-cyan-600' },
  library: { label: 'Library', icon: <Layers size={16} />, color: 'from-pink-500 to-rose-600' },
};

// Default token estimates per action (fallback if no historical data)
const DEFAULT_TOKENS: Record<
  string,
  { input: number; output: number; label: string; icon: string }
> = {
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
  const [hoveredBar, setHoveredBar] = useState<{
    date: string;
    cost: number;
    tokens: number;
    count: number;
  } | null>(null);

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
  const [tokenOverrides, setTokenOverrides] = useState<
    Record<string, { input: number; output: number }>
  >({});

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

  const maxDayCost = useMemo(() => Math.max(...chartData.map((d) => d.cost), 0.0001), [chartData]);
  const maxDayTokens = useMemo(() => Math.max(...chartData.map((d) => d.tokens), 1), [chartData]);
  const maxModuleCost = summary
    ? Math.max(...Object.values(summary.byModule).map((m) => m.cost), 0.0001)
    : 1;

  // Calculate average tokens per action from historical data (uses reusable function)
  const avgTokensPerAction = useMemo(() => {
    const historicalProfiles = getAverageTokensPerAction();
    const result: Record<string, { input: number; output: number; label: string; icon: string }> =
      {};

    for (const [action, defaults] of Object.entries(DEFAULT_TOKENS)) {
      const profile = historicalProfiles[action];
      if (profile && profile.sampleCount > 0) {
        // Use historical data when available
        result[action] = {
          input: profile.avgInputTokens,
          output: profile.avgOutputTokens,
          label: defaults.label,
          icon: defaults.icon,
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
    const breakdown: {
      action: string;
      count: number;
      input: number;
      output: number;
      cost: number;
      label: string;
      icon: string;
    }[] = [];

    for (const [action, count] of Object.entries(forecast)) {
      if (count > 0) {
        // Priority: 1) User overrides, 2) Historical avg, 3) Defaults
        const override = tokenOverrides[action];
        const historical = avgTokensPerAction[action];
        const defaults = DEFAULT_TOKENS[action];

        const inputTokens =
          count * (override?.input ?? historical?.input ?? defaults?.input ?? 500);
        const outputTokens =
          count * (override?.output ?? historical?.output ?? defaults?.output ?? 500);
        const cost = calculateCost(forecastModel, inputTokens, outputTokens);
        totalInputTokens += inputTokens;
        totalOutputTokens += outputTokens;
        breakdown.push({
          action,
          count,
          input: inputTokens,
          output: outputTokens,
          cost,
          label: defaults?.label ?? action,
          icon: defaults?.icon ?? '📦',
        });
      }
    }
    const totalCost = calculateCost(forecastModel, totalInputTokens, totalOutputTokens);
    return {
      totalInputTokens,
      totalOutputTokens,
      totalTokens: totalInputTokens + totalOutputTokens,
      totalCost,
      breakdown: breakdown.sort((a, b) => b.cost - a.cost),
    };
  }, [forecast, forecastModel, avgTokensPerAction, tokenOverrides]);

  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
            title="AI Cost Analytics"
            meta="Track your AI generation costs and usage"
            actions={
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 rounded-lg bg-bg-elevated/50 hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-all"
                title="Pricing Settings"
              >
                <Settings size={16} />
              </button>
            }
          />
          <PageHeader
            leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
            title="AI Cost Analytics"
            meta="Track your AI generation costs and usage"
            actions={
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className={clsx(
                    'px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all',
                    showSettings ? 'bg-bg-elevated' : 'bg-bg-elevated/50 hover:bg-bg-elevated',
                  )}
                >
                  <Settings size={18} /> Pricing{' '}
                  {showSettings ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {clearStep === 0 ? (
                  <button
                    onClick={handleClearLogs}
                    className="px-4 py-2 bg-error/10 hover:bg-error/20 text-error rounded-xl font-medium flex items-center gap-2 transition-all"
                  >
                    <Trash2 size={18} /> Clear
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleClearLogs}
                      className={clsx(
                        'px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all',
                        clearStep === 1 ? 'bg-warning/20 text-warning' : 'bg-error text-white',
                      )}
                    >
                      <Trash2 size={18} /> {clearStep === 1 ? 'Confirm?' : 'DELETE ALL'}
                    </button>
                    <button
                      onClick={cancelClear}
                      className="px-3 py-2 bg-bg-elevated hover:bg-bg-surface text-text-primary rounded-xl text-sm border border-border-default"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            }
          />
        </>
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Pricing Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-bg-surface border border-border-default rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-text-primary">
                    Model Pricing (per 1M tokens, USD)
                  </h3>
                  <button
                    onClick={handleResetPricing}
                    className="text-sm text-text-muted hover:text-text-primary flex items-center gap-1"
                  >
                    <RefreshCw size={14} /> Reset
                  </button>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-64 overflow-y-auto pr-2">
                  {pricing
                    .filter((p) => p.model !== 'default')
                    .map((p) => (
                      <div
                        key={p.model}
                        className="bg-bg-elevated rounded-xl p-4 border border-border-default"
                      >
                        <div
                          className="font-mono text-sm text-primary mb-2 truncate"
                          title={p.model}
                        >
                          {p.model}
                        </div>
                        {editingModel === p.model ? (
                          <div className="flex gap-2 items-center">
                            <input
                              type="number"
                              step="0.01"
                              value={tempInput}
                              onChange={(e) => setTempInput(e.target.value)}
                              className="w-20 bg-bg-surface border border-border-default rounded px-2 py-1 text-sm text-text-primary"
                              placeholder="Input"
                            />
                            <input
                              type="number"
                              step="0.01"
                              value={tempOutput}
                              onChange={(e) => setTempOutput(e.target.value)}
                              className="w-20 bg-bg-surface border border-border-default rounded px-2 py-1 text-sm text-text-primary"
                              placeholder="Output"
                            />
                            <button
                              onClick={() => handleSavePricing(p.model)}
                              className="text-primary text-sm font-medium"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-between items-center">
                            <div className="text-sm text-text-muted">
                              In:{' '}
                              <span className="text-text-primary font-medium">${p.inputPer1M}</span>{' '}
                              | Out:{' '}
                              <span className="text-text-primary font-medium">
                                ${p.outputPer1M}
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                setEditingModel(p.model);
                                setTempInput(p.inputPer1M.toString());
                                setTempOutput(p.outputPer1M.toString());
                              }}
                              className="text-xs text-text-muted hover:text-text-primary"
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
          <div className="bg-gradient-to-br from-primary/10 to-teal-500/5 border border-primary/20 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-primary mb-2">
              <DollarSign size={20} />
              <span className="text-xs font-bold uppercase tracking-wider">Total Cost</span>
            </div>
            <div className="text-3xl font-bold text-text-primary">
              {formatCurrency(summary?.totalCostUSD || 0)}
            </div>
          </div>
          <div className="bg-gradient-to-br from-accent/10 to-indigo-500/5 border border-accent/20 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-accent mb-2">
              <Zap size={20} />
              <span className="text-xs font-bold uppercase tracking-wider">Total Tokens</span>
            </div>
            <div className="text-3xl font-bold text-text-primary">
              {formatTokens(summary?.totalTokens || 0)}
            </div>
            <div className="text-xs text-text-muted mt-1">
              {formatTokens(summary?.totalInputTokens || 0)} in /{' '}
              {formatTokens(summary?.totalOutputTokens || 0)} out
            </div>
          </div>
          <div className="bg-gradient-to-br from-warning/10 to-orange-500/5 border border-warning/20 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-warning mb-2">
              <Activity size={20} />
              <span className="text-xs font-bold uppercase tracking-wider">API Calls</span>
            </div>
            <div className="text-3xl font-bold text-text-primary">{logs.length}</div>
            <div className="text-xs text-text-muted mt-1">
              Avg {formatTokens(summary?.avgTokensPerCall || 0)} tokens/call
            </div>
          </div>
          <div className="bg-gradient-to-br from-info/10 to-cyan-500/5 border border-info/20 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-info mb-2">
              <TrendingUp size={20} />
              <span className="text-xs font-bold uppercase tracking-wider">Monthly Projection</span>
            </div>
            <div className="text-3xl font-bold text-text-primary">
              {formatCurrency(summary?.projectedMonthlyCost || 0)}
            </div>
            <div className="text-xs text-text-muted mt-1">
              Based on {formatCurrency(summary?.avgDailyCost || 0)}/day
            </div>
          </div>
        </div>

        {/* Daily Chart */}
        {summary && summary.byDay.length > 0 && (
          <section className="bg-bg-surface border border-border-default rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                <Calendar size={20} className="text-primary" /> Daily Cost & Tokens
              </h3>
              <div className="flex bg-bg-elevated p-1 rounded-lg">
                <button
                  onClick={() => setChartTimeRange(14)}
                  className={clsx(
                    'px-3 py-1 rounded-md text-xs font-bold transition-colors',
                    chartTimeRange === 14 ? 'bg-primary text-white' : 'text-text-muted',
                  )}
                >
                  14 Days
                </button>
                <button
                  onClick={() => setChartTimeRange(30)}
                  className={clsx(
                    'px-3 py-1 rounded-md text-xs font-bold transition-colors',
                    chartTimeRange === 30 ? 'bg-primary text-white' : 'text-text-muted',
                  )}
                >
                  30 Days
                </button>
              </div>
            </div>
            {hoveredBar && (
              <div className="mb-4 p-3 rounded-xl bg-bg-elevated border border-border-default inline-flex gap-6">
                <div>
                  <span className="text-xs text-text-muted">Date</span>
                  <div className="text-text-primary font-bold">{hoveredBar.date}</div>
                </div>
                <div>
                  <span className="text-xs text-text-muted">Cost</span>
                  <div className="text-primary font-bold">{formatCurrency(hoveredBar.cost)}</div>
                </div>
                <div>
                  <span className="text-xs text-text-muted">Tokens</span>
                  <div className="text-accent font-bold">{formatTokens(hoveredBar.tokens)}</div>
                </div>
                <div>
                  <span className="text-xs text-text-muted">Calls</span>
                  <div className="text-warning font-bold">{hoveredBar.count}</div>
                </div>
              </div>
            )}
            <div className="flex items-end gap-1 h-48">
              {chartData.map((day) => {
                const costH = (day.cost / maxDayCost) * 100;
                const tokenH = (day.tokens / maxDayTokens) * 100;
                const isHov = hoveredBar?.date === day.date;
                return (
                  <div
                    key={day.date}
                    className="flex-1 flex flex-col items-center gap-1 cursor-pointer"
                    onMouseEnter={() => setHoveredBar(day)}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    <div className="w-full flex gap-0.5" style={{ height: '160px' }}>
                      <div
                        className={clsx(
                          'flex-1 rounded-t-sm bg-gradient-to-t from-primary to-teal-400',
                          isHov && 'ring-2 ring-white/30',
                        )}
                        style={{ height: `${Math.max(costH, 2)}%`, marginTop: 'auto' }}
                      />
                      <div
                        className={clsx(
                          'flex-1 rounded-t-sm bg-gradient-to-t from-accent to-violet-400',
                          isHov && 'ring-2 ring-white/30',
                        )}
                        style={{ height: `${Math.max(tokenH, 2)}%`, marginTop: 'auto' }}
                      />
                    </div>
                    <span className="text-[9px] text-text-muted transform -rotate-45 origin-left">
                      {day.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex gap-4 text-xs text-text-muted">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-gradient-to-r from-primary to-teal-400" /> Cost
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-gradient-to-r from-accent to-violet-400" />{' '}
                Tokens
              </div>
            </div>
          </section>
        )}

        {/* Usage Forecaster */}
        <section className="bg-gradient-to-br from-warning/5 via-bg-surface to-accent/5 border border-warning/20 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
            <Calculator size={20} className="text-warning" /> Usage Forecaster
          </h3>
          <p className="text-sm text-text-muted mb-6">
            Plan monthly usage by action type. Token estimates are based on historical usage when
            available.
          </p>
          <div className="mb-6">
            <label className="text-xs text-text-muted uppercase tracking-wider">
              Forecast Model
            </label>
            <select
              value={forecastModel}
              onChange={(e) => setForecastModel(e.target.value)}
              className="w-full mt-1 bg-bg-elevated border border-border-default rounded-xl px-3 py-2 text-sm text-text-primary"
            >
              {pricing
                .filter((p) => p.model !== 'default')
                .map((p) => (
                  <option key={p.model} value={p.model} className="bg-bg-elevated">
                    {p.model} (${p.inputPer1M} in / ${p.outputPer1M} out)
                  </option>
                ))}
            </select>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
            {Object.entries(DEFAULT_TOKENS).map(([action, meta]) => {
              const hist = avgTokensPerAction[action];
              const override = tokenOverrides[action];
              const isHist = logs.some((l) => l.action === action);
              const currentIn = override?.input ?? hist?.input ?? meta.input;
              const currentOut = override?.output ?? hist?.output ?? meta.output;
              return (
                <div
                  key={action}
                  className="bg-bg-elevated/50 rounded-xl p-3 border border-border-subtle"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{meta.icon}</span>
                    <span className="text-xs text-text-secondary font-medium">{meta.label}</span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    value={forecast[action as keyof typeof forecast]}
                    onChange={(e) =>
                      setForecast((prev) => ({
                        ...prev,
                        [action]: Math.max(0, Number(e.target.value)),
                      }))
                    }
                    className="w-full bg-bg-surface border border-border-default rounded-lg px-3 py-2 text-text-primary text-lg font-bold text-center mb-2"
                    placeholder="Count"
                  />
                  <div className="flex gap-1 text-[10px]">
                    <div className="flex-1">
                      <label className="text-text-muted">In</label>
                      <input
                        type="number"
                        min="0"
                        value={currentIn}
                        onChange={(e) =>
                          setTokenOverrides((prev) => ({
                            ...prev,
                            [action]: {
                              input: Math.max(0, Number(e.target.value)),
                              output: currentOut,
                            },
                          }))
                        }
                        className="w-full bg-bg-surface border border-border-subtle rounded px-1 py-0.5 text-text-secondary text-center"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-text-muted">Out</label>
                      <input
                        type="number"
                        min="0"
                        value={currentOut}
                        onChange={(e) =>
                          setTokenOverrides((prev) => ({
                            ...prev,
                            [action]: {
                              input: currentIn,
                              output: Math.max(0, Number(e.target.value)),
                            },
                          }))
                        }
                        className="w-full bg-bg-surface border border-border-subtle rounded px-1 py-0.5 text-text-secondary text-center"
                      />
                    </div>
                  </div>
                  <div className="text-[10px] text-text-muted mt-1 text-center">
                    {isHist ? (
                      <span className="text-primary">✓ from history</span>
                    ) : (
                      <span>defaults</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="border-t border-border-default pt-6">
            <div className="grid md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 rounded-xl bg-accent/10 border border-accent/20">
                <div className="text-xs text-accent uppercase mb-1">Total Input</div>
                <div className="text-xl font-bold text-text-primary">
                  {formatTokens(forecastResult.totalInputTokens)}
                </div>
              </div>
              <div className="text-center p-4 rounded-xl bg-info/10 border border-info/20">
                <div className="text-xs text-info uppercase mb-1">Total Output</div>
                <div className="text-xl font-bold text-text-primary">
                  {formatTokens(forecastResult.totalOutputTokens)}
                </div>
              </div>
              <div className="text-center p-4 rounded-xl bg-slate-500/10 border border-slate-500/20">
                <div className="text-xs text-text-muted uppercase mb-1">Total Tokens</div>
                <div className="text-xl font-bold text-text-primary">
                  {formatTokens(forecastResult.totalTokens)}
                </div>
              </div>
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-primary/20 to-teal-500/20 border border-primary/30">
                <div className="text-xs text-primary uppercase mb-1">Total Cost</div>
                <div className="text-2xl font-bold text-primary">
                  {formatCurrency(forecastResult.totalCost)}
                </div>
              </div>
            </div>
            {forecastResult.breakdown.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-text-primary mb-3">Cost Breakdown</h4>
                {forecastResult.breakdown.map((item) => {
                  const pct = (item.cost / forecastResult.totalCost) * 100;
                  return (
                    <div key={item.action} className="flex items-center gap-3">
                      <span className="text-lg w-8">{item.icon}</span>
                      <span className="text-sm text-text-secondary w-32">{item.label}</span>
                      <span className="text-xs text-text-muted w-12 text-right">×{item.count}</span>
                      <div className="flex-1 h-2 bg-bg-elevated rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-warning to-orange-400"
                        />
                      </div>
                      <span className="text-sm font-bold text-text-primary w-20 text-right">
                        {formatCurrency(item.cost)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Model + Module Breakdown */}
        <div className="grid md:grid-cols-2 gap-6">
          <section className="bg-bg-surface border border-border-default rounded-2xl p-6">
            <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
              <PieChart size={20} className="text-accent" /> Cost by Model
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
              {summary &&
                Object.entries(summary.byModel)
                  .sort((a, b) => b[1].cost - a[1].cost)
                  .slice(0, 8)
                  .map(([model, data]) => {
                    const max = Math.max(
                      ...Object.values(summary.byModel).map((m) => m.cost),
                      0.0001,
                    );
                    const pct = (data.cost / max) * 100;
                    return (
                      <div key={model} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span
                            className="text-text-secondary font-mono truncate flex-1"
                            title={model}
                          >
                            {model}
                          </span>
                          <span className="text-text-primary font-medium ml-2">
                            {formatCurrency(data.cost)}
                          </span>
                        </div>
                        <div className="h-2 bg-bg-elevated rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-accent to-indigo-500"
                          />
                        </div>
                        <div className="text-xs text-text-muted">
                          {formatTokens(data.tokens)} tokens • {data.count} calls
                        </div>
                      </div>
                    );
                  })}
              {(!summary || Object.keys(summary.byModel).length === 0) && (
                <p className="text-text-muted text-center py-8">No model usage data yet</p>
              )}
            </div>
          </section>
          <section className="bg-bg-surface border border-border-default rounded-2xl p-6">
            <h3 className="text-lg font-bold text-text-primary mb-6">Cost by Module</h3>
            <div className="space-y-4">
              {(Object.keys(MODULE_LABELS) as AIModule[]).map((module) => {
                const data = summary?.byModule[module];
                const cost = data?.cost || 0;
                const pct = maxModuleCost > 0 ? (cost / maxModuleCost) * 100 : 0;
                return (
                  <div key={module} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-2 text-text-secondary">
                        {MODULE_LABELS[module].icon} {MODULE_LABELS[module].label}
                      </div>
                      <div className="text-text-primary font-medium">
                        {formatCurrency(cost)} ({formatTokens(data?.tokens || 0)} tokens)
                      </div>
                    </div>
                    <div className="h-3 bg-bg-elevated rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(pct, 1)}%` }}
                        className={clsx(
                          'h-full rounded-full bg-gradient-to-r',
                          MODULE_LABELS[module].color,
                        )}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Logs Table */}
        <section className="bg-bg-surface border border-border-default rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border-subtle">
            <h3 className="text-lg font-bold text-text-primary">Recent API Calls</h3>
          </div>
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-sm">
              <thead className="bg-bg-elevated sticky top-0">
                <tr className="text-left text-text-muted uppercase text-xs tracking-wider">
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
                    <td colSpan={6} className="p-8 text-center text-text-muted">
                      No AI generations logged yet. Start using AI features!
                    </td>
                  </tr>
                ) : (
                  logs
                    .slice()
                    .reverse()
                    .slice(0, 50)
                    .map((log) => (
                      <tr
                        key={log.id}
                        className="border-t border-border-subtle hover:bg-bg-elevated"
                      >
                        <td className="p-3 text-text-muted font-mono text-xs">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="p-3">
                          <span
                            className={clsx(
                              'px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1',
                              log.module === 'ai_generator' && 'bg-accent/20 text-accent',
                              log.module === 'prosody_lab' && 'bg-primary/20 text-primary',
                              log.module === 'roleplay_arena' && 'bg-warning/20 text-warning',
                            )}
                          >
                            {MODULE_LABELS[log.module]?.icon}{' '}
                            {MODULE_LABELS[log.module]?.label || log.module}
                          </span>
                        </td>
                        <td className="p-3 text-text-secondary font-mono text-xs">{log.action}</td>
                        <td
                          className="p-3 text-text-muted font-mono text-xs truncate max-w-[150px]"
                          title={log.model}
                        >
                          {log.model.replace('models/', '')}
                        </td>
                        <td className="p-3 text-right text-text-secondary">
                          {formatTokens(log.totalTokens)}
                          <span className="text-text-muted text-xs ml-1">
                            ({formatTokens(log.promptTokens)} / {formatTokens(log.candidatesTokens)}
                            )
                          </span>
                        </td>
                        <td className="p-3 text-right text-primary font-medium">
                          {formatCurrency(log.estimatedCostUSD)}
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
          {logs.length > 50 && (
            <div className="p-3 text-center text-text-muted text-sm border-t border-border-subtle">
              Showing last 50 of {logs.length} entries
            </div>
          )}
        </section>
      </div>
    </StandardAppShell>
  );
};

export default CostAnalyticsPage;
