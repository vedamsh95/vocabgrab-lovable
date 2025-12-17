import { useCallback, useState, useEffect, useRef } from 'react';
import { getLanguageCode } from '../lib/languages';
import { kokoroService } from '../lib/kokoro';

export const useTTS = () => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [ttsProvider, setTtsProvider] = useState<'kokoro' | 'browser' | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    // Load browser voices on mount (fallback)
    useEffect(() => {
        const loadVoices = () => {
            window.speechSynthesis.getVoices();
        };

        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
    }, []);

    // Ensure model is pre-loaded quietly
    useEffect(() => {
        kokoroService.loadModel().catch(console.error);
    }, []);

    const stop = useCallback(() => {
        // Stop Browser TTS
        window.speechSynthesis.cancel();

        // Stop Kokoro Audio
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }

        setIsSpeaking(false);
        setTtsProvider(null);
    }, []);

    const speak = useCallback(async (text: string, languageName?: string) => {
        if (!text) return;

        stop(); // Stop any pending audio
        setIsSpeaking(true);

        const langCode = getLanguageCode(languageName);

        // 1. Try Kokoro TTS for supported languages
        // We check if the language is 'English', 'Spanish', etc. based on input or code.
        // Simple heuristic: Mapping common names or checking the start of the code.
        const supportedLangs = ['English', 'Spanish', 'French', 'Japanese', 'Chinese'];
        const isKokoroSupported = supportedLangs.some(l =>
            (languageName && languageName.includes(l)) ||
            (langCode && langCode.startsWith(l.substring(0, 2).toLowerCase()))
        );

        if (isKokoroSupported) {
            try {
                const blob = await kokoroService.speak(text, languageName || 'English');
                if (blob) {
                    const url = URL.createObjectURL(blob);
                    const audio = new Audio(url);
                    audioRef.current = audio;

                    audio.onended = () => {
                        setIsSpeaking(false);
                        setTtsProvider(null);
                        URL.revokeObjectURL(url);
                    };

                    audio.onerror = (e) => {
                        console.error("Kokoro Playback Error", e);
                        // Fallback to browser if playback fails (rare)
                        speakBrowser(text, langCode);
                    };

                    setTtsProvider('kokoro');
                    await audio.play();
                    return; // Success, exit
                }
            } catch (e) {
                console.warn("Kokoro failed, falling back to browser", e);
            }
        }

        // 2. Fallback to Browser TTS
        speakBrowser(text, langCode);

    }, [stop]);

    const speakBrowser = (text: string, langCode: string) => {
        // Strip markdown symbols
        const cleanText = text.replace(/[*_#`]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = langCode;

        // Voice Selection Logic
        const availableVoices = window.speechSynthesis.getVoices();
        let voice = availableVoices.find(v => v.lang === langCode && v.name.includes('Google'));
        if (!voice) voice = availableVoices.find(v => v.lang === langCode);
        if (!voice) voice = availableVoices.find(v => v.lang.startsWith(langCode.split('-')[0]));

        if (voice) {
            utterance.voice = voice;
        }

        utterance.rate = 0.9;
        utterance.onstart = () => {
            setIsSpeaking(true);
            setTtsProvider('browser');
        };
        utterance.onend = () => {
            setIsSpeaking(false);
            setTtsProvider(null);
        };
        utterance.onerror = () => {
            setIsSpeaking(false);
            setTtsProvider(null);
        };

        window.speechSynthesis.speak(utterance);
    };

    return { speak, stop, isSpeaking, ttsProvider };
};
