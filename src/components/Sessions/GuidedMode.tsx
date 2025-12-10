import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Dumbbell, MessageSquare, Mic, CheckCircle } from 'lucide-react';
import { getActiveSet } from '../../lib/storage';
import ReadingLounge from '../Reading/ReadingLounge';
import PracticeArena from '../Practice/PracticeArena';
import ProsodyLab from '../Practice/ProsodyLab';
import RoleplayArena from '../Practice/RoleplayArena';
import type { SessionPhase } from '../../types/schema';
import Logo from '../Common/Logo';

const GuidedMode: React.FC = () => {
    const navigate = useNavigate();
    const [currentPhase, setCurrentPhase] = useState<SessionPhase>('decoding');
    const activeSet = getActiveSet();

    // Redirect if no active set
    useEffect(() => {
        if (!activeSet) {
            navigate('/library');
        }
    }, [activeSet, navigate]);

    if (!activeSet) return null;

    const handlePhaseComplete = () => {
        const phases: SessionPhase[] = ['decoding', 'scaffolding', 'phonology', 'transfer', 'completed'];
        const currentIndex = phases.indexOf(currentPhase);

        if (currentIndex < phases.length - 1) {
            setCurrentPhase(phases[currentIndex + 1]);
        } else {
            // Completed
            setCurrentPhase('completed');
        }
    };

    const renderContent = () => {
        switch (currentPhase) {
            case 'decoding':
                return (
                    <ReadingLounge
                        sessionMode={true}
                        sessionData={activeSet}
                        onComplete={handlePhaseComplete}
                    />
                );
            case 'scaffolding':
                return (
                    <PracticeArena
                        sessionMode={true}
                        sessionData={activeSet}
                        onComplete={handlePhaseComplete}
                    />
                );
            case 'phonology':
                return (
                    <ProsodyLab
                        sessionMode={true}
                        sessionData={activeSet}
                        onComplete={handlePhaseComplete}
                    />
                );
            case 'transfer':
                return (
                    <RoleplayArena
                        sessionMode={true}
                        sessionData={activeSet}
                    />
                );
            case 'completed':
                return (
                    <div className="flex flex-col items-center justify-center h-full space-y-8 animate-in fade-in duration-500">
                        <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center">
                            <CheckCircle size={48} className="text-green-500" />
                        </div>
                        <h1 className="text-4xl font-black text-white">Session Complete!</h1>
                        <p className="text-xl text-slate-400 max-w-md text-center">
                            You've mastered the content for "{activeSet.title}". Great work!
                        </p>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-8 py-4 bg-white text-black rounded-xl font-bold hover:scale-105 transition-transform"
                        >
                            Return to Dashboard
                        </button>
                    </div>
                );
            default:
                return null;
        }
    };

    // Helper to get progress percentage
    const getProgress = () => {
        const phases: SessionPhase[] = ['decoding', 'scaffolding', 'phonology', 'transfer', 'completed'];
        const idx = phases.indexOf(currentPhase);
        return ((idx) / (phases.length - 1)) * 100;
    };

    return (
        <div className="h-screen bg-black text-white flex flex-col overflow-hidden">
            {/* Header */}
            <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-white/5 backdrop-blur-md z-10">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <ArrowLeft size={20} className="text-slate-400" />
                    </button>
                    <div>
                        <h2 className="font-bold text-sm text-slate-400 uppercase tracking-wider">Guided Session</h2>
                        <h1 className="font-black text-lg">{activeSet.title}</h1>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    {/* Progress Bar */}
                    <div className="w-48 h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${getProgress()}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                    <Logo size="sm" />
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 overflow-hidden relative">
                {renderContent()}
            </main>
        </div>
    );
};

export default GuidedMode;
