import { create } from 'zustand';
import { supersetOrchestrator } from '../lib/supersetOrchestrator';
import type {
  SupersetBaseParams,
  SupersetBuildResult,
  SupersetPipelineStep,
  SupersetProgressEvent,
} from '../types/superset';

interface SupersetStore {
  isRunning: boolean;
  error: string | null;
  currentStep: SupersetPipelineStep | null;
  progressPercent: number;
  events: SupersetProgressEvent[];
  lastResult: SupersetBuildResult | null;

  runGeneration: (params: SupersetBaseParams, userId: string) => Promise<SupersetBuildResult>;
  reset: () => void;
  clearError: () => void;
}

const initialState = {
  isRunning: false,
  error: null as string | null,
  currentStep: null as SupersetPipelineStep | null,
  progressPercent: 0,
  events: [] as SupersetProgressEvent[],
  lastResult: null as SupersetBuildResult | null,
};

export const useSupersetStore = create<SupersetStore>((set) => ({
  ...initialState,

  runGeneration: async (params, userId) => {
    set({
      isRunning: true,
      error: null,
      currentStep: 'vocab',
      progressPercent: 0,
      events: [],
      lastResult: null,
    });

    try {
      const result = await supersetOrchestrator.run(params, {
        userId,
        onProgress: (event) => {
          set((state) => ({
            currentStep: event.step,
            progressPercent: event.progressPercent ?? state.progressPercent,
            events: [...state.events, event],
          }));
        },
      });

      set({
        isRunning: false,
        error: null,
        currentStep: 'save',
        progressPercent: 100,
        lastResult: result,
      });

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Superset generation failed';

      set((state) => ({
        isRunning: false,
        error: message,
        events: [
          ...state.events,
          {
            step: state.currentStep || 'vocab',
            status: 'failed',
            error: message,
            message,
            progressPercent: state.progressPercent,
          },
        ],
      }));

      throw error;
    }
  },

  reset: () => {
    set({ ...initialState });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useSupersetStore;
