import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../lib/auth';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Github, Loader2, Key, ShieldCheck } from 'lucide-react';
import { VocabGrabLogo } from '../Common/VocabGrabLogo';

const AuthPage: React.FC = () => {
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            if (mode === 'signup') {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { name }
                    }
                });
                if (error) throw error;
                navigate('/onboarding');
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                navigate('/dashboard');
            }
        } catch (err: any) {
            setError(err.message || "Authentication failed");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGitHubSignIn = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'github',
            options: {
                redirectTo: `${window.location.origin}/dashboard`
            }
        });
        if (error) {
            setError(error.message);
        }
    };

    const toggleMode = () => {
        setMode(prev => prev === 'signin' ? 'signup' : 'signin');
        setError(null);
    };

    return (
        <div className="min-h-screen w-full bg-[#0a0a0a] relative overflow-hidden flex items-center justify-center p-4">
            {/* Ambient Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] animate-pulse-slow"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px] animate-pulse-slow delay-1000"></div>
                {/* Noise overlay using Data URI to avoid external dependencies */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22 opacity=%221%22/%3E%3C/svg%3E')] opacity-20 brightness-100 contrast-150"></div>
            </div>

            {/* Main Card */}
            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="w-full max-w-md relative z-10"
            >
                {/* Brand Header */}
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="p-4 rounded-2xl bg-bg-elevated/50 backdrop-blur-md border border-white/5 shadow-2xl ring-1 ring-white/10">
                            <VocabGrabLogo className="h-10 text-primary" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-serif text-white tracking-tight mb-2">
                        {mode === 'signin' ? 'Welcome Back' : 'Join the Agency'}
                    </h1>
                    <p className="text-text-muted text-sm">
                        {mode === 'signin'
                            ? 'Enter your credentials to access the terminal.'
                            : 'Initialize your operative profile.'}
                    </p>
                </div>

                {/* Glass Panel */}
                <div className="bg-bg-elevated/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl ring-1 ring-white/5 relative overflow-hidden group">
                    {/* Subtle Edge Glow */}
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50"></div>
                    <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-black/40 to-transparent opacity-50"></div>

                    <form onSubmit={handleSubmit} className="space-y-5 relative z-10">

                        <AnimatePresence initial={false} mode="popLayout">
                            {mode === 'signup' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
                                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-text-muted uppercase tracking-wider ml-1">Codename</label>
                                        <div className="relative group/input">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <ShieldCheck className="h-4 w-4 text-text-muted group-focus-within/input:text-primary transition-colors" />
                                            </div>
                                            <input
                                                type="text"
                                                required
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                className="block w-full pl-11 pr-4 py-3.5 bg-black/20 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                                                placeholder="Agent Name"
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-text-muted uppercase tracking-wider ml-1">Identity</label>
                            <div className="relative group/input">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="h-4 w-4 text-text-muted group-focus-within/input:text-primary transition-colors" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full pl-11 pr-4 py-3.5 bg-black/20 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                                    placeholder="agent@quantico.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-text-muted uppercase tracking-wider ml-1">Clearance</label>
                            <div className="relative group/input">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Key className="h-4 w-4 text-text-muted group-focus-within/input:text-primary transition-colors" />
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-11 pr-4 py-3.5 bg-black/20 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2"
                            >
                                <Lock className="h-3 w-3" />
                                {error}
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center py-4 px-4 border border-transparent rounded-xl shadow-lg shadow-primary/20 text-sm font-bold text-white bg-primary hover:bg-primary-hover hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed group/btn relative overflow-hidden"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                                {mode === 'signin' ? 'Access System' : 'Initialize Profile'}
                                {!isLoading && <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />}
                            </span>
                            {/* Glossy sheen */}
                            <div className="absolute inset-0 -translate-x-full group-hover/btn:animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent z-0"></div>
                        </button>
                    </form>

                    <div className="mt-8">
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-transparent text-text-muted/60 text-xs uppercase tracking-widest">
                                Or Authenticate With
                            </span>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3">
                            <button
                                onClick={handleGitHubSignIn}
                                className="flex items-center justify-center w-full px-4 py-3 border border-white/10 rounded-xl shadow-sm bg-white/5 text-sm font-medium text-text-secondary hover:bg-white/10 transition-colors gap-2"
                            >
                                <Github className="h-4 w-4" />
                                GitHub
                            </button>
                            {/* Placeholder for Google */}
                            <button
                                disabled
                                className="flex items-center justify-center w-full px-4 py-3 border border-white/10 rounded-xl shadow-sm bg-white/5 text-sm font-medium text-text-muted cursor-not-allowed gap-2 opacity-50"
                            >
                                <span className="font-bold">G</span>
                                Google
                            </button>
                        </div>
                    </div>
                </div>

                {/* Toggle Mode */}
                <div className="mt-8 text-center">
                    <p className="text-text-muted text-sm">
                        {mode === 'signin' ? "Don't have clearance yet?" : "Already have an operative ID?"}
                        <button
                            onClick={toggleMode}
                            className="ml-2 font-bold text-primary hover:text-primary-hover transition-colors focus:outline-none focus:underline"
                        >
                            {mode === 'signin' ? 'Enlist Now' : 'Sign In'}
                        </button>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default AuthPage;
