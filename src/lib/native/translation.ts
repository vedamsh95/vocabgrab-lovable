import { Translation } from '@capacitor-mlkit/translation';
import { Capacitor } from '@capacitor/core';

export const NativeTranslation = {
    // We strictly return string | null to abstract the plugin's return type
    translate: async (text: string, targetLanguage: string = 'en', sourceLanguage?: string): Promise<string | null> => {
        if (!Capacitor.isNativePlatform()) {
            console.warn('Native Translation not available on Web');
            return `[Web Mock] Translated: ${text}`;
        }

        try {
            const options: any = {
                text,
                targetLanguage,
            };

            if (sourceLanguage) {
                options.sourceLanguage = sourceLanguage;
            } else {
                // Heuristic: If target is English, assume source is German (Learning).
                // If target is NOT English, assume source is English.
                if (targetLanguage === 'en') {
                    options.sourceLanguage = 'de';
                } else {
                    options.sourceLanguage = 'en';
                }
            }

            console.log("Calling Native Translate with:", JSON.stringify(options));

            // Timeout after 30 seconds (Model download can be slow)
            const TIMEOUT_MS = 30000;
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Translation timed out (Model download might be slow)")), TIMEOUT_MS)
            );

            const result: any = await Promise.race([
                Translation.translate(options),
                timeoutPromise
            ]);

            console.log("Native Translate Result:", JSON.stringify(result));
            return result.text;
        } catch (e) {
            console.error('NativeTranslation Error:', e);
            return null;
        }
    },

    downloadModel: async (language: string) => {
        if (!Capacitor.isNativePlatform()) return;
        try {
            await Translation.downloadModel({ language: language as any });
        } catch (e) {
            console.error('Model Download Error:', e);
        }
    },

    deleteModel: async (language: string) => {
        if (!Capacitor.isNativePlatform()) return;
        try {
            await Translation.deleteDownloadedModel({ language: language as any });
        } catch (e) {
            console.error('Model Delete Error:', e);
        }
    }
};
