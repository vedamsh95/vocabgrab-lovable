import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { isNative } from '../../utils/platform';

export const NativeAudio = {
  speak: async (text: string, lang: string = 'en-US') => {
    if (!text) return;

    // Web Fallback
    if (!isNative) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 1.0;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      return;
    }

    try {
      await TextToSpeech.stop();
      await TextToSpeech.speak({
        text,
        lang,
        rate: 1.0,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
      });
    } catch (e) {
      console.error('Native TTS Error:', e);
    }
  },

  stop: async () => {
    if (isNative) {
      try {
        await TextToSpeech.stop();
      } catch (e) {
        console.error(e);
      }
    } else {
      window.speechSynthesis.cancel();
    }
  },

  getSupportedLanguages: async () => {
    if (isNative) {
      const { languages } = await TextToSpeech.getSupportedLanguages();
      return languages;
    }
    return window.speechSynthesis.getVoices().map((v) => v.lang);
  },
};
