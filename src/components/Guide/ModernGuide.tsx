import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, Layers, Zap, Bell } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const slides = [
    {
        title: "Your Command Center",
        description: "The Dashboard is your home base. It tracks your progress, suggests your next focus area, and gives you quick access to all tools.",
        icon: <Bell className="w-16 h-16 text-primary" />,
        color: "bg-primary/20",
        image: null // Could add screenshots here later
    },
    {
        title: "Generate Content",
        description: "Use the AI Generator to create custom lesson packs instantly. Just type a topic like 'Ordering Coffee in Tokyo' and watch the magic happen.",
        icon: <BookOpen className="w-16 h-16 text-accent" />,
        color: "bg-accent/20"
    },
    {
        title: "Library Archive",
        description: "All your generated content lives in the Library. Use Smart Sort to organize by language or difficulty.",
        icon: <Layers className="w-16 h-16 text-info" />,
        color: "bg-info/20"
    },
    {
        title: "Practice Arena",
        description: "Master your vocabulary with interactive exercises. The Practice Arena adapts to your skill level.",
        icon: <Zap className="w-16 h-16 text-warning" />,
        color: "bg-warning/20"
    }
];

const ModernGuide: React.FC = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const isOnboarding = searchParams.get('onboarding') === 'true';

    const nextSlide = () => {
        if (currentSlide < slides.length - 1) {
            setCurrentSlide(prev => prev + 1);
        } else {
            navigate('/dashboard');
        }
    };

    const prevSlide = () => {
        if (currentSlide > 0) {
            setCurrentSlide(prev => prev - 1);
        }
    };

    return (
        <div className="fixed inset-0 bg-bg-base overflow-hidden flex flex-col items-center justify-center p-4">
            {/* Background Effects */}
            <div className="absolute inset-0 z-0 opacity-30">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px]" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[100px]" />
            </div>

            {/* Header */}
            <div className="absolute top-6 left-6 z-20">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="p-2 rounded-full hover:bg-white/5 transition-colors text-text-muted hover:text-text-primary"
                >
                    <ArrowLeft size={24} />
                </button>
            </div>

            {/* Main Content Card */}
            <motion.div
                className="relative z-10 w-full max-w-4xl aspect-[16/9] bg-bg-surface/50 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                {/* Left Side: Visuals */}
                <div className="flex-1 bg-black/20 relative flex items-center justify-center p-12">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlide}
                            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            exit={{ opacity: 0, scale: 1.1, rotate: 5 }}
                            transition={{ duration: 0.4 }}
                            className={`w-48 h-48 rounded-3xl ${slides[currentSlide].color} flex items-center justify-center shadow-lg transform rotate-3`}
                        >
                            {slides[currentSlide].icon}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Right Side: Content */}
                <div className="flex-1 flex flex-col justify-center p-12 relative">
                    <div className="mb-4 text-xs font-mono uppercase tracking-widest text-text-muted">
                        Lesson {currentSlide + 1} / {slides.length}
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlide}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            <h2 className="text-4xl font-black text-text-primary mb-6 leading-tight">
                                {slides[currentSlide].title}
                            </h2>
                            <p className="text-lg text-text-secondary leading-relaxed mb-8">
                                {slides[currentSlide].description}
                            </p>
                        </motion.div>
                    </AnimatePresence>

                    {/* Controls */}
                    <div className="flex items-center gap-4 mt-auto">
                        <div className="flex gap-2 flex-1">
                            {slides.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-primary' : 'w-2 bg-white/10'
                                        }`}
                                />
                            ))}
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={prevSlide}
                                disabled={currentSlide === 0}
                                className="p-3 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <ArrowLeft size={20} />
                            </button>
                            <button
                                onClick={nextSlide}
                                className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold flex items-center gap-2 transition-all shadow-lg shadow-primary/20"
                            >
                                {currentSlide === slides.length - 1 ? (isOnboarding ? 'Start Learning' : 'Finish') : 'Next'}
                                <ArrowRight size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default ModernGuide;
