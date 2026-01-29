import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { FeedbackResult, PracticePhrase, Language, Difficulty, Topic, SpeakingPace } from "../components/Practice/ProsodyLab/types";
import type { AIService } from "./aiService";
import { logAIGeneration } from "../lib/analyticsStorage";
import { calculateCost } from "../lib/pricingUtils";
import { checkRateLimit } from "../utils/rateLimiter";

const RATE_LIMIT_RPM = 15; // Conservative limit for Gemini
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

export class GeminiService implements AIService {
    private ai: GoogleGenAI;

    constructor(apiKey: string) {
        this.ai = new GoogleGenAI({ apiKey });
    }

    async generatePracticePhrase(
        language: Language = 'English',
        difficulty: Difficulty = 'Intermediate',
        topic: Topic = 'General'
    ): Promise<PracticePhrase> {
        // Rate Limit Check
        const { allowed, waitTimeMs } = checkRateLimit('gemini_generation', RATE_LIMIT_RPM, RATE_LIMIT_WINDOW);
        if (!allowed) {
            const waitSeconds = Math.ceil(waitTimeMs / 1000);
            throw new Error(`Rate limit exceeded. Please wait ${waitSeconds}s before generating more.`);
        }

        try {
            const prompt = `
            Generate a single ${difficulty} level sentence in ${language} for pronunciation practice.
            Topic: ${topic}.
            
            Constraints:
            - STRICTLY output only the sentence in ${language}. Do not include translations or English introductions.
            - For 'Rookie', keep it very simple (3-5 words).
            - For 'Intermediate', standard sentence (8-12 words).
            - For 'Advanced', complex grammar or vocabulary (12-20 words).
            - For 'Native', use idioms, speed, or cultural references.
            - If Topic is 'Tongue Twister', generate a known tongue twister in that language.
            - Ensure the text is culturally appropriate.
            `;

            let response;
            try {
                response = await this.ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                text: { type: Type.STRING },
                                difficulty: { type: Type.STRING, enum: ['Rookie', 'Intermediate', 'Advanced', 'Native'] },
                                category: { type: Type.STRING }
                            }
                        }
                    }
                });
            } catch (err) {
                console.warn("Primary Gemini model failed, retrying with backup gemini-2.5-flash-lite", err);
                response = await this.ai.models.generateContent({
                    model: "gemini-2.5-flash-lite",
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                text: { type: Type.STRING },
                                difficulty: { type: Type.STRING, enum: ['Rookie', 'Intermediate', 'Advanced', 'Native'] },
                                category: { type: Type.STRING }
                            }
                        }
                    }
                });
            }

            const text = response.text;
            if (!text) throw new Error("No text generated");

            // Log token usage for analytics
            const usageMetadata = response.usageMetadata;
            if (usageMetadata) {
                const promptTokens = usageMetadata.promptTokenCount || 0;
                const candidatesTokens = usageMetadata.candidatesTokenCount || 0;
                const totalTokens = usageMetadata.totalTokenCount || 0;
                const cost = calculateCost('gemini-2.5-flash', promptTokens, candidatesTokens);
                logAIGeneration({
                    module: 'prosody_lab',
                    action: 'generate_phrase',
                    model: 'gemini-2.5-flash',
                    promptTokens,
                    candidatesTokens,
                    totalTokens,
                    estimatedCostUSD: cost
                });
            }

            const result = JSON.parse(text);
            return {
                ...result,
                language // Attach the requested language
            } as PracticePhrase;
        } catch (error) {
            console.error("Error generating phrase:", error);
            // Fallback
            return {
                text: "The quick brown fox jumps over the lazy dog.",
                difficulty: "Intermediate",
                category: "General",
                language: "English"
            };
        }
    }

    async generateReferenceAudio(
        text: string,
        language: Language = 'English',
        pace: SpeakingPace = 'Moderate'
    ): Promise<string | null> {
        // Rate Limit Check
        const { allowed } = checkRateLimit('gemini_tts', RATE_LIMIT_RPM, RATE_LIMIT_WINDOW);
        if (!allowed) {
            // const waitSeconds = Math.ceil(waitTimeMs / 1000); // Unused
            return null; // Fail silently for TTS or return null to fallback
        }

        try {
            let styleInstruction = "";
            switch (pace) {
                case 'Slow':
                    styleInstruction = "Speak very slowly and articulate every syllable clearly";
                    break;
                case 'Moderate':
                    styleInstruction = "Speak clearly at a moderate, steady pace";
                    break;
                case 'Fast':
                    styleInstruction = "Speak at a fast, native-level conversational speed with natural flow";
                    break;
                default:
                    styleInstruction = "Speak clearly";
            }

            const ttsPrompt = `${styleInstruction} in ${language}: ${text}`;
            let base64Audio: string | undefined;

            try {
                const response = await this.ai.models.generateContent({
                    model: "gemini-2.5-flash-preview-tts",
                    contents: { parts: [{ text: ttsPrompt }] },
                    config: {
                        responseModalities: [Modality.AUDIO],
                        speechConfig: {
                            voiceConfig: {
                                prebuiltVoiceConfig: { voiceName: 'Kore' },
                            },
                        },
                    },
                });

                for (const part of response.candidates?.[0]?.content?.parts || []) {
                    if (part.inlineData?.data) {
                        base64Audio = part.inlineData.data;
                        break;
                    }
                }
            } catch (e) {
                console.warn("TTS Attempt 1 (Prompted) failed, retrying with raw text.", e);
            }

            if (!base64Audio) {
                const response = await this.ai.models.generateContent({
                    model: "gemini-2.5-flash-preview-tts",
                    contents: { parts: [{ text: text }] },
                    config: {
                        responseModalities: [Modality.AUDIO],
                        speechConfig: {
                            voiceConfig: {
                                prebuiltVoiceConfig: { voiceName: 'Kore' },
                            },
                        },
                    },
                });

                for (const part of response.candidates?.[0]?.content?.parts || []) {
                    if (part.inlineData?.data) {
                        base64Audio = part.inlineData.data;
                        break;
                    }
                }
            }

            if (!base64Audio) throw new Error("No audio generated by TTS model.");
            return base64Audio;
        } catch (error) {
            console.error("TTS Error:", error);
            // Return null to allow fallback to browser TTS if needed, or handle error upstream
            return null;
        }
    }

    async analyzePronunciation(
        targetText: string,
        userAudioBase64: string,
        targetLanguage: string = 'English'
    ): Promise<FeedbackResult> {
        // Rate Limit Check
        const { allowed, waitTimeMs } = checkRateLimit('gemini_analysis', RATE_LIMIT_RPM, RATE_LIMIT_WINDOW);
        if (!allowed) {
            const waitSeconds = Math.ceil(waitTimeMs / 1000);
            throw new Error(`Rate limit exceeded. Please wait ${waitSeconds}s before analyzing.`);
        }

        try {
            const prompt = `
            Task: Analyze the pronunciation of the user's audio against the target text: "${targetText}" (${targetLanguage}).
            
            1. Transcribe the audio exactly as spoken in ${targetLanguage} (or English if they spoke English instead).
            2. Compare the transcription to the target text word-by-word.
            3. For each word, provide:
                - A score (0-100)
                - Status (correct, distorted, omitted, inserted)
                - IPA (International Phonetic Alphabet) of EXACTLY how the USER said it.
                - Target IPA of how it SHOULD be said in standard ${targetLanguage}.
                - 'spokenWord': The actual word the user sounded like (e.g. 'sink' if target was 'think'). If they sounded correct, use the original word.
                - A brief suggestion if score < 90.
            4. Provide a global phonetic comparison specific to ${targetLanguage} phonology.
            `;

            let response;
            try {
                response = await this.ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: {
                        parts: [
                            {
                                inlineData: {
                                    mimeType: "audio/webm",
                                    data: userAudioBase64
                                }
                            },
                            { text: prompt }
                        ]
                    },
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                score: { type: Type.INTEGER },
                                transcription: { type: Type.STRING },
                                feedback: { type: Type.STRING },
                                phoneticComparison: { type: Type.STRING },
                                matched: { type: Type.BOOLEAN },
                                wordBreakdown: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            word: { type: Type.STRING },
                                            score: { type: Type.INTEGER },
                                            status: { type: Type.STRING, enum: ['correct', 'distorted', 'omitted', 'inserted'] },
                                            ipa: { type: Type.STRING },
                                            targetIpa: { type: Type.STRING },
                                            spokenWord: { type: Type.STRING },
                                            suggestion: { type: Type.STRING }
                                        }
                                    }
                                }
                            }
                        }
                    }
                });
            } catch (err) {
                console.warn("Primary Gemini model failed for analysis, retrying with backup", err);
                response = await this.ai.models.generateContent({
                    model: "gemini-2.5-flash-lite",
                    contents: {
                        parts: [
                            {
                                inlineData: {
                                    mimeType: "audio/webm",
                                    data: userAudioBase64
                                }
                            },
                            { text: prompt }
                        ]
                    },
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                score: { type: Type.INTEGER },
                                transcription: { type: Type.STRING },
                                feedback: { type: Type.STRING },
                                phoneticComparison: { type: Type.STRING },
                                matched: { type: Type.BOOLEAN },
                                wordBreakdown: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            word: { type: Type.STRING },
                                            score: { type: Type.INTEGER },
                                            status: { type: Type.STRING, enum: ['correct', 'distorted', 'omitted', 'inserted'] },
                                            ipa: { type: Type.STRING },
                                            targetIpa: { type: Type.STRING },
                                            spokenWord: { type: Type.STRING },
                                            suggestion: { type: Type.STRING }
                                        }
                                    }
                                }
                            }
                        }
                    }
                });
            }

            const resultText = response.text;
            if (!resultText) throw new Error("No analysis received");

            // Log token usage for analytics
            const usageMetadata = response.usageMetadata;
            if (usageMetadata) {
                const promptTokens = usageMetadata.promptTokenCount || 0;
                const candidatesTokens = usageMetadata.candidatesTokenCount || 0;
                const totalTokens = usageMetadata.totalTokenCount || 0;
                const cost = calculateCost('gemini-2.5-flash', promptTokens, candidatesTokens);
                logAIGeneration({
                    module: 'prosody_lab',
                    action: 'analyze_pronunciation',
                    model: 'gemini-2.5-flash',
                    promptTokens,
                    candidatesTokens,
                    totalTokens,
                    estimatedCostUSD: cost
                });
            }

            return JSON.parse(resultText) as FeedbackResult;
        } catch (error) {
            console.error("Analysis Error:", error);
            throw error;
        }
    }


    async generateInfographicContent(
        items: { term: string; definition: string; }[],
        title: string
    ): Promise<any> {
        // Rate Limit Check
        const { allowed, waitTimeMs } = checkRateLimit('gemini_generation', RATE_LIMIT_RPM, RATE_LIMIT_WINDOW);
        if (!allowed) {
            const waitSeconds = Math.ceil(waitTimeMs / 1000);
            throw new Error(`Rate limit exceeded. Please wait ${waitSeconds}s.`);
        }

        try {
            const itemsList = items.map(i => `${i.term}: ${i.definition}`).join('\n');
            const prompt = `
            Act as an expert graphic designer and educator.
            I have a vocabulary list titled "${title}".
            
            Task: Transform this list into a structured "Visual Cheat Sheet" JSON for an infographic.
            
            Content to Process:
            ${itemsList}
            
            Requirements:
            1. **Theme**: Choose a color theme (blue, purple, emerald, amber) based on the content vibe.
            2. **Subtitle**: A catchy 3-5 word subtitle.
            3. **Pro Tip**: A short, high-value learning tip related to this topic (max 15 words).
            4. **Highlights**: Select the top 4-6 most important or interesting items to feature.
            5. **Icon**: Suggest a Lucide icon name (e.g., 'Brain', 'Zap', 'Globe') for the header.
            6. **Structure**: Keep definitions concise (max 6 words).
            7. **Details**: For each item, provide:
                - 'exampleSentence': A short, natural sentence using the term (italicized).
                - 'contextNotes': A brief note on nuance, formality, or origin (max 5 words).
            Output JSON Schema:
            {
                "theme": "string",
                "subtitle": "string",
                "icon": "string",
                "proTip": "string",
                "mainList": [
                    { 
                        "term": "string", 
                        "definition": "string", 
                        "tag": "string",
                        "exampleSentence": "string",
                        "contextNotes": "string"
                    }
                ],
                "footerQuote": "string"
            }
            `;

            let response;
            try {
                response = await this.ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                theme: { type: Type.STRING },
                                subtitle: { type: Type.STRING },
                                icon: { type: Type.STRING },
                                proTip: { type: Type.STRING },
                                mainList: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            term: { type: Type.STRING },
                                            definition: { type: Type.STRING },
                                            tag: { type: Type.STRING },
                                            exampleSentence: { type: Type.STRING },
                                            contextNotes: { type: Type.STRING }
                                        }
                                    }
                                },
                                footerQuote: { type: Type.STRING }
                            }
                        }
                    }
                });
            } catch (err) {
                console.warn("Primary model failed for infographic, retrying with backup", err);
                response = await this.ai.models.generateContent({
                    model: "gemini-2.5-flash-lite",
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                theme: { type: Type.STRING },
                                subtitle: { type: Type.STRING },
                                icon: { type: Type.STRING },
                                proTip: { type: Type.STRING },
                                mainList: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            term: { type: Type.STRING },
                                            definition: { type: Type.STRING },
                                            tag: { type: Type.STRING },
                                            exampleSentence: { type: Type.STRING },
                                            contextNotes: { type: Type.STRING }
                                        }
                                    }
                                },
                                footerQuote: { type: Type.STRING }
                            }
                        }
                    }
                });
            }

            const text = response.text;
            if (!text) throw new Error("No infographic content generated");

            // Log usage
            if (response.usageMetadata) {
                const cost = calculateCost('gemini-2.5-flash', response.usageMetadata.promptTokenCount || 0, response.usageMetadata.candidatesTokenCount || 0);
                logAIGeneration({
                    module: 'library',
                    action: 'generate_infographic',
                    model: 'gemini-2.5-flash',
                    promptTokens: response.usageMetadata.promptTokenCount || 0,
                    candidatesTokens: response.usageMetadata.candidatesTokenCount || 0,
                    totalTokens: response.usageMetadata.totalTokenCount || 0,
                    estimatedCostUSD: cost
                });
            }

            return JSON.parse(text);
        } catch (error) {
            console.error("Infographic Gen Error:", error);
            throw error;
        }
    }
}
