import { aiService } from '../lib/aiService';
import type { AIService } from './aiService';
import type { PracticePhrase, FeedbackResult, Language, Difficulty, Topic, SpeakingPace } from '../components/Practice/ProsodyLab/types';

export class EdgeAIService implements AIService {
    async generatePracticePhrase(language: Language, difficulty: Difficulty, topic: Topic): Promise<PracticePhrase> {
        // Map Topic to string (it might be 'Custom' or explicit string)
        const topicStr = topic === 'Custom' ? 'General' : topic;
        const res = await aiService.generateProsodyPhrase({
            targetLanguage: language,
            difficulty,
            topic: topicStr
        });

        // Ensure result matches PracticePhrase interface
        // Edge Function returns { text, difficulty, category }
        // We need language too.
        return {
            ...res,
            language
        } as PracticePhrase;
    }

    async generateReferenceAudio(text: string, language: Language, pace: SpeakingPace): Promise<string | null> {
        try {
            const res = await aiService.generateProsodyTTS({
                targetLanguage: language,
                text,
                pace
            });
            // res is { audioContent: "base64" }
            return res.audioContent || null;
        } catch (e) {
            console.error("Edge TTS Error:", e);
            return null;
        }
    }

    async analyzePronunciation(targetText: string, userAudioBase64: string, targetLanguage: string): Promise<FeedbackResult> {
        const res = await aiService.analyzePronunciation({
            targetLanguage,
            text: targetText,
            audioData: userAudioBase64
        });
        return res as FeedbackResult;
    }
}
