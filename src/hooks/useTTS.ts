import { useCallback, useState } from 'react';
import { getLanguageCode } from '../lib/languages';

export const useTTS = () => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

    // Load voices on mount
    useState(() => {
        const loadVoices = () => {
            const vs = window.speechSynthesis.getVoices();
            setVoices(vs);
        };

        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
    });

    const speak = useCallback((text: string, languageName?: string) => {
        if (!text) return;

        // Cancel any current speech
        window.speechSynthesis.cancel();

        // Strip markdown symbols (asterisks, underscores, etc.) for clean speech
        const cleanText = text.replace(/[*_#`]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const langCode = getLanguageCode(languageName);
        utterance.lang = langCode;

        // Improved Voice Selection
        const availableVoices = window.speechSynthesis.getVoices();
        let voice = availableVoices.find(v => v.lang === langCode && v.name.includes('Google')); // Prefer Google voices
        if (!voice) voice = availableVoices.find(v => v.lang === langCode); // Exact match
        if (!voice) voice = availableVoices.find(v => v.lang.startsWith(langCode.split('-')[0])); // Base lang match

        if (voice) {
            utterance.voice = voice;
            console.log(`Using voice: ${voice.name} (${voice.lang})`);
        } else {
            console.warn(`No voice found for ${langCode}, using default.`);
        }

        utterance.rate = 0.9; // Slightly slower for learning

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = (e) => {
            console.error("TTS Error:", e);
            setIsSpeaking(false);
        };

        window.speechSynthesis.speak(utterance);
    }, []);

    const stop = useCallback(() => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    }, []);

    return { speak, stop, isSpeaking };
};
