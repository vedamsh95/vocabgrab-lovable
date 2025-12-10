import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Check, Sparkles, BookOpen, Zap, Mic, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSessionStore } from '../../store/useSessionStore';
import type { SessionPhase } from '../../types/schema';

// Phase Icons
const phaseConfig: Record<SessionPhase, { icon: React.ReactNode; label: string; color: string }> = {
    generation: { icon: <Sparkles size={18} />, label: 'Create', color: 'text-purple-400' },
    decoding: { icon: <BookOpen size={18} />, label: 'Read', color: 'text-blue-400' },
    scaffolding: { icon: <Zap size={18} />, label: 'Practice', color: 'text-yellow-400' },
    phonology: { icon: <Mic size={18} />, label: 'Speak', color: 'text-emerald-400' },
    transfer: { icon: <MessageCircle size={18} />, label: 'Roleplay', color: 'text-pink-400' },
    completed: { icon: <Check size={18} />, label: 'Done', color: 'text-green-400' }
};

interface SessionLayoutProps {
    children: React.ReactNode;
}

const SessionLayout: React.FC<SessionLayoutProps> = ({ children }) => {
    const navigate = useNavigate();
    const { currentSession } = useSessionStore();

    if (!currentSession) {
        return null; // Should redirect or show loader
    }

    const phases: SessionPhase[] = ['generation', 'decoding', 'scaffolding', 'phonology', 'transfer'];
    const currentPhaseIndex = phases.indexOf(currentSession.currentPhase);

    const handleExit = () => {
        if (window.confirm("Exit session? Progress will be saved.")) {
            navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white flex flex-col">
            {/* Header / Stepper */}
            <div className="h-16 border-b border-white/10 bg-black/20 backdrop-blur-md flex items-center justify-between px-4 sticky top-0 z-50">
                <button
                    onClick={handleExit}
                    className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors"
                >
                    <ChevronLeft size={24} />
                </button>

                {/* Progress Stepper */}
                <div className="flex items-center gap-2 md:gap-4">
                    {phases.map((phase, idx) => {
                        const isActive = phase === currentSession.currentPhase;
                        const isCompleted = currentSession.completedPhases.includes(phase);
                        const config = phaseConfig[phase];

                        return (
                            <div key={phase} className="flex items-center">
                                {/* Connector Line */}
                                {idx > 0 && (
                                    <div className={`w-4 h-0.5 mx-2 rounded-full ${idx <= currentPhaseIndex ? 'bg-emerald-500/50' : 'bg-white/10'
                                        }`} />
                                )}

                                {/* Step Bubble */}
                                <div className={`
                                    relative flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300
                                    ${isActive ? 'bg-white/10 ring-2 ring-emerald-500 scale-110' : ''}
                                    ${isCompleted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-500'}
                                `}>
                                    {isCompleted ? <Check size={14} /> : config.icon}

                                    {/* Label (Desktop only) */}
                                    {isActive && (
                                        <motion.span
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="absolute top-10 text-[10px] uppercase tracking-wider font-bold whitespace-nowrap text-emerald-400"
                                        >
                                            {config.label}
                                        </motion.span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Session Info */}
                <div className="hidden md:block text-right">
                    <h3 className="text-sm font-bold text-white">{currentSession.topic}</h3>
                    <p className="text-xs text-slate-400">{currentSession.level}</p>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 relative overflow-hidden">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSession.currentPhase}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="h-full"
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default SessionLayout;
