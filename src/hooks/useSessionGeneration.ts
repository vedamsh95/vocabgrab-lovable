import { useState } from 'react';
import type { Session } from '../types/schema';
import { v4 as uuidv4 } from 'uuid';

interface GenerationState {
    isGenerating: boolean;
    stage: 'idle' | 'text' | 'analysis' | 'complete' | 'error';
    progress: number; // 0-100
    error: string | null;
}

interface UseSessionGenerationReturn extends GenerationState {
    generateSession: (topic: string, level: string, apiKey: string, targetLanguage?: string) => Promise<Session | null>;
}

export const useSessionGeneration = (): UseSessionGenerationReturn => {
    const [state, setState] = useState<GenerationState>({
        isGenerating: false,
        stage: 'idle',
        progress: 0,
        error: null
    });

    const generateSession = async (topic: string, level: string, apiKey: string, targetLanguage: string = 'German'): Promise<Session | null> => {
        setState({ isGenerating: true, stage: 'text', progress: 10, error: null });

        try {
            // --- Stage 1: The Anchor (Core Text Generation) ---
            const textPrompt = `Write a short, engaging story (approx 150 words) in ${targetLanguage} about "${topic}" suitable for ${level} level learners. 
            The story should use natural language but focus on clear sentence structures. 
            Output ONLY the story text. No title, no markdown, no English translation.`;

            const textResponse = await callGroq(apiKey, textPrompt);
            const generatedText = textResponse.trim();

            if (!generatedText) throw new Error("Failed to generate text");

            setState({ isGenerating: true, stage: 'analysis', progress: 40, error: null });

            // --- Stage 2: The Spokes (Parallel Analysis) ---

            // Spoke A: Vocabulary & Translation
            const vocabPrompt = `Analyze the following ${targetLanguage} text and extract 6 key vocabulary words. 
            Also provide a title for the story and a full English translation of the story.
            Output strictly valid JSON with this structure:
            {
                "title": "Story Title in ${targetLanguage}",
                "translation": "Full English translation of the text",
                "vocabulary": [
                    { "word": "GermanWord", "translation": "EnglishTranslation", "exampleSentence": "Simple example sentence in ${targetLanguage}." }
                ]
            }
            Text:
            "${generatedText}"`;

            // Spoke B: Exercises
            const exercisesPrompt = `Create exercises based on the following ${targetLanguage} text.
            1. 3 Fill-in-the-blank questions (use '___' for the blank).
            2. 3 Scrambled sentences (break a sentence into 3-5 logical chunks).
            Output strictly valid JSON with this structure:
            {
                "fillInBlanks": [
                    { "id": "f1", "question": "Sentence with ___", "answer": "missingWord" }
                ],
                "scrambledSentences": [
                    { "id": "s1", "sentence": "Full sentence", "translation": "English translation", "chunks": ["Chunk1", "Chunk2", "Chunk3"] }
                ]
            }
            Text:
            "${generatedText}"`;

            // Execute Parallel Calls
            const [vocabResult, exercisesResult] = await Promise.all([
                callGroq(apiKey, vocabPrompt, true),
                callGroq(apiKey, exercisesPrompt, true)
            ]);

            // Parse JSON
            const vocabData = parseJSON(vocabResult);
            const exercisesData = parseJSON(exercisesResult);

            setState({ isGenerating: true, stage: 'complete', progress: 100, error: null });

            // --- Stage 3: Aggregation ---
            const newSession: Session = {
                id: uuidv4(),
                topic,
                targetLanguage,
                level,
                createdAt: new Date().toISOString(),
                currentPhase: 'decoding',
                progress: 0,
                completedPhases: [],

                generatedContent: {
                    title: vocabData.title || topic,
                    text: generatedText,
                    translation: vocabData.translation
                },

                vocabulary: vocabData.vocabulary || [],

                exercises: {
                    fillInBlanks: exercisesData.fillInBlanks || [],
                    scrambledSentences: exercisesData.scrambledSentences || []
                },

                roleplayScenario: {
                    role: 'Learner',
                    objective: `Discuss ${topic}`,
                    starterMessage: `Let's talk about ${topic}.`
                }
            };

            return newSession;

        } catch (err) {
            console.error("Session Generation Error:", err);
            setState(prev => ({ ...prev, isGenerating: false, stage: 'error', error: (err as Error).message }));
            return null;
        } finally {
            if (state.stage !== 'error') {
                setState(prev => ({ ...prev, isGenerating: false }));
            }
        }
    };

    return {
        generateSession,
        ...state
    };
};

// Helper to call Groq API
async function callGroq(apiKey: string, prompt: string, jsonMode: boolean = false): Promise<string> {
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
                    content: jsonMode
                        ? "You are a strict JSON generator. Output ONLY valid JSON. Do not include markdown formatting like ```json."
                        : "You are a helpful language tutor."
                },
                { role: 'user', content: prompt }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.7,
            response_format: jsonMode ? { type: "json_object" } : undefined
        })
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || "API Request Failed");
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
}

// Helper to safely parse JSON
function parseJSON(text: string): any {
    try {
        // Remove markdown code blocks if present (just in case)
        const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (e) {
        console.error("JSON Parse Error:", e, "Text:", text);
        return {};
    }
}
