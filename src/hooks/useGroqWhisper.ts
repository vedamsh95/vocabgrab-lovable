import { useState } from 'react';

interface UseGroqWhisperReturn {
    transcribe: (audioBlob: Blob, apiKey: string, language?: string) => Promise<string>;
    isLoading: boolean;
    error: string | null;
}

export const useGroqWhisper = (): UseGroqWhisperReturn => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const transcribe = async (audioBlob: Blob, apiKey: string, language?: string): Promise<string> => {
        setIsLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            // Groq requires a file with a name and extension
            formData.append('file', audioBlob, 'recording.webm');
            formData.append('model', 'whisper-large-v3');
            formData.append('prompt', 'The user is practicing pronunciation. Transcribe the speech exactly as spoken.');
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
            return data.text;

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
