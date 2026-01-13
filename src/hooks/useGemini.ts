
import { useMemo } from 'react';
import { GeminiService } from '../services/geminiService';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''; // Ensure this env var exists

export const useGemini = () => {
    const service = useMemo(() => new GeminiService(API_KEY), []);

    return {
        generateInfographicContent: service.generateInfographicContent.bind(service)
    };
};
