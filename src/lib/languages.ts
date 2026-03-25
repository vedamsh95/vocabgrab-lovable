export const getLanguageCode = (languageName?: string): string => {
  if (!languageName) return 'en-US';
  const normalized = languageName.toLowerCase().trim();

  // If already a valid BCP 47 tag like "en" or "es-mx"
  if (/^[a-z]{2,3}(-[a-z]{2,4})?$/i.test(normalized)) return normalized;

  const map: Record<string, string> = {
    german: 'de-DE',
    deutsch: 'de-DE',
    spanish: 'es-ES',
    espanol: 'es-ES',
    french: 'fr-FR',
    francais: 'fr-FR',
    italian: 'it-IT',
    italiano: 'it-IT',
    portuguese: 'pt-BR',
    russian: 'ru-RU',
    japanese: 'ja-JP',
    chinese: 'zh-CN',
    korean: 'ko-KR',
    english: 'en-US',
    hindi: 'hi-IN',
    arabic: 'ar-SA',
    telugu: 'te-IN',
    // 2-letter aliases just in case regex doesn't catch proper mappings
    de: 'de-DE',
    es: 'es-ES',
    fr: 'fr-FR',
    it: 'it-IT',
    pt: 'pt-BR',
    ru: 'ru-RU',
    ja: 'ja-JP',
    zh: 'zh-CN',
    ko: 'ko-KR',
    en: 'en-US',
    hi: 'hi-IN',
    ar: 'ar-SA',
    te: 'te-IN',
  };

  return map[normalized] || 'en-US';
};

export const getBestVoice = (langCode: string): SpeechSynthesisVoice | null => {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();

  // 1. Exact match
  let voice = voices.find((v) => v.lang === langCode);
  if (voice) return voice;

  // 2. Base language match (e.g., 'de' matches 'de-DE')
  const baseLang = langCode.split('-')[0];
  voice = voices.find((v) => v.lang.startsWith(baseLang));

  return voice || null;
};

export const getNLLBCode = (languageName?: string): string => {
  if (!languageName) return 'deu_Latn'; // Default to German if unknown
  const normalized = languageName.toLowerCase().trim();

  const map: Record<string, string> = {
    german: 'deu_Latn',
    deutsch: 'deu_Latn',
    spanish: 'spa_Latn',
    espanol: 'spa_Latn',
    french: 'fra_Latn',
    francais: 'fra_Latn',
    italian: 'ita_Latn',
    italiano: 'ita_Latn',
    portuguese: 'por_Latn',
    russian: 'rus_Cyrl',
    japanese: 'jpn_Jpan',
    chinese: 'zho_Hans', // Simplified by default
    korean: 'kor_Hang',
    english: 'eng_Latn',
    hindi: 'hin_Deva',
    arabic: 'arb_Arab',
    telugu: 'tel_Telu',
    de: 'deu_Latn',
    es: 'spa_Latn',
    fr: 'fra_Latn',
    it: 'ita_Latn',
    pt: 'por_Latn',
    ru: 'rus_Cyrl',
    ja: 'jpn_Jpan',
    zh: 'zho_Hans',
    ko: 'kor_Hang',
    en: 'eng_Latn',
    hi: 'hin_Deva',
    ar: 'arb_Arab',
    te: 'tel_Telu',
  };

  return map[normalized] || 'eng_Latn';
};
