import React from 'react';
import { useSessionStore } from '../../store/useSessionStore';
import type { SessionPhase } from '../../types/schema';
import SessionGenerator from './SessionGenerator';
import SessionLayout from './SessionLayout';
import ReadingLounge from '../Reading/ReadingLounge';
import PracticeArena from '../Practice/PracticeArena';
import ProsodyLab from '../Practice/ProsodyLab';
import RoleplayArena from '../Practice/RoleplayArena';

const SessionManager: React.FC = () => {
    const { currentSession, completePhase, setPhase, resetSession } = useSessionStore();

    if (!currentSession) {
        return <SessionGenerator />;
    }

    const handlePhaseComplete = () => {
        if (!currentSession) return;

        const phases: SessionPhase[] = ['generation', 'decoding', 'scaffolding', 'phonology', 'transfer'];
        const currentIndex = phases.indexOf(currentSession.currentPhase);

        // Mark current phase as complete
        completePhase(currentSession.currentPhase);

        // Move to next phase if available
        if (currentIndex < phases.length - 1) {
            setPhase(phases[currentIndex + 1]);
        } else {
            setPhase('completed');
        }
    };

    // Render the appropriate component based on the current phase
    const renderPhase = () => {
        switch (currentSession.currentPhase) {
            case 'generation':
                // Should technically not happen if session exists, but can show loader
                return <div className="p-10 text-center text-white">Initializing Session...</div>;

            case 'decoding':
                // Phase 2: Reading
                return <ReadingLounge sessionMode={true} sessionData={currentSession} onComplete={handlePhaseComplete} />;

            case 'scaffolding':
                // Phase 3: Practice
                return <PracticeArena sessionMode={true} sessionData={currentSession} onComplete={handlePhaseComplete} />;

            case 'phonology':
                // Phase 4: Prosody
                return <ProsodyLab sessionMode={true} sessionData={currentSession} onComplete={handlePhaseComplete} />;

            case 'transfer':
                // Phase 5: Roleplay
                return <RoleplayArena sessionMode={true} sessionData={currentSession} onComplete={handlePhaseComplete} />;

            case 'completed':
                return (
                    <div className="flex flex-col items-center justify-center h-full text-white">
                        <h1 className="text-4xl font-bold mb-4">Session Complete!</h1>
                        <p className="text-xl text-slate-300 mb-8">Great job! You've mastered this topic.</p>
                        <button
                            onClick={resetSession}
                            className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-bold transition-colors"
                        >
                            Return to Dashboard
                        </button>
                    </div>
                );

            default:
                return <div>Unknown Phase</div>;
        }
    };

    return (
        <SessionLayout>
            {renderPhase()}
        </SessionLayout>
    );
};

export default SessionManager;
