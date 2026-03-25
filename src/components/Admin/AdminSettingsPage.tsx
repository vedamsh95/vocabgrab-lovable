import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/auth';
import { Settings, Save, Server, Loader2, ShieldAlert } from 'lucide-react';

interface LLMConfig {
  active_provider: string;
  scope: 'global' | 'admin_only';
  providers: Record<string, { model: string }>;
}

const AVAILABLE_PROVIDERS = [
  { id: 'gemini', name: 'Google Gemini', defaultModel: 'gemini-2.5-flash-lite' },
  { id: 'openai', name: 'OpenAI', defaultModel: 'gpt-4o-mini' },
  { id: 'minimax', name: 'MiniMax', defaultModel: 'MiniMax-Text-01' },
  { id: 'qwen', name: 'Alibaba Qwen', defaultModel: 'qwen-plus' },
];

export const AdminSettingsPage: React.FC = () => {
  const [config, setConfig] = useState<LLMConfig>({
    active_provider: 'gemini',
    scope: 'global',
    providers: {
      gemini: { model: 'gemini-2.5-flash-lite' },
      openai: { model: 'gpt-4o-mini' },
      minimax: { model: 'MiniMax-Text-01' },
      qwen: { model: 'qwen-plus' },
    },
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await supabase
        .from('app_config')
        .select('value')
        .eq('key', 'llm_provider')
        .single();

      if (data?.value) {
        // Merge with defaults to ensure all providers exist
        setConfig((prev) => ({
          ...prev,
          ...data.value,
          providers: { ...prev.providers, ...(data.value.providers || {}) },
        }));
      }
    } catch (error) {
      console.error('Failed to fetch config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage('');
    try {
      const { error } = await supabase.from('app_config').upsert(
        {
          key: 'llm_provider',
          value: config as unknown as any,
        },
        { onConflict: 'key' },
      );

      if (error) throw error;
      setMessage('Settings saved successfully.');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const updateProviderModel = (providerId: string, model: string) => {
    setConfig((prev) => ({
      ...prev,
      providers: {
        ...prev.providers,
        [providerId]: { model },
      },
    }));
  };

  if (isLoading)
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="animate-spin text-blue-500" />
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="text-slate-400" />
          Global Settings
        </h1>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          Save Changes
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg flex items-center gap-2 ${message.includes('Error') ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'}`}
        >
          {message}
        </div>
      )}

      {/* LLM Provider Card */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Server className="text-blue-500" size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">LLM Routing Engine</h2>
            <p className="text-sm text-slate-400">
              Manage the active AI model for dynamic generations.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Active Settings */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Active Provider
              </label>
              <select
                value={config.active_provider}
                onChange={(e) => setConfig({ ...config, active_provider: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg p-3 outline-none focus:border-blue-500 transition-colors"
              >
                {AVAILABLE_PROVIDERS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Rollout Scope</label>

              <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-800 bg-slate-950/50 cursor-pointer hover:bg-slate-800 transition-colors">
                <input
                  type="radio"
                  name="scope"
                  value="global"
                  checked={config.scope === 'global'}
                  onChange={() => setConfig({ ...config, scope: 'global' })}
                  className="mt-1"
                />
                <div>
                  <div className="text-white font-medium">Global (All Users)</div>
                  <div className="text-xs text-slate-400">
                    All generations will route through the active provider.
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-800 bg-slate-950/50 cursor-pointer hover:bg-slate-800 transition-colors">
                <input
                  type="radio"
                  name="scope"
                  value="admin_only"
                  checked={config.scope === 'admin_only'}
                  onChange={() => setConfig({ ...config, scope: 'admin_only' })}
                  className="mt-1"
                />
                <div>
                  <div className="flex items-center gap-2 text-white font-medium">
                    Admin Only Testing
                    <ShieldAlert size={14} className="text-red-500" />
                  </div>
                  <div className="text-xs text-slate-400">
                    Only Admins use the active provider. Standard users default to Gemini.
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Model Configuration */}
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-300 mb-2">Model Versions</label>
            <div className="space-y-3">
              {AVAILABLE_PROVIDERS.map((provider) => (
                <div
                  key={provider.id}
                  className={`p-3 rounded-lg border transition-all ${config.active_provider === provider.id ? 'border-blue-500 bg-blue-500/5' : 'border-slate-800 bg-slate-950/50'}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`font-medium ${config.active_provider === provider.id ? 'text-blue-400' : 'text-slate-300'}`}
                    >
                      {provider.name}
                    </span>
                    {config.active_provider === provider.id && (
                      <span className="text-[10px] uppercase font-bold tracking-wider text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded">
                        Active
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={config.providers[provider.id]?.model || provider.defaultModel}
                    onChange={(e) => updateProviderModel(provider.id, e.target.value)}
                    placeholder={provider.defaultModel}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded p-2 outline-none focus:border-slate-500"
                  />
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-500 italic flex items-center gap-2 mt-4">
              <ShieldAlert size={14} />
              Remember to add API keys (OPENAI_API_KEY, MINIMAX_API_KEY, QWEN_API_KEY) to Supabase
              Edge Function Secrets.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
