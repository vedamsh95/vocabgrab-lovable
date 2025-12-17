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

    const speak = useCallback(async (text: string, languageName?: string, variant: 'male' | 'female' | 'neutral' = 'neutral') => {
        if (!text) return;

        stop(); // Stop any pending audio
        setIsSpeaking(true);

        const langCode = getLanguageCode(languageName);

        // 1. Try Kokoro TTS (English Only - High Quality Offline)
        const supportedLangs = ['English'];
        const isKokoroSupported = supportedLangs.some(l =>
            (languageName && languageName.includes(l)) ||
            (langCode && langCode.startsWith(l.substring(0, 2).toLowerCase()))
        );

        if (isKokoroSupported) {
            try {
                const blob = await kokoroService.speak(text, languageName || 'English', variant);
                if (blob) {
                    playBlob(blob, 'kokoro', text, langCode, variant);
                    return;
                }
            } catch (e) {
                console.warn("Kokoro failed, trying fallback", e);
            }
        }

        // 2. Fallback to Browser TTS (System Voices)
        speakBrowser(text, langCode, variant);

    }, [stop]);

    const playBlob = (blob: Blob, provider: 'kokoro', fallbackText: string, fallbackLang: string, variant: 'male' | 'female' | 'neutral') => {
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onended = () => {
            setIsSpeaking(false);
            setTtsProvider(null);
            URL.revokeObjectURL(url);
        };

        audio.onerror = (e) => {
            console.error(`${provider} Playback Error`, e);
            speakBrowser(fallbackText, fallbackLang, variant);
        };

        setTtsProvider(provider);
        audio.play().catch(e => {
            console.error("Audio Play Error", e);
            speakBrowser(fallbackText, fallbackLang, variant);
        });
    };

    const speakBrowser = (text: string, langCode: string, variant: 'male' | 'female' | 'neutral' = 'neutral') => {
        // Strip markdown symbols
        const cleanText = text.replace(/[*_#`]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = langCode;

        // Smart Voice Selection: Prioritize high-quality system voices
        const availableVoices = window.speechSynthesis.getVoices();

        let voice: SpeechSynthesisVoice | undefined;

        // 0. Try to match gender if requested (mostly for Microsoft voices which denote gender)
        if (variant !== 'neutral') {
            const genderKey = variant === 'male' ? 'Male' : 'Female';
            voice = availableVoices.find(v => v.lang === langCode && v.name.includes(genderKey));
        }

        if (!voice) {
            // 1. Google Voices (Chrome/Brave standard)
            voice = availableVoices.find(v => v.lang === langCode && v.name.includes('Google'));
            // 2. Microsoft Voices (Edge standard)
            if (!voice) voice = availableVoices.find(v => v.lang === langCode && v.name.includes('Microsoft'));
            // 3. Natural/Enhanced Voices (OSX/Android)
            if (!voice) voice = availableVoices.find(v => v.lang === langCode && (v.name.includes('Natural') || v.name.includes('Enhanced')));

            // 4. Exact Lang Match
            if (!voice) voice = availableVoices.find(v => v.lang === langCode);
            // 5. Loose Lang Match
            if (!voice) voice = availableVoices.find(v => v.lang.startsWith(langCode.split('-')[0]));
        }

        if (voice) {
            utterance.voice = voice;
            // console.log(`Using System Voice: ${voice.name}`);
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
