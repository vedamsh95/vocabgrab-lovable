import { useCallback, useState, useEffect, useRef } from 'react';
import { getLanguageCode } from '../lib/languages';
import { kokoroService } from '../lib/kokoro';
import { NativeAudio } from '../lib/native/audio';

// --- Global Singleton State ---
let globalAudio: HTMLAudioElement | null = null;
let globalText: string | null = null;
const listeners = new Set<(text: string | null) => void>();

const notifyListeners = () => {
  listeners.forEach((listener) => listener(globalText));
};

const stopGlobalAudio = () => {
  if (globalAudio) {
    globalAudio.pause();
    globalAudio.currentTime = 0;
    globalAudio = null;
  }
  // Also cancel browser synthesis
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  // Also stop Native
  NativeAudio.stop();

  globalText = null;
  notifyListeners();
};

export const useTTS = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsProvider, setTtsProvider] = useState<'kokoro' | 'browser' | null>(null);
  const lastTextRef = useRef<string | null>(null); // Track what *this* instance successfully asked to speak

  // Subscribe to global state changes
  useEffect(() => {
    const handler = (currentGlobalText: string | null) => {
      // If global text matches what I last spoke, I am "speaking"
      if (currentGlobalText && currentGlobalText === lastTextRef.current) {
        setIsSpeaking(true);
      } else {
        setIsSpeaking(false);
      }
    };

    // Initial check
    handler(globalText);

    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  // Ensure model is pre-loaded quietly - REMOVED for performance
  // useEffect(() => {
  //     kokoroService.loadModel().catch(console.error);
  // }, []);

  // Load browser voices on mount
  useEffect(() => {
    const loadVoices = () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.getVoices();
      }
    };
    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const stop = useCallback(() => {
    stopGlobalAudio();
    setTtsProvider(null);
  }, []);

  const playBlob = useCallback(
    (
      blob: Blob,
      provider: 'kokoro',
      text: string,
      fallbackLang: string,
      variant: 'male' | 'female' | 'neutral',
    ) => {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);

      globalAudio = audio;
      globalText = text;
      setTtsProvider(provider);
      notifyListeners(); // Updates UI to "Playing"

      audio.onended = () => {
        if (globalAudio === audio) {
          globalText = null;
          globalAudio = null;
          notifyListeners();
        }
        URL.revokeObjectURL(url);
      };

      audio.onerror = (e) => {
        console.error(`${provider} Playback Error`, e);
        URL.revokeObjectURL(url);
        if (globalAudio === audio) {
          speakBrowser(text, fallbackLang, variant);
        }
      };

      audio.play().catch((e) => {
        console.error('Audio Play Error', e);
        if (globalAudio === audio) {
          speakBrowser(text, fallbackLang, variant);
        }
      });
    },
    [],
  ); // Removed speakBrowser dependency loop by defining it outside or using ref/updates.
  // Actually, playBlob calls speakBrowser, so speakBrowser must be defined.
  // To handle circular dependency in useCallback, we can use a ref or hoist the function logic.
  // For simplicity in this replacement, I'll drop the useCallback wrapper for internal helpers inside the hook
  // OR put them inside the hook body without useCallback if they don't change.

  // Redefine speakBrowser inside hook to close over dependencies if needed,
  // OR just use module scope if possible. But it needs 'language' check.

  // Let's implement speakBrowser inside the component to keep it simple.

  const cleanForTTS = (text: string) => {
    // 1. Strip anything in parentheses: "word (translation)" -> "word"
    let clean = text.replace(/\s*\([^)]*\)/g, '').trim();

    // 2. If it's a single word with an English part after space: "word word2" -> "word word2" (keep spaces)
    // But if it's "寿司 Sushi", we might want to strip Sushi.
    // However, some languages have spaces normally.
    // Let's at least handle the common "(English)" or " - English" patterns.
    clean = clean.replace(/\s*-\s*.*$/, '');

    // 3. Strip markdown
    clean = clean.replace(/[*_#`]/g, '');

    return clean;
  };

  const speakBrowser = (
    text: string,
    langCode: string,
    variant: 'male' | 'female' | 'neutral' = 'neutral',
  ) => {
    const cleanText = cleanForTTS(text);

    if (typeof window === 'undefined' || !window.SpeechSynthesisUtterance) {
      console.warn('SpeechSynthesisUtterance not supported in this environment');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = langCode;

    // Smart Voice Selection
    if (!window.speechSynthesis) return;
    const availableVoices = window.speechSynthesis.getVoices();
    let voice: SpeechSynthesisVoice | undefined;

    if (variant !== 'neutral') {
      const genderKey = variant === 'male' ? 'Male' : 'Female';
      voice = availableVoices.find((v) => v.lang === langCode && v.name.includes(genderKey));
    }

    if (!voice) {
      const isApple = (v: SpeechSynthesisVoice) =>
        v.name.includes('Apple') ||
        v.name.includes('Siri') ||
        v.voiceURI.toLowerCase().includes('apple');

      voice =
        availableVoices.find((v) => v.lang === langCode && v.name.includes('Google')) ||
        availableVoices.find((v) => v.lang === langCode && isApple(v)) ||
        availableVoices.find((v) => v.lang === langCode && v.name.includes('Microsoft')) ||
        availableVoices.find((v) => v.lang === langCode);
    }

    if (voice) utterance.voice = voice;

    utterance.rate = 0.9;

    utterance.onstart = () => {
      globalText = text;
      notifyListeners();
      setTtsProvider('browser');
    };

    utterance.onend = () => {
      // Only clear if we are still the one playing
      if (globalText === text) {
        globalText = null;
        notifyListeners();
      }
    };

    utterance.onerror = () => {
      if (globalText === text) {
        globalText = null;
        notifyListeners();
      }
    };

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.speak(utterance);
    }
  };

  const speak = useCallback(
    async (
      text: string,
      languageName?: string,
      variant: 'male' | 'female' | 'neutral' = 'neutral',
    ) => {
      if (!text) return;

      // CHECK 1: Toggle Logic
      // If the requested text is ALREADY playing, strictly STOP it.
      if (globalText === text) {
        stopGlobalAudio();
        return;
      }

      // CHECK 2: Interruption Logic
      // Stop whatever else is playing
      stopGlobalAudio();

      // Start New
      lastTextRef.current = text;

      const langCode = getLanguageCode(languageName);

      const cleanText = cleanForTTS(text);

      // 0. Native TTS (Android/iOS) - Priority 1
      try {
        await NativeAudio.speak(cleanText, langCode || 'en-US');
        setIsSpeaking(true);
        globalText = text;
        setTtsProvider('browser');
        notifyListeners();
        return;
      } catch (e) {
        console.warn('Native TTS failed/not available, falling back', e);
      }

      // 1. Try Kokoro TTS (English Only)
      const supportedLangs = ['English'];
      const isKokoroSupported = supportedLangs.some(
        (l) =>
          (languageName && languageName.includes(l)) ||
          (langCode && langCode.startsWith(l.substring(0, 2).toLowerCase())),
      );

      if (isKokoroSupported) {
        try {
          const blob = await kokoroService.speak(cleanText, languageName || 'English', variant);
          if (blob) {
            playBlob(blob, 'kokoro', text, langCode || 'en-US', variant);
            return;
          }
        } catch (e) {
          console.warn('Kokoro failed, trying fallback', e);
        }
      }

      // 2. Fallback to Browser TTS
      speakBrowser(text, langCode || 'en-US', variant);
    },
    [playBlob],
  ); // Dependencies

  return { speak, stop, isSpeaking, ttsProvider };
};
