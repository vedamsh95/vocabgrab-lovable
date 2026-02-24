import React, { useState } from 'react';
import type { StepProps } from '../types';
import { supabase } from '../../../lib/auth';
import { Lock, Mail, Loader2, Github, AlertCircle } from 'lucide-react';

const StepAuth: React.FC<StepProps> = ({ data, updateData, onNext }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignUp = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name: data.name },
        },
      });

      if (authError) {
        setError(authError.message || 'Failed to sign up');
      } else {
        updateData({ ...data });
        if (onNext) onNext();
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGitHubSignIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/onboarding`,
      },
    });
    if (error) {
      setError(error.message);
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <h1 className="text-2xl font-semibold text-white tracking-tight mb-1">Secure Access</h1>
      <p className="text-sm text-gray-500 mb-6">Create your account to save your progress.</p>

      <div className="space-y-5">
        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-[0.08em]">
            Email
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="h-4 w-4 text-gray-500 group-focus-within:text-primary transition-colors" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-primary/50 focus:bg-white/[0.08] transition-all"
              placeholder="hello@example.com"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-[0.08em]">
            Password
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-4 w-4 text-gray-500 group-focus-within:text-primary transition-colors" />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-primary/50 focus:bg-white/[0.08] transition-all"
              placeholder="••••••••"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSignUp}
          disabled={isLoading || !email || !password}
          className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-purple-500 hover:from-primary-hover hover:to-purple-400 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20 group mt-1"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Account'}
        </button>

        {/* Divider */}
        <div className="relative flex items-center gap-3">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-gray-500 text-xs shrink-0">Or continue with</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* GitHub */}
        <button
          onClick={handleGitHubSignIn}
          className="w-full flex items-center justify-center px-4 py-3 border border-white/10 rounded-xl bg-white/5 text-sm font-medium text-gray-300 hover:bg-white/10 hover:text-white hover:border-white/20 transition-all gap-2.5"
        >
          <Github className="h-4 w-4" />
          Continue with GitHub
        </button>
      </div>
    </div>
  );
};

export default StepAuth;
