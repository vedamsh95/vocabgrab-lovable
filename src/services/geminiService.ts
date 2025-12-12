import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { FeedbackResult, PracticePhrase, Language, Difficulty, Topic, SpeakingPace } from "../components/Practice/ProsodyLab/types";

// Prefer env var, fallback to null (user must ensure key is present)
const apiKey = import.meta.env.VITE_GOOGLE_API_KEY || localStorage.getItem('gemini_api_key') || "";

const ai = new GoogleGenAI({ apiKey: apiKey });

// 1. Generate a practice phrase
export const generatePracticePhrase = async (
    language: Language = 'English',
    difficulty: Difficulty = 'Intermediate',
    topic: Topic = 'General'
): Promise<PracticePhrase> => {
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

        const response = await ai.models.generateContent({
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

        const text = response.text;
        if (!text) throw new Error("No text generated");
        const result = JSON.parse(text);
        return {
            ...result,
            language // Attach the requested language
        } as PracticePhrase;
    } catch (error) {
        console.error("Error generating phrase:", error);
        // Fallback if generation fails
        return {
            text: "The quick brown fox jumps over the lazy dog.",
            difficulty: "Intermediate",
            category: "General",
            language: "English"
        };
    }
};

// 2. Generate TTS Audio (Reference)
export const generateReferenceAudio = async (
    text: string,
    language: Language = 'English',
    pace: SpeakingPace = 'Moderate'
): Promise<string> => {
    try {
        // Determine instruction based on pace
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

        // Attempt 1: Contextual prompt for accent and speed
        const ttsPrompt = `${styleInstruction} in ${language}: ${text}`;
        let base64Audio: string | undefined;

        try {
            const response = await ai.models.generateContent({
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

            // Iterate to find audio part
            for (const part of response.candidates?.[0]?.content?.parts || []) {
                if (part.inlineData?.data) {
                    base64Audio = part.inlineData.data;
                    break;
                }
            }
        } catch (e) {
            console.warn("TTS Attempt 1 (Prompted) failed, retrying with raw text.", e);
        }

        // Attempt 2: Fallback to raw text if no audio generated
        // This solves issues where the prompt "Speak in X..." triggers a safety block or refusal.
        if (!base64Audio) {
            console.log("Fallback: Generating TTS with raw text only.");
            const response = await ai.models.generateContent({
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

        if (!base64Audio) {
            throw new Error("No audio generated by TTS model after retries.");
        }

        return base64Audio;
    } catch (error) {
        console.error("TTS Error:", error);
        throw error;
    }
};

// 3. Transcribe User Audio and Provide Feedback
export const analyzePronunciation = async (
    targetText: string,
    userAudioBase64: string,
    targetLanguage: string = 'English',
    mimeType: string = 'audio/webm'
): Promise<FeedbackResult> => {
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

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: mimeType,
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
                                    ipa: { type: Type.STRING, description: "IPA of user pronunciation" },
                                    targetIpa: { type: Type.STRING, description: "Correct IPA for the word" },
                                    spokenWord: { type: Type.STRING, description: "Text representation of what user actually said for TTS" },
                                    suggestion: { type: Type.STRING }
                                }
                            }
                        }
                    }
                }
            }
        });

        const resultText = response.text;
        if (!resultText) throw new Error("No analysis received");
        return JSON.parse(resultText) as FeedbackResult;

    } catch (error) {
        console.error("Analysis Error:", error);
        throw error;
    }
};
