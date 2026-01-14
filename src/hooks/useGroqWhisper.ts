import { useState } from 'react';

interface Word {
    word: string;
    start: number;
    end: number;
}

interface UseGroqWhisperReturn {
    transcribe: (audioBlob: Blob, apiKey: string, language?: string, provider?: 'groq' | 'local') => Promise<{ text: string; words: Word[] }>;
    isLoading: boolean;
    error: string | null;
    progress: { status: string; file?: string; progress?: number } | null;
}

import { useRef } from 'react';
import { AIClient } from '../lib/aiClient';

export const useGroqWhisper = (): UseGroqWhisperReturn => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [progress, setProgress] = useState<{ status: string; file?: string; progress?: number } | null>(null);

    const aiClientRef = useRef<AIClient | null>(null);

    // Initialize AI Client lazily
    const getAIClient = () => {
        if (!aiClientRef.current) {
            aiClientRef.current = new AIClient((type, data) => {
                if (type === 'speech') {
                    setProgress(data);
                }
            });
        }
        return aiClientRef.current;
    };

    const convertBlobToFloat32 = async (blob: Blob): Promise<Float32Array> => {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        try {
            const arrayBuffer = await blob.arrayBuffer();
            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
            return audioBuffer.getChannelData(0);
        } finally {
            await audioContext.close();
        }
    };

    const transcribe = async (audioBlob: Blob, apiKey: string, language?: string, provider: 'groq' | 'local' = 'groq'): Promise<{ text: string; words: Word[] }> => {
        setIsLoading(true);
        setError(null);
        setProgress(null);

        try {
            if (provider === 'local') {
                const client = getAIClient();
                const audioData = await convertBlobToFloat32(audioBlob);
                const text = await client.transcribe(audioData, language || 'en');

                // Local whisper (tiny) doesn't return timestamps/words easily in this setup yet, 
                // but we can fake it or just return text.
                // For now, we'll return empty words array or split by space if needed for simple highlighting.
                // TODO: Update worker to return chunks if possible.

                return {
                    text,
                    words: text.split(' ').map((w) => ({ word: w, start: 0, end: 0 })) // Placeholder words
                };
            }

            // GROQ Implementation
            const formData = new FormData();
            formData.append('file', audioBlob, 'recording.webm');
            formData.append('model', 'whisper-large-v3');
            formData.append('prompt', 'The user is practicing pronunciation. Transcribe the speech exactly as spoken.');
            formData.append('response_format', 'verbose_json');
            // Note: Groq might not support timestamp_granularities yet, but we'll try. 
            // If it fails, we fall back to segments or just text.
            // formData.append('timestamp_granularities[]', 'word'); 
            // Update: Groq Whisper v3 often returns segments. We can use segments if words aren't available.

            if (language) {
                formData.append('language', language);
            }

            const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                },
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || 'Transcription failed');
            }

            const data = await response.json();

            // Normalize words from segments if 'words' is missing (Groq specific handling)
            let words: Word[] = [];
            if (data.words) {
                words = data.words;
            } else if (data.segments) {
                // Fallback: Use segments as "words" or chunks
                words = data.segments.map((seg: any) => ({
                    word: seg.text,
                    start: seg.start,
                    end: seg.end
                }));
            }

            return { text: data.text, words };

        } catch (err) {
            const message = (err as Error).message;
            setError(message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        transcribe,
        isLoading,
        error,
        progress
    };
};
