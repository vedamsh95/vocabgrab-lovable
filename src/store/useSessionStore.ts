import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Session, SessionPhase } from '../types/schema';

interface SessionState {
    currentSession: Session | null;
    isGenerating: boolean;
    error: string | null;

    // Actions
    startSession: (session: Session) => void;
    setPhase: (phase: SessionPhase) => void;
    completePhase: (phase: SessionPhase) => void;
    updateProgress: (progress: number) => void;
    resetSession: () => void;
    setGenerating: (isGenerating: boolean) => void;
    setError: (error: string | null) => void;
}

export const useSessionStore = create<SessionState>()(
    persist(
        (set) => ({
            currentSession: null,
            isGenerating: false,
            error: null,

            startSession: (session) => set({
                currentSession: session,
                error: null,
                isGenerating: false
            }),

            setPhase: (phase) => set((state) => {
                if (!state.currentSession) return {};
                return {
                    currentSession: {
                        ...state.currentSession,
                        currentPhase: phase
                    }
                };
            }),

            completePhase: (phase) => set((state) => {
                if (!state.currentSession) return {};
                const completed = new Set(state.currentSession.completedPhases);
                completed.add(phase);

                // Calculate progress based on phases (5 phases = 20% each)
                // generation -> decoding -> scaffolding -> phonology -> transfer
                const phases: SessionPhase[] = ['generation', 'decoding', 'scaffolding', 'phonology', 'transfer'];
                const progress = (completed.size / phases.length) * 100;

                return {
                    currentSession: {
                        ...state.currentSession,
                        completedPhases: Array.from(completed) as SessionPhase[],
                        progress
                    }
                };
            }),

            updateProgress: (progress) => set((state) => {
                if (!state.currentSession) return {};
                return {
                    currentSession: {
                        ...state.currentSession,
                        progress
                    }
                };
            }),

            resetSession: () => set({ currentSession: null, error: null, isGenerating: false }),

            setGenerating: (isGenerating) => set({ isGenerating }),

            setError: (error) => set({ error })
        }),
        {
            name: 'session-storage',
        }
    )
);
