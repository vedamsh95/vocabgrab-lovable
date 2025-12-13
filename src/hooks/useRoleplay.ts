import { useState, useCallback } from 'react';
import { SYSTEM_PROMPT_SPEECH_REVIEW } from '../lib/prompts';

export interface RoleplayFeedback {
    grammar_correction: string | null;
    explanation: string;
    better_way: string;
    tone_analysis: string;
    score: number;
}

export interface SpeechReviewFeedback {
    overallFeedback: string;
    fluencyScore: number;
    sentenceAnalysis: {
        original: string;
        improved: string;
        explanation: string;
        pinyin?: string;
        status: 'correct' | 'minor_error' | 'critical_error';
    }[];
}

export interface Message {
    id: string;
    role: 'user' | 'model';
    text: string;
    timestamp: number;
    feedback?: RoleplayFeedback; // Legacy/Roleplay feedback
    reviewData?: SpeechReviewFeedback; // New Speech Review data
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

    const sendMessage = useCallback(async (
        text: string,
        scenario: string,
        registerLevel: number,
        targetLanguage: string,
        interruptMode: boolean = false,
        mode: 'roleplay' | 'review' = 'roleplay',
        context: string = ''
    ) => {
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
            let systemInstruction = '';

            if (mode === 'review') {
                systemInstruction = SYSTEM_PROMPT_SPEECH_REVIEW
                    .replace('${context}', context || "General Conversation")
                    .replace('${targetLanguage}', targetLanguage);
            } else {
                // ... Existing Roleplay Prompt Logic ...
                const registerDesc = registerLevel < 30 ? "Very Casual/Intimate" :
                    registerLevel < 70 ? "Neutral/Polite" : "Very Formal/Honorific";

                const interruptInstruction = interruptMode
                    ? `CRITICAL INSTRUCTION: If the user makes a grammar mistake or uses unnatural phrasing, you MUST interrupt the roleplay. 
                       1. Break character briefly.
                       2. START your response with "⚠️ [Correction in ${targetLanguage}]" to fix the error.
                       3. Then resume the roleplay naturally.`
                    : `Do NOT interrupt the flow for minor errors during the roleplay response. Provide feedback strictly in the JSON 'feedback' field.`;

                systemInstruction = `
                You are a roleplay partner in a language learning app.
                
                SCENARIO: ${scenario}
                TARGET LANGUAGE: ${targetLanguage}
                CURRENT REGISTER LEVEL: ${registerLevel}/100 (${registerDesc})
                
                ${interruptInstruction}
                
                INSTRUCTIONS:
                1. Roleplay the scenario naturally in ${targetLanguage}.
                2. Adapt your tone and vocabulary strictly to the Register Level.
                3. Analyze the user's latest message for grammar and pragmatics.
                4. Provide your response AND feedback in the following JSON format:
                {
                    "roleplay_response": "Your character's reply in ${targetLanguage}",
                    "feedback": {
                        "grammar_correction": "Corrected sentence in ${targetLanguage} or null if perfect",
                        "explanation": "Brief explanation of grammar error or why it is correct (in English)",
                        "better_way": "A more native/idiomatic alternative phrasing for this context",
                        "tone_analysis": "Analyze tone: Polite, Rude, Formal? Explain better tone if needed",
                        "score": 85
                    }
                }
                5. Do NOT act as an AI assistant in the 'roleplay_response' UNLESS correcting an error in Interrupt Mode.
                6. Ensure the output is valid JSON.
                `;
            }

            let aiText = '';
            let feedback: RoleplayFeedback | undefined;
            let reviewData: SpeechReviewFeedback | undefined;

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
                            { role: 'user', parts: [{ text: `[System: Register=${registerLevel}/100, Mode=${mode}] ${text}` }] }
                        ],
                        systemInstruction: {
                            parts: [{ text: systemInstruction }]
                        },
                        generationConfig: {
                            responseMimeType: "application/json"
                        }
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error?.message || "Gemini API Error");
                }

                const data = await response.json();
                const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
                if (!rawText) throw new Error("No content generated");

                try {
                    const parsed = JSON.parse(rawText);
                    if (mode === 'review') {
                        reviewData = parsed;
                        aiText = parsed.overallFeedback; // Use summary as text for now
                    } else {
                        aiText = parsed.roleplay_response;
                        feedback = parsed.feedback;
                    }
                } catch (e) {
                    console.error("Failed to parse JSON", e);
                    aiText = rawText; // Fallback
                }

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
                            { role: 'user', content: `[System: Register=${registerLevel}/100, Mode=${mode}] ${text}` }
                        ],
                        model: finalModel,
                        response_format: { type: "json_object" }
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error?.message || "Groq API Error");
                }

                const data = await response.json();
                const rawText = data.choices?.[0]?.message?.content;

                try {
                    const parsed = JSON.parse(rawText);
                    if (mode === 'review') {
                        reviewData = parsed;
                        aiText = parsed.overallFeedback;
                    } else {
                        aiText = parsed.roleplay_response;
                        feedback = parsed.feedback;
                    }
                } catch (e) {
                    console.error("Failed to parse JSON", e);
                    aiText = rawText;
                }
            }

            if (!aiText) throw new Error("No content generated");

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                text: aiText,
                timestamp: Date.now(),
                feedback,
                reviewData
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
