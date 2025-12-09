import { useState } from 'react';

interface Word {
    word: string;
    start: number;
    end: number;
}

interface UseGroqWhisperReturn {
    transcribe: (audioBlob: Blob, apiKey: string, language?: string) => Promise<{ text: string; words: Word[] }>;
    isLoading: boolean;
    error: string | null;
}

export const useGroqWhisper = (): UseGroqWhisperReturn => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const transcribe = async (audioBlob: Blob, apiKey: string, language?: string): Promise<{ text: string; words: Word[] }> => {
        setIsLoading(true);
        setError(null);

        try {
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
        error
    };
};
