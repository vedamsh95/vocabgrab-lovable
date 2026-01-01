import Groq from "groq-sdk";
import type { AIService } from "./aiService";
import type { FeedbackResult, PracticePhrase, Language, Difficulty, Topic, SpeakingPace } from "../components/Practice/ProsodyLab/types";
import { sanitizeRecursive } from "../utils/sanitizer";
import { checkRateLimit } from "../utils/rateLimiter";

const RATE_LIMIT_RPM = 20; // Conservative limit (Groq free tier is ~30 RPM)
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

export class GroqService implements AIService {
    private groq: Groq;

    constructor(apiKey: string) {
        this.groq = new Groq({ apiKey, dangerouslyAllowBrowser: true });
    }

    async generatePracticePhrase(language: Language, difficulty: Difficulty, topic: Topic): Promise<PracticePhrase> {
        // Rate Limit Check
        const { allowed, waitTimeMs } = checkRateLimit('groq_generation', RATE_LIMIT_RPM, RATE_LIMIT_WINDOW);
        if (!allowed) {
            const waitSeconds = Math.ceil(waitTimeMs / 1000);
            throw new Error(`Rate limit exceeded. Please wait ${waitSeconds}s before generating more.`);
        }

        const prompt = `
          Generate a single ${difficulty} level sentence in ${language} for pronunciation practice.
          Topic: ${topic}.
          
          Constraints:
          - Output ONLY a JSON object with keys: text, difficulty, category.
          - Do not include markdown code blocks or any other text.
          - For 'Rookie', keep it very simple (3-5 words).
          - For 'Intermediate', standard sentence (8-12 words).
          - For 'Advanced', complex grammar or vocabulary (12-20 words).
          - For 'Native', use idioms, speed, or cultural references.
          - If Topic is 'Tongue Twister', generate a known tongue twister in that language.
        `;

        const completion = await this.groq.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" }
        });

        const content = completion.choices[0]?.message?.content;
        if (!content) throw new Error("No content from Groq");

        const result = this.cleanAndParseJSON(content);
        return {
            ...result,
            language
        } as PracticePhrase;
    }

    async generateReferenceAudio(_text: string, _language: Language, _pace: SpeakingPace): Promise<string | null> {
        // Groq does not officially support TTS yet. Return null to trigger Browser TTS fallback.
        console.warn("Groq does not support TTS. Using browser fallback.");
        return null;
    }

    async analyzePronunciation(targetText: string, userAudioBase64: string, targetLanguage: string): Promise<FeedbackResult> {
        // Rate Limit Check
        const { allowed, waitTimeMs } = checkRateLimit('groq_analysis', RATE_LIMIT_RPM, RATE_LIMIT_WINDOW);
        if (!allowed) {
            const waitSeconds = Math.ceil(waitTimeMs / 1000);
            throw new Error(`Rate limit exceeded. Please wait ${waitSeconds}s before analyzing.`);
        }

        // 1. Transcribe with Whisper
        const audioBlob = await fetch(`data:audio/webm;base64,${userAudioBase64}`).then(res => res.blob());
        const file = new File([audioBlob], "audio.webm", { type: "audio/webm" });

        const transcription = await this.groq.audio.transcriptions.create({
            file: file,
            model: "whisper-large-v3",
            language: this.mapLanguageCode(targetLanguage),
            response_format: "json"
        });

        const userText = transcription.text;

        // 2. Analyze with Llama
        const prompt = `
          Task: Analyze the pronunciation correctness.
          Target Text: "${targetText}"
          User Said: "${userText}"
          Language: ${targetLanguage}

          Provide a strict JSON output matching this structure:
          {
            "score": number (0-100),
            "transcription": "${userText}",
            "feedback": "string",
            "phoneticComparison": "string",
            "matched": boolean,
            "wordBreakdown": [
               { "word": "string", "score": number, "status": "correct|distorted|omitted|inserted", "ipa": "string", "targetIpa": "string", "spokenWord": "string", "suggestion": "string" }
            ]
          }
        `;

        const completion = await this.groq.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" }
        });

        const content = completion.choices[0]?.message?.content;
        if (!content) throw new Error("No analysis from Groq");

        return this.cleanAndParseJSON(content) as FeedbackResult;
    }

    private mapLanguageCode(lang: string): string {
        const map: Record<string, string> = {
            'English': 'en',
            'Spanish': 'es',
            'French': 'fr',
            'German': 'de',
            'Japanese': 'ja',
            'Hindi': 'hi'
        };
        return map[lang] || 'en';
    }

    private cleanAndParseJSON(text: string): any {
        try {
            // 1. Remove Markdown Code Blocks
            let clean = text.replace(/```json/g, '').replace(/```/g, '');

            // 2. Find first '{' and last '}' to handle introductory/conclusion text
            const firstBrace = clean.indexOf('{');
            const lastBrace = clean.lastIndexOf('}');

            if (firstBrace !== -1 && lastBrace !== -1) {
                clean = clean.substring(firstBrace, lastBrace + 1);
            }

            const parsed = JSON.parse(clean);
            return sanitizeRecursive(parsed);
        } catch (e) {
            console.error("Failed to parse JSON from Groq:", text, e);
            throw new Error("Failed to generate valid practice content from AI response.");
        }
    }
}
