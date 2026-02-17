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
                    data: { name: data.name }
                }
            });

            if (authError) {
                setError(authError.message || "Failed to sign up");
            } else {
                updateData({ ...data });
                if (onNext) onNext();
            }
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGitHubSignIn = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'github',
            options: {
                redirectTo: `${window.location.origin}/onboarding`
            }
        });
        if (error) {
            setError(error.message);
        }
    };

    return (
        <div className="bg-bg-surface/80 backdrop-blur-xl border border-border-default p-8 rounded-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-serif text-text-primary mb-2">The System</h1>
            <p className="text-lg text-text-secondary mb-8">Secure your clearance.</p>

            <div className="space-y-4">
                {/* Email Input */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-text-muted uppercase tracking-wider">Email</label>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-bg-elevated border border-border-default rounded-xl py-3 pl-12 pr-4 text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all placeholder:text-text-muted/50"
                            placeholder="agent@quantico.com"
                        />
                    </div>
                </div>

                {/* Password Input */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-text-muted uppercase tracking-wider">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-bg-elevated border border-border-default rounded-xl py-3 pl-12 pr-4 text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all placeholder:text-text-muted/50"
                            placeholder="••••••••"
                        />
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="p-3 rounded-lg bg-error-muted border border-error-border text-error text-sm flex items-center gap-2">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}

                <button
                    onClick={handleSignUp}
                    disabled={isLoading || !email || !password}
                    className="w-full py-4 rounded-xl bg-primary text-white font-bold uppercase tracking-wide hover:brightness-110 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
                    {isLoading ? <Loader2 className="animate-spin" /> : 'Authenticate Credentials'}
                </button>

                <div className="relative flex py-4 items-center">
                    <div className="flex-grow border-t border-border-subtle"></div>
                    <span className="flex-shrink-0 mx-4 text-text-muted text-xs uppercase tracking-widest">Or Access Via</span>
                    <div className="flex-grow border-t border-border-subtle"></div>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={handleGitHubSignIn}
                        className="flex-1 py-3 rounded-xl bg-bg-elevated border border-border-default hover:bg-bg-elevated-hover transition-colors flex items-center justify-center gap-2 text-text-primary"
                    >
                        <Github size={20} />
                        <span className="text-sm font-bold">GitHub</span>
                    </button>
                </div>

            </div>
        </div>
    );
};

export default StepAuth;
