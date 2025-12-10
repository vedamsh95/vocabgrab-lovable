import React from 'react';
import { useSessionStore } from '../../store/useSessionStore';
import SessionGenerator from './SessionGenerator';
import SessionLayout from './SessionLayout';
import ReadingLounge from '../Reading/ReadingLounge';
import PracticeArena from '../Practice/PracticeArena';
import ProsodyLab from '../Practice/ProsodyLab';
import RoleplayArena from '../Practice/RoleplayArena';

const SessionManager: React.FC = () => {
    const { currentSession } = useSessionStore();

    if (!currentSession) {
        return <SessionGenerator />;
    }

    // Render the appropriate component based on the current phase
    const renderPhase = () => {
        switch (currentSession.currentPhase) {
            case 'generation':
                // Should technically not happen if session exists, but can show loader
                return <div className="p-10 text-center text-white">Initializing Session...</div>;

            case 'decoding':
                // Phase 2: Reading
                return <ReadingLounge sessionMode={true} sessionData={currentSession} />;

            case 'scaffolding':
                // Phase 3: Practice
                return <PracticeArena sessionMode={true} sessionData={currentSession} />;

            case 'phonology':
                // Phase 4: Prosody
                return <ProsodyLab sessionMode={true} sessionData={currentSession} />;

            case 'transfer':
                // Phase 5: Roleplay
                return <RoleplayArena sessionMode={true} sessionData={currentSession} />;

            case 'completed':
                return (
                    <div className="flex flex-col items-center justify-center h-full text-white">
                        <h1 className="text-4xl font-bold mb-4">Session Complete!</h1>
                        <p>Great job! You've mastered this topic.</p>
                        {/* Add stats summary here */}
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
