
import { useMemo } from 'react';
import { GeminiService } from '../services/geminiService';



export const useGemini = () => {
    // Re-read on every hook call to catch updates if user just saved it
    const apiKey = useMemo(() => import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('gemini_api_key') || '', []);
    const service = useMemo(() => new GeminiService(apiKey), [apiKey]);

    return {
        generateInfographicContent: service.generateInfographicContent.bind(service)
    };
};
