import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../lib/auth';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Github, Loader2, User, Eye, EyeOff } from 'lucide-react';
import { VocabGrabLogo } from '../Common/VocabGrabLogo';
import FloatingScripts from '../Common/FloatingScripts';

const AuthPage: React.FC = () => {
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const navigate = useNavigate();

    const validatePassword = (pwd: string) => {
        if (pwd.length < 8) return "Password must be at least 8 characters long";
        if (!/[A-Z]/.test(pwd)) return "Password must contain at least one uppercase letter";
        if (!/[a-z]/.test(pwd)) return "Password must contain at least one lowercase letter";
        if (!/[0-9]/.test(pwd)) return "Password must contain at least one number";
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) return "Password must contain at least one symbol (!@#$...)";
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setSuccessMessage(null);

        // Client-side Password Validation
        if (mode === 'signup') {
            const passwordError = validatePassword(password);
            if (passwordError) {
                setError(passwordError);
                setIsLoading(false);
                return;
            }
        }

        try {
            if (mode === 'signup') {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { name },
                        emailRedirectTo: `${window.location.origin}/auth/callback`
                    }
                });
                if (error) throw error;
                setSuccessMessage("Check your email! We've sent you a verification link to get started.");
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                navigate('/dashboard');
            }
        } catch (err: any) {
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGitHubSignIn = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'github',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`
            }
        });
        if (error) {
            setError(error.message);
        }
    };

    const toggleMode = () => {
        setMode(prev => prev === 'signin' ? 'signup' : 'signin');
        setError(null);
        setSuccessMessage(null);
    };

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-bg-base via-bg-surface to-bg-elevated relative overflow-hidden flex items-center justify-center p-4">
            {/* Floating Language Scripts Background */}
            <FloatingScripts density={50} />

            {/* Warm Ambient Gradient Orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-30%] left-[-20%] w-[700px] h-[700px] bg-gradient-to-br from-purple-600/20 to-pink-500/10 rounded-full blur-[150px] animate-pulse-slow"></div>
                <div className="absolute bottom-[-30%] right-[-20%] w-[600px] h-[600px] bg-gradient-to-tr from-amber-500/15 to-orange-400/10 rounded-full blur-[120px] animate-pulse-slow delay-1000"></div>
                <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] bg-blue-500/10 rounded-full blur-[80px]"></div>
            </div>

            {/* Main Card */}
            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="w-full max-w-md relative z-10"
            >
                {/* Brand Header */}
                <div className="text-center mb-8">
                    <motion.div
                        className="flex justify-center mb-6"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <div className="p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl">
                            <VocabGrabLogo className="h-10 text-primary" />
                        </div>
                    </motion.div>

                    <motion.h1
                        className="text-3xl font-serif text-white tracking-tight mb-2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        {mode === 'signin' ? 'Welcome Back' : 'Start Your Journey'}
                    </motion.h1>

                    <motion.p
                        className="text-gray-400 text-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        {mode === 'signin'
                            ? 'Continue your language learning adventure'
                            : 'Join thousands of learners exploring new languages'}
                    </motion.p>
                </div>

                {/* Glass Panel Form */}
                <motion.div
                    className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                >
                    {/* Top edge highlight */}
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

                    {successMessage ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-8"
                        >
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                <Mail className="w-8 h-8 text-emerald-400" />
                            </div>
                            <h3 className="text-xl font-medium text-white mb-2">Check Your Email</h3>
                            <p className="text-gray-400 text-sm mb-6">{successMessage}</p>
                            <button
                                onClick={() => setSuccessMessage(null)}
                                className="text-primary hover:text-primary-hover text-sm font-medium"
                            >
                                Back to sign in
                            </button>
                        </motion.div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <AnimatePresence initial={false} mode="popLayout">
                                {mode === 'signup' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="space-y-1.5 pb-4">
                                            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Your Name</label>
                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                    <User className="h-4 w-4 text-gray-500 group-focus-within:text-primary transition-colors" />
                                                </div>
                                                <input
                                                    type="text"
                                                    required
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-transparent transition-all"
                                                    placeholder="What should we call you?"
                                                />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Email</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Mail className="h-4 w-4 text-gray-500 group-focus-within:text-primary transition-colors" />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-transparent transition-all"
                                        placeholder="hello@example.com"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Password</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Lock className="h-4 w-4 text-gray-500 group-focus-within:text-primary transition-colors" />
                                    </div>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="block w-full pl-11 pr-12 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-transparent transition-all"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
                                >
                                    {error}
                                </motion.div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center py-4 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-purple-500 hover:from-primary-hover hover:to-purple-400 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/25 group"
                            >
                                <span className="flex items-center gap-2">
                                    {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                                    {mode === 'signin' ? 'Sign In' : 'Create Account'}
                                    {!isLoading && <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />}
                                </span>
                            </button>
                        </form>
                    )}

                    {!successMessage && (
                        <>
                            <div className="mt-8">
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-4 text-gray-500 text-xs">
                                        Or continue with
                                    </span>
                                </div>

                                <div className="mt-4">
                                    <button
                                        onClick={handleGitHubSignIn}
                                        className="w-full flex items-center justify-center px-4 py-3 border border-white/10 rounded-xl bg-white/5 text-sm font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-all gap-2"
                                    >
                                        <Github className="h-5 w-5" />
                                        GitHub
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </motion.div>

                {/* Toggle Mode */}
                <motion.div
                    className="mt-8 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    <p className="text-gray-400 text-sm">
                        {mode === 'signin' ? "New here?" : "Already have an account?"}
                        <button
                            onClick={toggleMode}
                            className="ml-2 font-semibold text-primary hover:text-primary-hover transition-colors"
                        >
                            {mode === 'signin' ? 'Create Account' : 'Sign In'}
                        </button>
                    </p>
                </motion.div>

                {/* Trust indicators */}
                <motion.div
                    className="mt-6 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    <p className="text-gray-600 text-xs">
                        🌍 Learn any language. Connect with the world.
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default AuthPage;
