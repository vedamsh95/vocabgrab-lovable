
import { createCorsHeaders } from "../_shared/cors.ts";
import { GoogleGenerativeAI } from "npm:@google/generative-ai";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { SYSTEM_PROMPT_GENERATE_STANDARD_SCENARIO, SYSTEM_PROMPT_GENERATE_STRESS_SCENARIO, SYSTEM_PROMPT_GENERATE_SOCIAL_SIM_SCENARIO } from "./prompts.ts";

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

    const { type, mode, targetLanguage, nativeLanguage, intensity, theme, archetype, difficulty, socialContext } = await req.json();

    // 2. SECURITY: Rate Limiting / Usage Quotas (Basic Check)
    // TODO: Check `usage_quotas` table if strict limits are needed.

    // 3. AI GENERATION
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-exp",
      generationConfig: { responseMimeType: "application/json" }
    });

    let systemPrompt = "";
    let userPrompt = "";

    if (type === 'scenario') {
      const difficultyLabel = difficulty || 'Intermediate';
      const intensityScore = intensity || 5;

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
          userPrompt = `Generate a Social Simulator Scenario. Target: ${targetLanguage}, Archetype: ${archetype}, Intensity: ${intensityScore}/10`;
          break;
        default:
          userPrompt = `Generate a language learning scenario for ${targetLanguage}.`;
      }
    }

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      systemInstruction: { role: "system", parts: [{ text: systemPrompt }] }
    });

    return new Response(result.response.text(), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: error.message.includes("Unauthorized") ? 401 : 500,
    });
  }
});
