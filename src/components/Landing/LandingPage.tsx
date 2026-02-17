import React from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionTemplate } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Sparkles, BookOpen, Layers, MessagesSquare,
    Activity, Infinity as InfinityIcon, ArrowRight,
    Brain
} from 'lucide-react';
import { VocabGrabLogo } from '../Common/VocabGrabLogo';
import FloatingScripts from '../Common/FloatingScripts';
import { clsx } from 'clsx';

// --- Components ---

const HeroSection = () => {
    const navigate = useNavigate();
    const { scrollY } = useScroll();
    const y1 = useTransform(scrollY, [0, 500], [0, 200]);
    const y2 = useTransform(scrollY, [0, 500], [0, -150]);
    const opacity = useTransform(scrollY, [0, 300], [1, 0]);

    return (
        <div className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden px-6 pt-[calc(80px+env(safe-area-inset-top))]">
            {/* Kinetic Typography Layer */}
            <motion.div style={{ y: y1, opacity }} className="relative z-10 text-center max-w-5xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md"
                >
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase">The Future of Fluency</span>
                </motion.div>

                <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white/90 to-white/50 mb-8 leading-[0.9]">
                    LEARN ON <br />
                    <span className="bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-transparent">YOUR TERMS</span>
                </h1>

                <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed mb-10 font-light">
                    Unlike presets, your <span className="text-white font-medium">imagination</span> is the syllabus.
                    Master any language by immersing yourself in what you actually love.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="group relative px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform duration-300 overflow-hidden"
                    >
                        <span className="relative z-10 flex items-center gap-2">
                            Start Your Journey <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-300 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </button>
                    <button
                        onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                        className="px-8 py-4 rounded-full border border-white/10 text-white font-medium hover:bg-white/5 transition-colors backdrop-blur-sm"
                    >
                        Explore Features
                    </button>
                </div>
            </motion.div>

            {/* Background Atmosphere */}
            <motion.div style={{ y: y2 }} className="absolute inset-x-0 bottom-0 h-[500px] bg-gradient-to-t from-bg-base to-transparent pointer-events-none z-0" />
        </div>
    );
};

// Bento Grid Card Component
const BentoCard = ({
    title, subtitle, icon: Icon, color, className, delay = 0, size = "standard", children
}: {
    title: string; subtitle: string; icon: any; color: string; className?: string; delay?: number; size?: "standard" | "wide" | "tall" | "large"; children?: React.ReactNode
}) => {
    // Mouse Tilt Effect
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseX = useSpring(x, { stiffness: 500, damping: 100 });
    const mouseY = useSpring(y, { stiffness: 500, damping: 100 });

    const widthClass = {
        standard: "col-span-1 row-span-1",
        wide: "col-span-1 md:col-span-2 row-span-1",
        tall: "col-span-1 row-span-2",
        large: "col-span-1 md:col-span-2 row-span-2",
    }[size];

    function onMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
        const { left, top } = currentTarget.getBoundingClientRect();
        mouseX.set(clientX - left);
        mouseY.set(clientY - top);
    }

    const maskImage = useMotionTemplate`radial-gradient(240px at ${mouseX}px ${mouseY}px, white, transparent)`;
    const style = { maskImage, WebkitMaskImage: maskImage };

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay }}
            onMouseMove={onMouseMove}
            className={clsx(
                "group relative bg-bg-surface/50 border border-white/5 text-left rounded-[32px] overflow-hidden hover:border-white/10 transition-colors",
                widthClass,
                className
            )}
        >
            {/* Grid Pattern Background */}
            <div className="absolute inset-0 z-0 opacity-[0.03]"
                style={{ backgroundImage: `radial-gradient(circle, ${color} 1px, transparent 1px)`, backgroundSize: '24px 24px' }}
            />

            {/* Hover Spotlight */}
            <motion.div className="pointer-events-none absolute -inset-px rounded-[32px] opacity-0 transition duration-300 group-hover:opacity-100 z-10" style={style}>
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
            </motion.div>

            {/* Content */}
            <div className="relative z-20 h-full flex flex-col p-8">
                <div className={clsx("w-12 h-12 rounded-2xl flex items-center justify-center mb-6", `bg-${color}/10 text-${color}`)}>
                    <Icon size={24} style={{ color }} />
                </div>

                <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed mb-6 max-w-[90%]">{subtitle}</p>

                <div className="mt-auto flex-1">
                    {children}
                </div>
            </div>
        </motion.div>
    );
};

const FeatureShowcase = () => {
    return (
        <div id="features" className="max-w-7xl mx-auto px-6 py-24">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-[minmax(300px,auto)]">

                {/* 1. The Spark (Topic Gen) - Tall Card */}
                <BentoCard
                    title="The Spark"
                    subtitle="Your imagination is the syllabus. Generate study materials from any topic you love instantly."
                    icon={Sparkles}
                    color="#fbbf24" // Amber
                    size="tall"
                    delay={0.1}
                    className="bg-gradient-to-b from-amber-950/20 to-bg-surface/50"
                >
                    <div className="absolute bottom-0 right-0 w-full h-[60%] overflow-hidden rounded-tl-[32px] border-t border-l border-white/10 bg-bg-base/80 p-4 shadow-2xl skew-y-6 translate-y-8 translate-x-8 group-hover:translate-x-4 group-hover:translate-y-4 transition-transform duration-500">
                        <div className="space-y-3 opacity-60">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-2 bg-white/10 rounded-full w-full" />
                            ))}
                            <div className="h-8 w-24 bg-amber-500 rounded-lg animate-pulse" />
                        </div>
                    </div>
                </BentoCard>

                {/* 2. Vocabulary - Standard */}
                <BentoCard
                    title="Vocabulary Studio"
                    subtitle="Mine words directly from context. Build a living lexicon that grows with you."
                    icon={Layers}
                    color="#10b981" // Emerald
                    delay={0.2}
                >
                    <div className="mt-4 flex gap-2">
                        <div className="px-3 py-1 rounded-md bg-emerald-500/20 text-emerald-400 text-xs font-mono border border-emerald-500/30">Lexicon</div>
                        <div className="px-3 py-1 rounded-md bg-white/5 text-white/40 text-xs font-mono border border-white/10">Sets</div>
                    </div>
                </BentoCard>

                {/* 3. Reading - Standard */}
                <BentoCard
                    title="Reading Lounge"
                    subtitle="Read actual content, not textbooks. Interactive reader with instant translations."
                    icon={BookOpen}
                    color="#3b82f6" // Blue
                    delay={0.3}
                >
                    <div className="mt-4 h-12 w-full bg-blue-500/10 rounded-lg border border-blue-500/20 p-2 flex items-center gap-2">
                        <div className="w-8 h-8 rounded bg-blue-500/20 flex items-center justify-center"><BookOpen size={14} className="text-blue-400" /></div>
                        <div className="h-2 w-16 bg-blue-500/20 rounded-full" />
                    </div>
                </BentoCard>

                {/* 4. The Arena (Roleplay) - Large Wide */}
                <BentoCard
                    title="The Arena"
                    subtitle="Put knowledge into action. Practice speaking with AI personas in infinite scenarios, from ordering coffee to negotiating peace treaties."
                    icon={MessagesSquare}
                    color="#f43f5e" // Rose
                    size="wide"
                    delay={0.4}
                    className="lg:col-span-2 overflow-hidden"
                >
                    <div className="absolute right-[-20%] bottom-[-20%] w-[70%] h-[80%] bg-gradient-to-br from-rose-500/20 to-transparent rounded-full blur-3xl group-hover:blur-2xl transition-all duration-700" />
                    <div className="relative mt-8 p-4 bg-bg-base/50 rounded-xl border border-white/5 backdrop-blur-sm max-w-sm ml-auto mr-4 mb-4 transform group-hover:-translate-y-2 transition-transform">
                        <div className="flex gap-3 mb-3">
                            <div className="w-8 h-8 rounded-full bg-rose-500 flex-shrink-0" />
                            <div className="space-y-2 w-full">
                                <div className="h-2 bg-white/20 rounded-full w-3/4" />
                                <div className="h-2 bg-white/10 rounded-full w-1/2" />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <div className="px-2 py-1 bg-rose-500/20 text-rose-300 text-[10px] rounded">Stress Test</div>
                        </div>
                    </div>
                </BentoCard>

                {/* 5. Blueprints - Standard */}
                <BentoCard
                    title="Blueprints"
                    subtitle="Deconstruct grammar visually. See the matrix behind every sentence."
                    icon={Brain}
                    color="#8b5cf6" // Violet
                    delay={0.5}
                />

                {/* 6. Prosody - Standard */}
                <BentoCard
                    title="Prosody Lab"
                    subtitle="Perfect your tone. AI-driven pronunciation coaching to sound native."
                    icon={Activity}
                    color="#06b6d4" // Cyan
                    delay={0.6}
                />

                {/* 7. BloomScroll - Large Wide (Full Width Bottom) */}
                <BentoCard
                    title="BloomScroll"
                    subtitle="Infinite Immersion. Doomscrolling reimagined for learning—swipe through bite-sized native content that adapts to your level."
                    icon={InfinityIcon}
                    color="#d946ef" // Fuchsia
                    size="large" // Actually make this span 2x2 or wide
                    className="md:col-span-2 lg:col-span-2"
                    delay={0.7}
                >
                    <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20 pointer-events-none">
                        <div className="w-64 h-96 border border-white/10 rounded-3xl rotate-12 bg-bg-base transform group-hover:rotate-6 transition-transform duration-700" />
                        <div className="absolute w-64 h-96 border border-white/10 rounded-3xl -rotate-6 bg-bg-base/50 backdrop-blur-sm transform group-hover:rotate-0 transition-transform duration-700 delay-100" />
                    </div>
                </BentoCard>

            </div>
        </div>
    );
};

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-bg-base text-text-primary overflow-x-hidden selection:bg-emerald-500/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <FloatingScripts density={40} className="opacity-40" />
                <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-emerald-500/10 rounded-full blur-[120px] mix-blend-screen animate-pulse-slow" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[100px] mix-blend-screen animate-pulse-slow delay-1000" />
            </div>

            {/* Navbar */}
            <nav className="fixed top-0 left-0 right-0 z-50 px-6 pb-6 pt-[calc(24px+env(safe-area-inset-top))] transition-all duration-300 bg-gradient-to-b from-bg-base/80 to-transparent backdrop-blur-[2px]">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <VocabGrabLogo className="h-8 text-white" />
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/login')}
                            className="text-sm font-medium text-text-muted hover:text-white transition-colors"
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => navigate('/login')}
                            className="px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white text-sm font-bold transition-all backdrop-blur-md"
                        >
                            Get Started
                        </button>
                    </div>
                </div>
            </nav>

            {/* Content */}
            <div className="relative z-10">
                <HeroSection />
                <FeatureShowcase />

                {/* Final CTA */}
                <div className="py-32 px-6 text-center relative overflow-hidden">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-3xl mx-auto relative z-10"
                    >
                        <h2 className="text-4xl md:text-6xl font-black mb-8">Ready to learn <span className="text-emerald-400">differently?</span></h2>
                        <button
                            onClick={() => navigate('/login')}
                            className="px-10 py-5 bg-emerald-500 text-white rounded-full font-bold text-xl shadow-xl shadow-emerald-500/20 hover:bg-emerald-400 hover:scale-105 transition-all"
                        >
                            Start Now - It's Free
                        </button>
                    </motion.div>
                </div>

                {/* Footer */}
                <footer className="border-t border-white/5 py-12 bg-bg-base/50 backdrop-blur-lg">
                    <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-2 opacity-50">
                            <VocabGrabLogo className="h-6" />
                            <span className="text-sm">© 2026 VocabGrab</span>
                        </div>
                        <div className="flex gap-8 text-sm text-text-muted">
                            <a href="#" className="hover:text-white transition-colors">Privacy</a>
                            <a href="#" className="hover:text-white transition-colors">Terms</a>
                            <a href="#" className="hover:text-white transition-colors">Twitter</a>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default LandingPage;
