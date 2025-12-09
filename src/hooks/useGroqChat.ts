import { useState } from 'react';

interface UseGroqChatReturn {
    generateSentence: (topic: string, language: string, apiKey: string) => Promise<string>;
    isLoading: boolean;
    error: string | null;
}

export const useGroqChat = (): UseGroqChatReturn => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const generateSentence = async (topic: string, language: string, apiKey: string): Promise<string> => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    messages: [
                        {
                            role: 'system',
                            content: `You are a language tutor. Generate ONE simple, natural practice sentence in ${language} about the topic: "${topic}". 
                            Output ONLY the sentence in ${language}. No translations, no quotes, no extra text.`
                        },
                        { role: 'user', content: `Topic: ${topic}` }
                    ],
                    model: 'llama-3.3-70b-versatile',
                    temperature: 0.7,
                    max_tokens: 50
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error?.message || "Groq API Error");
            }

            const data = await response.json();
            const text = data.choices?.[0]?.message?.content?.trim();

            if (!text) throw new Error("No content generated");

            // Cleanup quotes if present
            return text.replace(/^["']|["']$/g, '');

        } catch (err) {
            const message = (err as Error).message;
            setError(message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        generateSentence,
        isLoading,
        error
    };
};
