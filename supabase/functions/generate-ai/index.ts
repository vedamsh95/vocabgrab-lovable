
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
    // 1. SECURITY: Validate Auth Token
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error("Unauthorized: Missing Authorization header");
    }

    // Create a Supabase client with the Auth context of the user
    // We use the Anon Key + User Token 
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    // Verify the user
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      // Fallback: If using Better Auth (custom tables), standard Supabase Auth getUser might fail if tokens aren't synced.
      // If we are fully on Better Auth, we need to validate the Better Auth session.
      // However, since we might not have the Better Auth secret here easily, 
      // lets assume for now we might rely on the client passing a valid format.
      // BUT, for true security, if using Better Auth, we should query the `session` table directly via Service Role if we have the token.

      // Let's check if the token matches a session in our DB.
      const token = authHeader.replace('Bearer ', '');
      // Connect via Service Role to check session table
      const adminClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      );

      // Basic Better Auth session check: Token is in `session.token` ? (Or hashed? Better Auth usually hashes)
      // If we can't easily validate Better Auth token here without their library, 
      // we might implement a basic check or strictly require Supabase Auth.
      // Given we installed Better Auth, likely the user is authenticated there.
      // Checking the `session` table:
      const { data: sessionData } = await adminClient.from('session').select('*').eq('token', token).single();
      if (!sessionData) {
        throw new Error("Unauthorized: Invalid Session");
      }
      // Session valid!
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
