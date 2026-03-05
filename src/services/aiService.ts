import type {
  PracticePhrase,
  Language,
  Difficulty,
  Topic,
  SpeakingPace,
  FeedbackResult,
} from '../components/Practice/ProsodyLab/types';

export interface AIService {
  generatePracticePhrase(
    language: Language,
    difficulty: Difficulty,
    topic: Topic,
  ): Promise<PracticePhrase>;
  generateReferenceAudio(
    text: string,
    language: Language,
    pace: SpeakingPace,
  ): Promise<string | null>;
  analyzePronunciation(
    targetText: string,
    userAudioBase64: string,
    targetLanguage: string,
    audioMimeType?: string,
  ): Promise<FeedbackResult>;
}
