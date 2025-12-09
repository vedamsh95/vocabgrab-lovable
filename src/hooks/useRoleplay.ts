import { useState, useCallback } from 'react';

export interface Message {
    id: string;
    role: 'user' | 'model';
    text: string;
    timestamp: number;
}

export type AIProvider = 'gemini' | 'groq';

interface UseRoleplayProps {
    apiKey: string;
    model?: string;
    provider?: AIProvider;
}

export const useRoleplay = ({ apiKey, model, provider = 'gemini' }: UseRoleplayProps) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendMessage = useCallback(async (text: string, scenario: string, registerLevel: number, targetLanguage: string) => {
        if (!apiKey) {
            setError("API Key is missing");
            return;
        }

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            text,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);
        setError(null);

        try {
            const registerDesc = registerLevel < 30 ? "Very Casual/Intimate" :
                registerLevel < 70 ? "Neutral/Polite" : "Very Formal/Honorific";

            const systemInstruction = `
            You are a roleplay partner in a language learning app.
            
            SCENARIO: ${scenario}
            TARGET LANGUAGE: ${targetLanguage}
            CURRENT REGISTER LEVEL: ${registerLevel}/100 (${registerDesc})
            
            INSTRUCTIONS:
            1. Roleplay the scenario naturally in ${targetLanguage}.
            2. Adapt your tone and vocabulary strictly to the Register Level.
            3. If the user makes a pragmatic error (e.g., being too casual in a formal setting), react naturally as the character would (e.g., be confused or offended), but then provide a subtle parenthetical hint in English like "(Hint: That was a bit rude for a boss!)".
            4. Keep responses concise (1-3 sentences) to keep the conversation flowing.
            5. Do NOT act as an AI assistant. Stay in character.
            `;

            let aiText = '';

            if (provider === 'gemini') {
                const history = messages.map(m => ({
                    role: m.role,
                    parts: [{ text: m.text }]
                }));

                const finalModel = model || 'models/gemini-1.5-flash';
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${finalModel}:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [
                            ...history,
                            { role: 'user', parts: [{ text: `[System: Register=${registerLevel}/100] ${text}` }] }
                        ],
                        systemInstruction: {
                            parts: [{ text: systemInstruction }]
                        }
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error?.message || "Gemini API Error");
                }

                const data = await response.json();
                aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;

            } else if (provider === 'groq') {
                const history = messages.map(m => ({
                    role: m.role === 'model' ? 'assistant' : 'user',
                    content: m.text
                }));

                const finalModel = model || 'llama3-8b-8192';

                const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        messages: [
                            { role: 'system', content: systemInstruction },
                            ...history,
                            { role: 'user', content: `[System: Register=${registerLevel}/100] ${text}` }
                        ],
                        model: finalModel
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error?.message || "Groq API Error");
                }

                const data = await response.json();
                aiText = data.choices?.[0]?.message?.content;
            }

            if (!aiText) throw new Error("No content generated");

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                text: aiText,
                timestamp: Date.now()
            };

            setMessages(prev => [...prev, aiMessage]);

        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    }, [apiKey, model, provider, messages]);

    const clearChat = useCallback(() => {
        setMessages([]);
        setError(null);
    }, []);

    return {
        messages,
        sendMessage,
        isLoading,
        error,
        clearChat
    };
};
