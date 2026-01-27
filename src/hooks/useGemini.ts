
import { useMemo } from 'react';
import { GeminiService } from '../services/geminiService';
import { aiService } from '../lib/aiService';

export const useGemini = () => {
    // Re-read on every hook call to catch updates if user just saved it
    const apiKey = useMemo(() => import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('gemini_api_key') || '', []);
    const service = useMemo(() => new GeminiService(apiKey), [apiKey]);

    const generateInfographicContent = async (items: { term: string; definition: string; }[], title: string) => {
        if (apiKey) {
            return service.generateInfographicContent(items, title);
        } else {
            console.log("Infographic: Using Edge Function");
            // Edge Function call via aiService
            return aiService.generateInfographic({
                targetLanguage: 'English', // Not used strictly by Infographic prompt but required by Interface
                items,
                title
            });
        }
    };

    return {
        generateInfographicContent
    };
};
