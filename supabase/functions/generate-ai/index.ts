
import { createCorsHeaders } from "../_shared/cors.ts";
import { GoogleGenerativeAI } from "npm:@google/generative-ai";
import { createClient } from "jsr:@supabase/supabase-js@2";
import {
  SYSTEM_PROMPT_VOCAB,
  SYSTEM_PROMPT_READING,
  SYSTEM_PROMPT_CHEAT_CODES,
  SYSTEM_PROMPT_BLUEPRINTS,
  SYSTEM_PROMPT_MULTIMODAL_CONTEXT,
  SYSTEM_PROMPT_GENERATE_STANDARD_SCENARIO,
  SYSTEM_PROMPT_GENERATE_STRESS_SCENARIO,
  SYSTEM_PROMPT_GENERATE_SOCIAL_SIM_SCENARIO,
  SYSTEM_PROMPT_TACTICAL_GAUNTLET
} from "./prompts.ts";

Deno.serve(async (req) => {
  const corsHeaders = createCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 1. SECURITY: Validate Supabase Auth JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error("Unauthorized: Missing Authorization header");
    }

    // Create a Supabase client with the user's JWT
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    // Verify the user via Supabase Auth
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      throw new Error("Unauthorized: Invalid token");
    }

    const body = await req.json();
    const { type, mode, targetLanguage, nativeLanguage, intensity, theme, archetype, difficulty, socialContext, topic, imageData, audioData, text: inputText, pace, items, title, phase, scenarioContext, history, lastChoice } = body;

    // 2. Get model from app_config
    // Updated to gemini-2.5-flash on 2025-01-27
    let modelName = "gemini-2.5-flash"; // Default fallback
    try {
      const { data: configRow } = await supabaseClient
        .from('app_config')
        .select('value')
        .eq('key', 'gemini_model')
        .single();

      if (configRow?.value?.default) {
        modelName = configRow.value.default;
      }
    } catch (e) {
      console.warn("Could not fetch model config, using default:", e);
    }

    // 3. AI GENERATION
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY");

    const genAI = new GoogleGenerativeAI(apiKey);

    // SPECIAL HANDLING: PROSODY TTS (Returns Audio)
    if (type === 'prosody_tts') {
      const styleInstruction = pace === 'Slow' ? "Speak very slowly and articulate every syllable clearly" :
        pace === 'Fast' ? "Speak at a fast, native-level conversational speed" :
          "Speak clearly at a moderate, steady pace";

      const ttsPrompt = `${styleInstruction} in ${targetLanguage || 'English'}: ${inputText}`;

      const ttsModel = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash', // Ensure we use a model supporting Audio gen
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          }
        }
      });

      const result = await ttsModel.generateContent({
        contents: [{ role: "user", parts: [{ text: ttsPrompt }] }] // Note: GoogleGenerativeAI SDK case sensitivity might vary, using standard structure
      });

      // Extract audio data
      // SDK typically returns result.response ... parts[0].inlineData.data
      const audioData = result.response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!audioData) throw new Error("No audio data generated");

      return new Response(JSON.stringify({ audioContent: audioData }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // STANDARD TEXT/JSON GENERATION
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: { responseMimeType: "application/json" }
    });

    let systemPrompt = "";
    let userPrompt = "";
    const difficultyLabel = difficulty || 'Intermediate';
    const intensityScore = intensity || 5;

    // Handle different content types
    switch (type) {
      case 'vocab':
        systemPrompt = SYSTEM_PROMPT_VOCAB;
        userPrompt = `Generate vocabulary content. Target Language: ${targetLanguage}, Native Language: ${nativeLanguage}, Topic: ${topic || theme || 'General vocabulary'}, Difficulty: ${difficultyLabel}`;
        if (imageData) {
          systemPrompt = SYSTEM_PROMPT_MULTIMODAL_CONTEXT + "\n\n" + systemPrompt;
        }
        break;

      case 'reading':
        systemPrompt = SYSTEM_PROMPT_READING;
        userPrompt = `Generate a reading passage. Target Language: ${targetLanguage}, Native Language: ${nativeLanguage}, Topic: ${topic || theme || 'Daily life'}, Difficulty: ${difficultyLabel}`;
        if (imageData) {
          systemPrompt = SYSTEM_PROMPT_MULTIMODAL_CONTEXT + "\n\n" + systemPrompt;
        }
        break;

      case 'cheat_codes':
        systemPrompt = SYSTEM_PROMPT_CHEAT_CODES;
        userPrompt = `Generate a Cheat Code module. Target Language: ${targetLanguage}, Native Language: ${nativeLanguage}, Topic: ${topic || theme || 'Common grammar patterns'}, Difficulty: ${difficultyLabel}`;
        break;

      case 'blueprints':
        systemPrompt = SYSTEM_PROMPT_BLUEPRINTS;
        userPrompt = `Generate a Blueprint (immersive scenario lesson). Target Language: ${targetLanguage}, Native Language: ${nativeLanguage}, Scenario: ${topic || theme || 'Restaurant ordering'}, Difficulty: ${difficultyLabel}`;
        break;

      case 'scenario':
        switch (mode) {
          case 'standard':
            systemPrompt = SYSTEM_PROMPT_GENERATE_STANDARD_SCENARIO;
            userPrompt = `Generate a Standard Roleplay Scenario. Target: ${targetLanguage}, Native: ${nativeLanguage}, Level: ${difficultyLabel}, Topic: ${theme || 'General'}, Intensity: ${intensityScore}/10`;
            break;
          case 'stress':
            systemPrompt = SYSTEM_PROMPT_GENERATE_STRESS_SCENARIO;
            userPrompt = `Generate a Stress Scenario. Target: ${targetLanguage}, Native: ${nativeLanguage}, Intensity: ${intensityScore}/10`;
            break;
          case 'social_sim':
            systemPrompt = SYSTEM_PROMPT_GENERATE_SOCIAL_SIM_SCENARIO;
            userPrompt = `Generate a Social Simulator Scenario. Target: ${targetLanguage}, Archetype: ${archetype}, Intensity: ${intensityScore}/10, Social Context: ${socialContext || 'general'}`;
            break;
          default:
            userPrompt = `Generate a language learning scenario for ${targetLanguage}.`;
        }
        break;

      case 'prosody_phrase':
        systemPrompt = `You are a language coach. Generate a single ${difficultyLabel} level sentence in ${targetLanguage} for pronunciation practice. Topic: ${topic || 'General'}. Output JSON: { "text": "Sentence", "difficulty": "${difficultyLabel}", "category": "${topic}" }. Constraints: Cultural context, natural phrasing.`;
        userPrompt = `Generate phrase for ${targetLanguage}.`;
        break;

      case 'prosody_analysis':
        systemPrompt = `You are an expert pronunciation analysis AI. You will receive:
1. Target text that the user was supposed to say
2. Audio recording of the user's attempt

Your task is to analyze the pronunciation quality and return a detailed JSON report.

OUTPUT JSON SCHEMA (follow exactly):
{
  "score": <number 0-100, overall pronunciation quality>,
  "transcription": "<string: what you actually heard the user say>",
  "feedback": "<string: 2-3 sentences of constructive feedback on their overall pronunciation>",
  "phoneticComparison": "<string: brief IPA comparison of expected vs heard, e.g. 'Expected: /həˈloʊ/ Heard: /hɛˈloʊ/'>",
  "matched": <boolean: true if pronunciation was acceptable (score >= 70)>,
  "wordBreakdown": [
    {
      "word": "<target word>",
      "score": <number 0-100>,
      "status": "<'correct' | 'distorted' | 'omitted' | 'inserted'>",
      "ipa": "<IPA of what user said>",
      "targetIpa": "<IPA of correct pronunciation>",
      "spokenWord": "<what user actually said if different from target>",
      "suggestion": "<specific tip to improve this word, or null if correct>"
    }
  ]
}

ANALYSIS GUIDELINES:
- Listen carefully to the audio and transcribe what you actually hear
- Compare each word against the target text
- Score based on: clarity, stress patterns, vowel/consonant accuracy, rhythm
- Mark words as:
  - "correct": Clearly pronounced correctly
  - "distorted": Recognizable but with pronunciation errors  
  - "omitted": Word was skipped/missing
  - "inserted": Extra word not in target
- Provide actionable, encouraging feedback
- Be generous but honest - this is for language learners`;
        userPrompt = `Analyze the pronunciation of this audio recording.
Target text (${targetLanguage}): "${inputText}"

Provide your analysis in the JSON schema described above.`;
        break;

      case 'infographic':
        {
          const itemsList = (items || []).map((i: any) => `${i.term || 'Term'}: ${i.definition || 'Def'}`).join('\n');
          systemPrompt = `
            Act as an expert graphic designer and educator.
            I have a vocabulary list titled "${title || 'Vocabulary'}".
            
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
          userPrompt = `Generate infographic content for ${title}.`;
        }
        break;

      case 'tactical_gauntlet':
        systemPrompt = SYSTEM_PROMPT_TACTICAL_GAUNTLET;
        userPrompt = `
                CURRENT TASK:
                Target Language: ${targetLanguage}
                Native Language: ${nativeLanguage}
                Current Phase: ${phase || 'HOOK'}
                
                SCENARIO CONTEXT:
                ${JSON.stringify(scenarioContext || {}, null, 2)}

                CONVERSATION HISTORY:
                ${(history || []).map((h: any) => `[Phase: ${h.phase}] AI: "${h.ai_dialogue}" | User Choice: "${h.selected_option_id}"`).join('\n')}

                PREVIOUS USER CHOICE (Trigger for this phase):
                ${lastChoice ? JSON.stringify(lastChoice) : "None (Start of interaction)"}
            `;
        break;

      default:
        throw new Error(`Unknown content type: ${type}. Supported types: vocab, reading, cheat_codes, blueprints, scenario, prosody_phrase, prosody_tts, prosody_analysis`);
    }

    // Build content parts (handle multimodal if image provided)
    const contentParts: any[] = [{ text: userPrompt }];

    // Handle Image Data (Base64)
    if (imageData) {
      contentParts.unshift({
        inlineData: {
          mimeType: "image/jpeg",
          data: imageData
        }
      });
    }

    // Handle Audio Data (Base64) - For Prosody Analysis
    if (audioData) {
      contentParts.unshift({
        inlineData: {
          mimeType: "audio/webm",
          data: audioData
        }
      });
    }

    const result = await model.generateContent({
      contents: [{ role: "user", parts: contentParts }],
      systemInstruction: { role: "system", parts: [{ text: systemPrompt }] }
    });

    return new Response(result.response.text(), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Generation error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: error.message.includes("Unauthorized") ? 401 : 500,
    });
  }
});
