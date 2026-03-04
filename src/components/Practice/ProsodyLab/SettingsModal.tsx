import React, { useState, useEffect } from 'react';
import { Settings2, X, Save, AlertTriangle, ExternalLink } from 'lucide-react';
import type { AppSettings, AIProvider } from './types';
import { AppButton } from '../../Common/AppButton';
import { AppModal } from '../../Common/AppModal';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: AppSettings) => void;
  currentSettings: AppSettings;
  isAdmin?: boolean;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentSettings,
  isAdmin = false,
}) => {
  const [provider, setProvider] = useState<AIProvider>(currentSettings.provider);
  const [geminiKey, setGeminiKey] = useState(currentSettings.geminiKey);
  const [groqKey, setGroqKey] = useState(currentSettings.groqKey);
  const [status, setStatus] = useState<'idle' | 'saving'>('idle');

  useEffect(() => {
    if (isOpen) {
      setProvider(currentSettings.provider);
      setGeminiKey(currentSettings.geminiKey);
      setGroqKey(currentSettings.groqKey);
    }
  }, [isOpen, currentSettings]);

  if (!isOpen) return null;

  const handleSave = () => {
    setStatus('saving');
    // Simple validation or mock check could go here
    onSave({ provider, geminiKey, groqKey });
    setTimeout(() => {
      setStatus('idle');
      onClose();
    }, 500);
  };

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      className="animate-in fade-in duration-200"
      backdropClassName="bg-slate-950/80 backdrop-blur-sm"
      contentClassName="max-w-md"
    >
      <div className="w-full bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-700 flex items-center justify-between bg-slate-800/50">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-emerald-500" />
            AI Settings
          </h2>
          <AppButton
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
            variant="unstyled"
          >
            <X className="w-5 h-5" />
          </AppButton>
        </div>

        <div className="p-6 space-y-6">
          {!isAdmin ? (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold mb-1">Managed Service</p>
                <p className="text-xs opacity-90">
                  You are connected to the official backend server. Configuration is managed
                  automatically.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Provider Selection */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-300">AI Provider</label>
                <div className="grid grid-cols-2 gap-3">
                  <AppButton
                    onClick={() => setProvider('Gemini')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                      provider === 'Gemini'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 ring-1 ring-emerald-500'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                    }`}
                    variant="unstyled"
                  >
                    <span className="font-bold">Google Gemini</span>
                    <span className="text-[10px] uppercase tracking-wider opacity-70">
                      Best Overall
                    </span>
                  </AppButton>

                  <AppButton
                    onClick={() => setProvider('Groq')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                      provider === 'Groq'
                        ? 'bg-orange-500/10 border-orange-500 text-orange-400 ring-1 ring-orange-500'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                    }`}
                    variant="unstyled"
                  >
                    <span className="font-bold">Groq</span>
                    <span className="text-[10px] uppercase tracking-wider opacity-70">
                      Super Fast
                    </span>
                  </AppButton>
                </div>
              </div>

              {/* API Keys */}
              <div className="space-y-4">
                {provider === 'Gemini' && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-left-4">
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                      Gemini API Key
                    </label>
                    <input
                      type="password"
                      value={geminiKey}
                      onChange={(e) => setGeminiKey(e.target.value)}
                      placeholder="AIzaSy..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 focus:border-emerald-500 transition-all placeholder:text-slate-600"
                      autoComplete="new-password"
                    />
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-emerald-500 hover:text-emerald-400 flex items-center gap-1 inline-flex"
                    >
                      Get Gemini Key <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {provider === 'Groq' && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-right-4">
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                      Groq API Key
                    </label>
                    <input
                      type="password"
                      value={groqKey}
                      onChange={(e) => setGroqKey(e.target.value)}
                      placeholder="gsk_..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 focus:border-orange-500 transition-all placeholder:text-slate-600"
                      autoComplete="new-password"
                    />
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <p className="text-[11px] text-yellow-200/80 leading-relaxed">
                        <strong>Note:</strong> Groq does not support TTS. The app will use your
                        browser's native voice, and the "Ghost Trace" reference waveform will be
                        disabled.
                      </p>
                    </div>
                    <a
                      href="https://console.groq.com/keys"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-orange-500 hover:text-orange-400 flex items-center gap-1 inline-flex mt-1"
                    >
                      Get Groq Key <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="p-6 border-t border-slate-700 bg-slate-800/30 flex justify-end gap-3">
          <AppButton
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            variant="unstyled"
          >
            Cancel
          </AppButton>
          <AppButton
            onClick={handleSave}
            className={`px-6 py-2 text-sm font-bold text-slate-950 rounded-lg transition-all flex items-center gap-2 ${
              provider === 'Gemini'
                ? 'bg-emerald-500 hover:bg-emerald-400'
                : 'bg-orange-500 hover:bg-orange-400'
            }`}
            variant="unstyled"
          >
            {status === 'saving' ? (
              'Saving...'
            ) : (
              <>
                <Save className="w-4 h-4" /> Save Settings
              </>
            )}
          </AppButton>
        </div>
      </div>
    </AppModal>
  );
};

export default SettingsModal;
