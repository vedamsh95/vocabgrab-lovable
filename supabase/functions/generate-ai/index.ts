// @ts-nocheck
/// <reference lib="deno.ns" />
import { createCorsHeaders } from "../_shared/cors.ts";
import { GoogleGenerativeAI } from "npm:@google/generative-ai";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { createProvider } from "./providers/index.ts";
import type { ProviderConfig } from "./providers/types.ts";
import {
  SYSTEM_PROMPT_VOCAB,
  SYSTEM_PROMPT_READING_V2,
  SYSTEM_PROMPT_CHEAT_CODES_PHASE_1_STRUCTURAL,
  SYSTEM_PROMPT_CHEAT_CODES_PHASE_2_CONCEPTS,
  SYSTEM_PROMPT_CHEAT_CODES_PHASE_2_DRILLS,
  SYSTEM_PROMPT_CHEAT_CODES_PHASE_3_ASSEMBLY,
  SYSTEM_PROMPT_CHEAT_CODES_PHASE_4_PRODUCTION,
  SYSTEM_PROMPT_BLUEPRINT_INIT,
  SYSTEM_PROMPT_BLUEPRINT_SWAP,
  SYSTEM_PROMPT_BLUEPRINT_PHASES,
  SYSTEM_PROMPT_BLUEPRINT_QUESTION,
  SYSTEM_PROMPT_MULTIMODAL_CONTEXT,
  SYSTEM_PROMPT_GENERATE_STANDARD_SCENARIO,
  SYSTEM_PROMPT_GENERATE_STRESS_SCENARIO,
  SYSTEM_PROMPT_GENERATE_SOCIAL_SIM_SCENARIO,
  SYSTEM_PROMPT_TACTICAL_GAUNTLET,
  SYSTEM_PROMPT_ROLEPLAY_STRESS,
  SYSTEM_PROMPT_ROLEPLAY_ANALYSIS,
  SYSTEM_PROMPT_SOCIAL_SIMULATOR,
  SYSTEM_PROMPT_BEHAVIORAL_FORENSICS,
  CEFR_LEVELS,
  SYSTEM_PROMPT_CHEATCODE_GRADE,
  CEFR_ADAPTATION_NOTES,
  SYSTEM_PROMPT_RELATED_SETS
} from "./prompts.ts";

const GRAMMAR_RULES: Record<string, string> = {
  "German": `
- NOUNS: 8 forms (Labels: 'Singular Nominativ', 'Singular Akkusativ', 'Singular Dativ', 'Singular Genitiv', 'Plural Nominativ', 'Plural Akkusativ', 'Plural Dativ', 'Plural Genitiv'). Include articles.
- VERBS: 11 forms (Labels: 'Präsens ich', 'Präsens du', 'Präsens er/sie/es', 'Präsens wir', 'Präsens ihr', 'Präsens sie/Sie', 'Präteritum ich', 'Perfekt ich', 'Konjunktiv II ich', 'Imperativ du', 'Infinitiv'). 
- ADJECTIVES: 3 forms (Labels: 'Positiv', 'Komparativ', 'Superlativ').
- MANDATORY: Include native translations for EVERY form.`,
  
  "Japanese": `
- VERBS: 10 forms (Labels: 'Dictionary Form', 'Masu Form (Polite)', 'Nai Form (Negative)', 'Te Form (Connective)', 'Ta Form (Past)', 'Potential', 'Passive', 'Causative', 'Volitional', 'Conditional (ba)').
- ADJECTIVES: 4 forms (Labels: 'Present Affirmative', 'Present Negative', 'Past Affirmative', 'Past Negative').
- MANDATORY: Include native translations for EVERY form.`,

  "Spanish": `
- VERBS: 12 forms (Focus on: Presente (6 persons), Pretérito Indefinido, Pretérito Imperfecto, Futuro Simple, Subjuntivo Presente, Gerundio, Participio, Infinitivo).
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Masc. Sing.', 'Fem. Sing.', 'Masc. Plur.', 'Fem. Plur.').
- MANDATORY: Include native translations for EVERY form.`,

  "French": `
- VERBS: 12 forms (Focus on: Présent (6 persons), Passé Composé, Imparfait, Futur Simple, Subjonctif Présent, Participe Présent, Participe Passé, Infinitif).
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Masc. Sing.', 'Fem. Sing.', 'Masc. Plur.', 'Fem. Plur.').
- MANDATORY: Include native translations for EVERY form.`,

  "Italian": `
- VERBS: 12 forms (Focus on: Presente (6 persons), Passato Prossimo, Imperfetto, Futuro, Congiuntivo Presente, Gerundio, Participio Passato, Infinito).
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Masc. Sing.', 'Fem. Sing.', 'Masc. Plur.', 'Fem. Plur.').
- MANDATORY: Include native translations for EVERY form.`,

  "Portuguese": `
- VERBS: 12 forms (Focus on: Presente (6 persons), Pretérito Perfeito, Pretérito Imperfeito, Futuro, Subjuntivo Presente, Gerúndio, Particípio, Infinitivo).
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Masc. Sing.', 'Fem. Sing.', 'Masc. Plur.', 'Fem. Plur.').
- MANDATORY: Include native translations for EVERY form.`,

  "Chinese": `
- NOUNS: 3 forms (Labels: 'Simplified Char', 'Traditional Char', 'Measure Word').
- VERBS: 3 forms (Contexts: 'Perfective (le)', 'Progressive (zhe/zai)', 'Experiential (guo)').
- MANDATORY: Include native translations for EVERY form.`,

  "Russian": `
- NOUNS: 12 forms (Labels: Nom/Acc/Gen/Dat/Ins/Pre x Sing/Plur).
- VERBS: Provide the Aspectual Pair (Imperfective/Perfective) as base. Then 4 Past forms (M/F/N/Plural) and 6 Present/Future forms (Я/Ты/Он/Она/Оно/Мы/Вы/Они) + Imperative.
- MANDATORY: Include native translations for EVERY form.`,

  "Korean": `
- VERBS/ADJECTIVES: 7 forms (Labels: 'Dictionary Form', 'Informal Low (Banmal)', 'Informal High (Polite)', 'Formal High (Deferential)', 'Past Tense (Polite)', 'Future/Presumptive', 'Honorific Infix').
- NOUNS: 4 forms (Labels: 'Base Word', 'Topic (-eun/neun)', 'Subject (-i/ga)', 'Object (-eul/reul)').
- MANDATORY: Include native translations for EVERY form.`,

  "Hindi": `
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Direct Singular', 'Direct Plural', 'Oblique Singular', 'Oblique Plural').
- VERBS: 8 forms (Labels: 'Infinitive', 'Habitual (Masc)', 'Habitual (Fem)', 'Perfective (Masc)', 'Perfective (Fem)', 'Future', 'Subjunctive', 'Imperative (Respectful)').
- MANDATORY: Include native translations for EVERY form.`,

  "Telugu": `
- NOUNS: 5 forms (Labels: 'Nominative', 'Accusative', 'Dative', 'Genitive/Oblique', 'Locative/Instrumental').
- VERBS: 8 forms (Labels: 'Infinitive', 'Present Continuous (Masc)', 'Present Continuous (Fem)', 'Past Tense (Masc)', 'Past Tense (Fem)', 'Future/Habitual', 'Negative Conjugation', 'Verbal Adjective').
- MANDATORY: Include native translations for EVERY form.`
};

Deno.serve(async (req: Request) => {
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
    const { type, mode, targetLanguage, nativeLanguage, intensity, theme, archetype, difficulty, socialContext, topic, imageData, audioData, audioMimeType, text: inputText, pace, items, title, phase, scenarioContext, history, lastChoice, userMessage, scenario, registerLevel, stressContext, userPersona, socialDifficulty, interruptMode, stakes, cefrLevel, genre, readingTheme, readingMode, learningObjective, archetypeId, archetypeContext, subType, userAttempt, customDescription, situationDescription, expectedPhrase, context, grammarTool, attemptNumber, excludedWordsText } = body;

    // 2. USAGE LIMIT CHECK (Added Phase 4)
    let featureName = 'ai_generations'; // Default
    let skipUsageCheck = false;
    switch (type) {
      case 'vocab':
      case 'reading':
      case 'cheat_codes':
      case 'cheat_codes_phase1':
      case 'blueprint_init':
      case 'infographic':
      case 'question_evaluator':
        featureName = 'ai_generations';
        break;
      case 'find_related_sets':
      case 'blueprint_archetype':
      case 'blueprint_swap':
      case 'blueprint_question':
      case 'tactical_gauntlet':
      case 'cheat_codes_phase2':
      case 'cheat_codes_phase2_drills':
      case 'cheat_codes_phase3':
      case 'cheat_codes_phase4':
      case 'cheatcode_grade':
        skipUsageCheck = true;
        break;
      case 'scenario':
        featureName = 'roleplay_scenarios';
        break;
      case 'roleplay_chat':
        featureName = 'roleplay_turns';
        break;
      case 'roleplay_forensics':
      case 'roleplay_analysis':
        featureName = 'forensic_reports';
        break;
      case 'prosody_phrase':
      case 'prosody_tts':
        featureName = 'prosody_generations';
        break;
      case 'prosody_analysis':
        featureName = 'prosody_analysis';
        break;
      default:
        featureName = 'ai_generations'; // Fallback
    }

    if (!skipUsageCheck) {
      const { error: limitError } = await supabaseClient.rpc('check_and_increment_usage', {
        feature_name: featureName,
        increment_amount: 1
      });

      if (limitError) {
        throw new Error(`Usage Limit Reached: ${limitError.message}`);
      }
    }

    // 3. Get LLM provider from app_config
    let providerName = "gemini";
    let modelName = "gemini-2.5-flash-lite";
    console.log("[DEBUG] Fetching app_config/llm_provider...");
    try {
      const { data: configRow } = await supabaseClient
        .from('app_config')
        .select('value')
        .eq('key', 'llm_provider')
        .single();
      
      console.log("[DEBUG] Config row found:", !!configRow);

      if (configRow?.value) {
        const config = configRow.value as ProviderConfig;
        const effectiveProvider = config.active_provider || 'gemini';

        // Scope check: if "admin_only", only admins get the test provider
        if (config.scope === 'admin_only') {
          console.log("[DEBUG] Scope is admin_only, checking profile...");
          const { data: profile } = await supabaseClient
            .from('profiles')
            .select('is_admin')
            .eq('id', user.id)
            .single();
          console.log("[DEBUG] Profile lookup result:", profile?.is_admin);
          if (profile?.is_admin) {
            providerName = effectiveProvider;
          } else {
            providerName = 'gemini';
          }
        } else {
          providerName = effectiveProvider;
        }

        const providerEntry = config.providers?.[providerName];
        if (providerEntry?.model) {
          modelName = providerEntry.model;
        }
      }
    } catch (e) {
      console.warn("[DEBUG] Could not fetch LLM provider config:", e);
    }

    if (type === 'prosody_analysis') {
      providerName = 'gemini'; // Prosody analysis requires Gemini multimodal
      modelName = 'gemini-2.5-flash';
    }

    console.log(`[LLM] Using provider: ${providerName}, model: ${modelName}`);

    // 3. AI GENERATION — Initialize Gemini SDK (needed for TTS + prosody_analysis)
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;



    // SPECIAL HANDLING FOR TTS
    if (type === 'prosody_tts') {
      const styleInstruction = pace === 'Slow' ? "Speak very slowly and articulate every syllable clearly" :
        pace === 'Fast' ? "Speak at a fast, native-level conversational speed" :
          "Speak clearly at a moderate, steady pace";

      const ttsPrompt = `${styleInstruction} in ${targetLanguage || 'English'}: ${inputText}`;

      const ttsModels = ["gemini-2.5-flash-preview-tts", "gemini-2.0-flash-exp"];
      let response: any = null;
      let ttsErr: unknown = null;

      for (const ttsModelName of ttsModels) {
        try {
          const ttsModel = genAI.getGenerativeModel({
            model: ttsModelName,
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              }
            } as any
          });

          const result = await ttsModel.generateContent({
            contents: [{ role: 'user', parts: [{ text: ttsPrompt }] }]
          });
          response = await result.response;
          if (response) break;
        } catch (err) {
          ttsErr = err;
          console.warn(`TTS model ${ttsModelName} failed`, err);
        }
      }

      if (!response) {
        throw new Error(`No TTS response from Gemini. ${(ttsErr as Error)?.message || ''}`.trim());
      }

      // Extract audio
      // The SDK usually returns it in parts
      let base64Audio = null;
      if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
            base64Audio = part.inlineData.data;
            break;
          }
        }
      }

      if (!base64Audio) {
        throw new Error("No audio generated");
      }

      return new Response(JSON.stringify({ audioContent: base64Audio }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // STANDARD TEXT/JSON GENERATION — use provider abstraction
    const llmProvider = createProvider(providerName, modelName);

    let systemPrompt = "";
    let userPrompt = "";
    const cefrLabel = cefrLevel || (['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(difficulty) ? difficulty : 'B1');
    const difficultyLabel = difficulty || 'Intermediate';
    const intensityScore = intensity || 5;
    const stakesLabel = stakes || 'Medium';

    // Handle different content types
    switch (type) {
      case 'find_related_sets':
        {
          systemPrompt = SYSTEM_PROMPT_RELATED_SETS;
          userPrompt = `New Topic: ${topic}\n\nExisting Sets:\n${JSON.stringify(body.existingSets, null, 2)}`;
        }
        break;

      case 'vocab':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          
          // Select Grammar Rules based on target language
          const selectedRules = GRAMMAR_RULES[targetLanguage] || `
- Provide a similarly comprehensive list of the 5-10 most important grammatical forms for the detected language and Part of Speech (POS). Look for primary conjugations, case endings, or gender variations that are essential for a student.
`;
          systemPrompt = SYSTEM_PROMPT_VOCAB
            .replace(/\${targetLevel}/g, cefrLabel)
            .replace(/\${grammarRules}/g, selectedRules);
          
          console.log(`[DEDUP-SERVER] excludedWordsText received: ${excludedWordsText ? 'YES (' + excludedWordsText.length + ' chars)' : 'NO (undefined/null)'}`);
          
          let dedupUserPromptBlock = '';
          if (excludedWordsText) {
            // PREPEND to system prompt (top priority position — avoids "lost in the middle")
            const dedupBlock = `
## HIGHEST PRIORITY CONSTRAINT — BANNED WORDS
You MUST NOT use any of the following ${targetLanguage} words in your "word" field. These are BANNED. If you include even ONE of these words, your output is INVALID.

BANNED WORD LIST:
${excludedWordsText}
---END BANNED LIST---

Generate ONLY new, different ${targetLanguage} vocabulary that does NOT appear above. Think of synonyms, related but distinct concepts, sub-categories, and deeper vocabulary on the same topic.

`;
            systemPrompt = dedupBlock + systemPrompt;
            
            // ALSO repeat in user prompt for sandwich effect
            dedupUserPromptBlock = `\nBANNED WORDS REMINDER: Do NOT generate any word from this list: ${excludedWordsText.replace(/\n/g, ' ')}`;
            
            console.log(`[DEDUP-SERVER] Exclusion list PREPENDED to system prompt + added to user prompt. First 200 chars: ${excludedWordsText.substring(0, 200)}`);
          } else {
            console.log(`[DEDUP-SERVER] WARNING: No exclusion list received! Generating without dedup protection.`);
          }

          userPrompt = `Generate vocabulary content. 
Target Language: ${targetLanguage}, 
Native Language: ${nativeLanguage}, 
Topic: ${topic || theme || 'General vocabulary'}, 
CEFR Level: ${cefrLabel} (${levelMeta.name}), 
Difficulty: ${difficultyLabel}
IMPORTANT: Keep example sentences at approximately ${levelMeta.sentenceLength}.${dedupUserPromptBlock}`;
        }
        if (imageData) {
          systemPrompt = SYSTEM_PROMPT_MULTIMODAL_CONTEXT + "\n\n" + systemPrompt;
        }
        break;

      case 'reading':
        systemPrompt = SYSTEM_PROMPT_READING_V2;
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          const sentenceRange = levelMeta.sentenceCount;
          const wordsPerSentence = levelMeta.sentenceLength;

          userPrompt = `Generate a reading passage.
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
Topic: ${topic || theme || 'Daily life'}
CEFR Level: ${cefrLabel} ( ${levelMeta.name} - ${levelMeta.canDo} )
Difficulty: ${difficultyLabel}
Genre: ${genre === 'default' ? 'Flexible (Focus primarily on the topic)' : genre || 'slice_of_life'}
Theme: ${readingTheme === 'default' ? 'Flexible (Focus primarily on the topic)' : readingTheme || 'travel'}
Reading Mode: ${readingMode || 'Story'}
${learningObjective ? `Learning Objective: ${learningObjective}` : ''}
IMPORTANT: Generate exactly 1 readingSections entry (single story, not multiple chapters).
IMPORTANT: Story must have exactly ${sentenceRange} sentences — no more, no less.
IMPORTANT: Average sentence length should be ${wordsPerSentence}.`;
        }
        if (imageData) {
          systemPrompt = SYSTEM_PROMPT_MULTIMODAL_CONTEXT + "\n\n" + systemPrompt;
        }
        break;

      case 'cheat_codes_phase1':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          systemPrompt = SYSTEM_PROMPT_CHEAT_CODES_PHASE_1_STRUCTURAL.replace(/\${targetLevel}/g, cefrLabel).replace(/\${targetLanguage}/g, targetLanguage);
          userPrompt = `Generate a Cheat Code Phase 1 module (Blueprints & Structural Context). \r
Target Language: ${targetLanguage}, \r
Native Language: ${nativeLanguage}, \r
Topic: ${topic || theme || 'Common grammar patterns'}, \r
CEFR Level: ${cefrLabel} (${levelMeta.name}) — ${levelMeta.canDo}, \r
Difficulty: ${difficultyLabel}\r
IMPORTANT: Ensure examples use a sentence length of around ${levelMeta.sentenceLength}. Adapt grammar concept difficulty to ${cefrLabel} level.`;
        }
        break;

      case 'cheat_codes_phase2':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          const blueprintsInput = body.blueprints || [];
          systemPrompt = SYSTEM_PROMPT_CHEAT_CODES_PHASE_2_CONCEPTS.replace(/\${targetLevel}/g, cefrLabel).replace(/\${targetLanguage}/g, targetLanguage);
          userPrompt = `Generate Cheat Code Phase 2 (Concept Breakdown / Logic Switchboard).
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
CEFR Level: ${cefrLabel} (${levelMeta.name})
Difficulty: ${difficultyLabel}

CRITICAL: Generate EXACTLY ${blueprintsInput.length} mechanics — one per blueprint below. Do NOT add any extra entries.

REQUIRED INPUT BLUEPRINTS:
${JSON.stringify(blueprintsInput, null, 2)}`;
        }
        break;

      case 'cheat_codes_phase2_drills':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          const blueprintsInput = body.blueprints || [];
          systemPrompt = SYSTEM_PROMPT_CHEAT_CODES_PHASE_2_DRILLS.replace(/\${targetLevel}/g, cefrLabel).replace(/\${targetLanguage}/g, targetLanguage);
          userPrompt = `Generate Cheat Code Phase 2 (Logic Drills).
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
CEFR Level: ${cefrLabel} (${levelMeta.name})
Difficulty: ${difficultyLabel}

CRITICAL: Generate EXACTLY ${blueprintsInput.length} drill objects — one per blueprint below. Do NOT add any extra entries.

REQUIRED INPUT BLUEPRINTS (Build drills based on these formulas):
${JSON.stringify(blueprintsInput, null, 2)}`;
        }
        break;

      case 'cheat_codes_phase3':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          systemPrompt = SYSTEM_PROMPT_CHEAT_CODES_PHASE_3_ASSEMBLY.replace(/\${targetLevel}/g, cefrLabel).replace(/\${targetLanguage}/g, targetLanguage);
          userPrompt = `Generate Cheat Code Phase 3 (Syntax Assembly).
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
CEFR Level: ${cefrLabel} (${levelMeta.name})
Difficulty: ${difficultyLabel}

REQUIRED INPUT BLUEPRINTS (Build syntax exercises mapping to these formulas):
${JSON.stringify(body.blueprints || [], null, 2)}`;
        }
        break;

      case 'cheat_codes_phase4':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          systemPrompt = SYSTEM_PROMPT_CHEAT_CODES_PHASE_4_PRODUCTION.replace(/\${targetLevel}/g, cefrLabel).replace(/\${targetLanguage}/g, targetLanguage);
          userPrompt = `Generate Cheat Code Phase 4 (Production).
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
CEFR Level: ${cefrLabel} (${levelMeta.name})
Difficulty: ${difficultyLabel}

REQUIRED INPUT BLUEPRINTS (Build real-world situations testing these formulas):
${JSON.stringify(body.blueprints || [], null, 2)}`;
        }
        break;

      case 'cheatcode_grade':
        {
          systemPrompt = SYSTEM_PROMPT_CHEATCODE_GRADE;
          userPrompt = `Grade the user's attempt.
Context: ${context || 'Unknown'}
Grammar Tool / Pattern: ${grammarTool || 'Unknown'}
Expected Answer: ${expectedPhrase || 'Unknown'}
User Attempt: ${userAttempt || ''}
Attempt Number: ${attemptNumber || 1}`;
        }
        break;

      // ============================================================
      // BLUEPRINT V2 — Modular, CEFR-aware handlers
      // ============================================================

      case 'blueprint_init':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          systemPrompt = SYSTEM_PROMPT_BLUEPRINT_INIT;
          userPrompt = `Generate the INITIAL Blueprint data (scenario context + eavesdrop dialogue + 2 archetype previews).
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
Scenario: ${topic || theme || 'Restaurant ordering'}
CEFR Level: ${cefrLabel} (${levelMeta.name}) — ${levelMeta.canDo}
Sentence Length Guide: ${levelMeta.sentenceLength}
Difficulty: ${difficultyLabel}
IMPORTANT: ALL dialogue lines and opening statements MUST match CEFR ${cefrLabel} complexity. Use vocabulary and structures a ${levelMeta.name} learner can handle.`;
        }
        break;

      case 'blueprint_swap':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          systemPrompt = SYSTEM_PROMPT_BLUEPRINT_SWAP;
          const customNote = customDescription
            ? `The user wants a SPECIFIC persona: "${customDescription}". Generate an archetype that matches this description while fitting the scenario.`
            : `Generate a RANDOM new archetype that contrasts with existing ones and fits the scenario.`;
          userPrompt = `Generate 1 new archetype preview card.
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
Scenario Context: ${situationDescription || topic || theme || 'Restaurant ordering'}
CEFR Level: ${cefrLabel} (${levelMeta.name})
${customNote}
IMPORTANT: The opening_statement MUST match CEFR ${cefrLabel} complexity.`;
        }
        break;

      case 'blueprint_archetype':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          systemPrompt = SYSTEM_PROMPT_BLUEPRINT_PHASES;
          userPrompt = `Generate the FULL PHASE CONTENT for the selected archetype.
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
Scenario: ${situationDescription || topic || theme || 'Restaurant ordering'}
Selected Archetype: ${archetypeContext ? JSON.stringify(archetypeContext) : archetype || 'The Rushed Barista'}
CEFR Level: ${cefrLabel} (${levelMeta.name}) — ${levelMeta.canDo}
Sentence Length Guide: ${levelMeta.sentenceLength}
Difficulty: ${difficultyLabel}
IMPORTANT: ALL phrases in the survival_kit, gauntlet_hook, and micro_situations MUST match CEFR ${cefrLabel} complexity. A ${levelMeta.name} learner should be able to understand and produce these phrases. The recall_prompts expected_phrase values must EXACTLY match target_phrases from the survival_kit.`;
        }
        break;

      case 'blueprint_question':
        {
          const levelMeta = CEFR_LEVELS[cefrLevel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
          systemPrompt = SYSTEM_PROMPT_BLUEPRINT_QUESTION;
          let questionContext = '';
          switch (subType) {
            case 'ask_director':
              questionContext = `Sub-type: ask_director
User's question: "${userAttempt || inputText}"
Generate mini survival-kit output with micro_situations. For each micro_situation include trigger_statement (what the archetype says beforehand in target language), trigger_translation, and EXACTLY 3 tactics with approach_name, target_phrase, literal_translation, native_perception, grammar_hack (HOW + WHY tip), and intensity.
CRITICAL: Stay strictly within the provided Scenario + Archetype context. Do NOT invent a new setting, person, or objective.`;
              break;
            case 'micro_situation':
              questionContext = `Sub-type: micro_situation
Situation: ${scenarioContext || 'A tricky moment in the scenario'}
User's attempt in Target Language: "${userAttempt || inputText}"
Evaluate their attempt and provide feedback + corrections.`;
              break;
            case 'recall_eval':
              questionContext = `Sub-type: recall_eval
Situation: ${scenarioContext || 'Recall test'}
Expected phrase: "${expectedPhrase}"
User typed: "${userAttempt || inputText}"
Grade their recall: perfect (exact or very close), close (right idea, minor errors), or wrong.`;
              break;
            case 'wildcard':
              if (userAttempt) {
                questionContext = `Sub-type: wildcard (STAGE 2 — evaluate response)
Scenario twist: ${scenarioContext}
User's response in Target Language: "${userAttempt}"
Evaluate their language quality, social strategy, and provide the Director's Cut.`;
              } else {
                questionContext = `Sub-type: wildcard (STAGE 1 — generate twist)
Generate an unexpected scenario complication the user was NOT prepared for. It must be relevant to the scenario but surprising.`;
              }
              break;
            default:
              questionContext = `Sub-type: ${subType || 'ask_director'}
User input: "${userAttempt || inputText}"`;
          }
          userPrompt = `Handle a dynamic Blueprint interaction.
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
Scenario: ${situationDescription || topic || theme || 'Restaurant ordering'}
Archetype: ${archetypeContext ? JSON.stringify(archetypeContext) : archetype || 'Unknown'}
CEFR Level: ${cefrLabel} (${levelMeta.name}) — ${levelMeta.canDo}
${questionContext}
IMPORTANT: Response phrases and feedback MUST match CEFR ${cefrLabel} complexity.`;
        }
        break;

      case 'scenario':
        switch (mode) {
          case 'standard':
            systemPrompt = SYSTEM_PROMPT_GENERATE_STANDARD_SCENARIO;
            userPrompt = `Generate a Standard Roleplay Scenario. Target: ${targetLanguage}, Native: ${nativeLanguage}, Level: ${difficultyLabel}, Topic: ${theme || 'General'}, Intensity: ${intensityScore}/10, Stakes: ${stakesLabel}`;
            break;
          case 'stress':
            systemPrompt = SYSTEM_PROMPT_GENERATE_STRESS_SCENARIO;
            userPrompt = `Generate a Stress Scenario. Target: ${targetLanguage}, Native: ${nativeLanguage}, Intensity: ${intensityScore}/10, Stakes: ${stakesLabel}`;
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
                ${(history || []).map((h: any) => {
          const selectedText = h.options?.find((o: any) => o.id === h.selected_option_id)?.ammo || "No choice";
          return `[Phase: ${h.phase}] AI: "${h.ai_dialogue}" | User Choice: "${selectedText}"`;
        }).join('\n')}

                PREVIOUS USER CHOICE (Trigger for this phase):
                ${lastChoice ? `"${lastChoice.ammo}" (${lastChoice.label})` : "None (Start of interaction)"}
            `;
        break;

      case 'roleplay_chat':
        {
          const modeLabel = mode || 'standard';
          const effectiveDifficulty = socialDifficulty || difficulty || 'Intermediate';

          // Helper to get proficiency instructions
          const getProficiencyInstruction = (level: string): string => {
            switch (level) {
              case 'Beginner': return "PROFICIENCY: BEGINNER. Speak simply. STRICT CONSTRAINT: Max 8 words per response.";
              case 'Intermediate': return "PROFICIENCY: INTERMEDIATE. Natural but concise. STRICT CONSTRAINT: Max 12 words per response.";
              case 'Advanced': return "PROFICIENCY: ADVANCED. Native speed and flow. STRICT CONSTRAINT: Max 15 words per response.";
              case 'Elite': return "PROFICIENCY: ELITE. Full native fluency, complex sentences allowed. No length limit.";
              default: return "PROFICIENCY: INTERMEDIATE. Max 12 words per response.";
            }
          };

          const proficiencyInstruction = getProficiencyInstruction(effectiveDifficulty);

          // UNIFIED PROMPT CONSTRUCTION
          userPrompt = `[System: Context Info - Register:${registerLevel || 50}/100, Difficulty:${effectiveDifficulty}]\n\nUSER_MESSAGE: "${inputText || userMessage}"`;

          if (modeLabel === 'stress') {
            const persona = stressContext?.ai_persona || { name: "Agent", disposition: "Neutral" };
            systemPrompt = SYSTEM_PROMPT_ROLEPLAY_STRESS
              .replace(/\${persona_name}/g, persona.name)
              .replace(/\${persona_disposition}/g, persona.disposition)
              .replace(/\${scenario_context}/g, typeof scenario === 'string' ? scenario : JSON.stringify(scenario))
              .replace(/\${target_language}/g, targetLanguage)
              .replace(/\${native_language}/g, nativeLanguage)
              .replace(/\${difficulty_instruction}/g, proficiencyInstruction)
              .replace(/\${last_user_message}/g, inputText || userMessage || "Start of conversation");

          } else if (modeLabel === 'social_sim') {
            // Import SYSTEM_PROMPT_SOCIAL_SIMULATOR logic
            const aiPersona = stressContext?.ai_persona || { name: "Agent", disposition: "Neutral" };
            const userEgo = userPersona || { name: "Unknown", description: "No persona selected" };
            const nativeHackExample = stressContext?.native_hacks?.[0] || "Use local slang";
            let objectivesList = "[]";
            if (typeof scenario === 'object' && 'objectives' in scenario) {
              objectivesList = JSON.stringify(scenario.objectives);
            }

            systemPrompt = SYSTEM_PROMPT_SOCIAL_SIMULATOR
              .replace(/\${persona_name}/g, aiPersona.name)
              .replace(/\${persona_disposition}/g, aiPersona.disposition)
              .replace(/\${scenario_context}/g, typeof scenario === 'string' ? scenario : JSON.stringify(scenario))
              .replace(/\${user_persona_name}/g, userEgo.name)
              .replace(/\${user_persona_desc}/g, userEgo.description)
              .replace(/\${target_language}/g, targetLanguage)
              .replace(/\${native_language}/g, nativeLanguage)
              .replace(/\${native_hack_example}/g, nativeHackExample)
              .replace(/\${difficulty_instruction}/g, proficiencyInstruction)
              .replace(/\${objectives_list}/g, objectivesList)
              .replace(/\${last_user_message}/g, inputText || userMessage || "Start of conversation");

          } else {
            // Standard
            const registerDesc = (registerLevel || 50) < 30 ? "Very Casual" : (registerLevel || 50) < 70 ? "Neutral" : "Formal";
            systemPrompt = `
                You are a roleplay partner in a language learning app.
                SCENARIO: ${typeof scenario === 'string' ? scenario : JSON.stringify(scenario)}
                TARGET LANGUAGE: ${targetLanguage}
                CURRENT REGISTER LEVEL: ${registerLevel || 50}/100 (${registerDesc})
                ${proficiencyInstruction}
                
                INSTRUCTIONS:
                1. Roleplay naturally in ${targetLanguage}.
                2. Adapt tone to Register Level.
                3. Analyze the USER'S last message: "${inputText || userMessage || "Start of conversation"}".
                4. Output JSON:
                { 
                    "thought_process": "Analyze user input for errors... (Input: '${inputText || userMessage || "Start of conversation"}')",
                    "feedback": {
                         "user_message_corrections": ["Option 1", "Option 2"] 
                    },
                    "roleplay_response": "..."
                }

                RULES:
                - ALWAYS provide 'user_message_corrections' for the input.
                - Do NOT rewrite your own AI response.
              `;
          }
          userPrompt = `[System: Context Info - Register:${registerLevel || 50}/100, Difficulty:${effectiveDifficulty}]\n\nUSER_MESSAGE: "${inputText || userMessage}"`;
        }
        break;

      case 'roleplay_analysis':
        {
          // Replicate analyzeMission logic
          systemPrompt = SYSTEM_PROMPT_ROLEPLAY_ANALYSIS
            .replace(/\${target_language}/g, targetLanguage)
            .replace(/\${native_language}/g, nativeLanguage);
          userPrompt = `CONTEXT: ${JSON.stringify(scenarioContext)}\n\nHISTORY: ${JSON.stringify(history)}`;
        }
        break;

      case 'roleplay_forensics':
        {
          systemPrompt = SYSTEM_PROMPT_BEHAVIORAL_FORENSICS
            .replace(/\${target_language}/g, targetLanguage)
            .replace(/\${native_language}/g, nativeLanguage);
          userPrompt = `CONTEXT: ${JSON.stringify(scenarioContext)}\nPERSONA: ${JSON.stringify(userPersona)}\nHISTORY: ${JSON.stringify(history)}`;
        }
        break;

      case 'question_evaluator':
        {
          const questionType = body.questionType || 'factual';
          const question = body.question || '';
          const context = body.context || '';
          const userAnswer = body.userAnswer || inputText || '';
          const cefrForEval = body.cefrLevel || difficulty || 'B1';
          const attemptNumber = body.attemptNumber || 1;
          const targetLang = targetLanguage || 'Spanish';
          const nativeLang = nativeLanguage || 'English';

          systemPrompt = `You are an empathetic, world-class language tutor. 
The user is learning ${targetLang} at the ${cefrForEval} level. Their native language is ${nativeLang}.

### EVALUATION CONTEXT
- QUESTION ASKED: "${question}"
- QUESTION TYPE: ${questionType}
- STORY CONTEXT: "${context}"
- USER ATTEMPT: ${attemptNumber}

### FEEDBACK STRATEGY (THE SANDWICH METHOD)
1. **TONE**: Be incredibly encouraging, warm, and friendly. 
2. **LANGUAGE**: 
   - If level is A1: Reply mostly in ${nativeLang}.
   - If level is A2 or above: Reply primarily in ${targetLang}, but keep your vocabulary simple enough for their level. Use ${nativeLang} for complex grammatical or cultural explanations if it's more helpful.
3. **PRAISE**: Always start by praising what they got right or their effort.
4. **CORRECTIONS & TIPS**: 
   - **Grammatical Tip/Correction**: Explain *why* the grammar works that way using the story context. Gently correct any errors (including word capitalization, article genders, or case endings).
   - **Cultural Tip**: Always provide a small, relevant cultural note related to the language, the topic, or the phrasing.
   - **Word Choice Logic**: Explain why a specific word or sentence formation is preferred in the model answer.
5. **MODEL ANSWER**: Always provide the perfect, full-sentence version in ${targetLang} using markdown (**bolding** corrected words or key vocabulary).

### SCORING & needsRetry FLAG
1. **understandingScore** (0-100): How well did they understand the story context and answer the actual question? Ignore grammar completely for this score.
2. **grammarScore** (0-100): Evaluate their target language grammar, word choice, spelling, and capitalization strictly. E.g., a perfect sentence is 100, a minor capitalization error is 90, incorrect verb conjugation is 75, completely broken grammar is <50.
3. **needsRetry**: Set to true ONLY if understandingScore < 60, OR if they answered with a single word fragment when they are A2 or above. If they understood the concept (understandingScore >= 60) but had terrible grammar, set needsRetry to false so they can progress, but brutally coach their grammar in the feedback.

### FEEDBACK FORMAT
Format your \`feedback\` string EXACTLY using Markdown bullet points for readability:
- **Great Start**: [Encouraging praise]
- **Grammar Tip**: [Your grammar correction and explanation]
- **Model Answer**: [The perfect sentence in ${targetLang}]

Output ONLY this JSON:
{
  "isCorrect": true | false | null,
  "needsRetry": true | false,
  "understandingScore": <integer between 0 and 100>,
  "grammarScore": <integer between 0 and 100>,
  "feedback": "The structured feedback string using bullet points as requested above",
  "fullSentence": "The ideal full-sentence answer in ${targetLang} (always provide this)",
  "correction": "The corrected version of exactly what they wrote, null if no errors"
}`;

          userPrompt = `User's answer: "${userAnswer}"`;
        }
        break;

      case 'reading_overall_evaluation':
        {
          const cefrForEval = body.cefrLevel || difficulty || 'B1';
          const targetLang = targetLanguage || 'Spanish';
          const nativeLang = nativeLanguage || 'English';
          const userScores = body.userScores || [];
          
          systemPrompt = `You are an empathetic, world-class language tutor. 
The user is learning ${targetLang} at the ${cefrForEval} level. Their native language is ${nativeLang}.

They have just completed a reading comprehension quiz session.
Here are their scores for each question:
${JSON.stringify(userScores, null, 2)}

Your task is to provide a final OVERALL evaluation.
1. Calculate a fair 'overallScore' (0-100) based on their understanding and grammar scores across all questions. Emphasize understanding over perfect grammar.
2. Provide a 'feedback' string (1-2 sentences ONLY). It should be encouraging and give them one specific thing to focus on based on their performance.
   - If level is A1: Reply mostly in ${nativeLang}.
   - If level is A2 or above: Reply primarily in ${targetLang}.

Output ONLY this JSON:
{
  "overallScore": 85,
  "feedback": "Your 1-2 sentence feedback here."
}`;
          userPrompt = `Evaluate my reading session based on those scores.`;
        }
        break;

      default:
        throw new Error(`Unknown content type: ${type}. Supported types: vocab, reading, cheat_codes, blueprint_init, blueprint_archetype, blueprint_swap, blueprint_question, scenario, prosody_phrase, prosody_tts, prosody_analysis, question_evaluator, reading_overall_evaluation`);
    }

    if (systemPrompt && cefrLabel) {
      systemPrompt = systemPrompt.replace(/\${targetLevel}/g, cefrLabel);

      // Inject specific CEFR rules to reduce noise and improve adherence
      let rules = "";
      const level = (cefrLabel as keyof typeof CEFR_ADAPTATION_NOTES.vocab) || 'B1';
      if (type === 'vocab') rules = CEFR_ADAPTATION_NOTES.vocab[level];
      else if (type.startsWith('cheat_codes')) rules = CEFR_ADAPTATION_NOTES.cheat_codes[level];
      else if (type.startsWith('blueprint')) rules = CEFR_ADAPTATION_NOTES.blueprint[level];

      if (rules) {
        systemPrompt = systemPrompt.replace(/\${targetLevelRules}/g, rules);
      }
    }

    if (body.reusedVocabulary && Array.isArray(body.reusedVocabulary) && body.reusedVocabulary.length > 0) {
      const vocabList = body.reusedVocabulary.join(', ');
      userPrompt = `SUPERSET MODE - SEEDED VOCABULARY INJECTION
You are generating content as part of a connected Superset.
CRITICAL MANDATE: Weave the following Target Language words smoothly into your examples, scenarios, and drills wherever possible. Do NOT force them unnaturally, but prioritize using them over random vocabulary.
Seeded Words: ${vocabList}\n\n` + userPrompt;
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
          mimeType: typeof audioMimeType === 'string' && audioMimeType.length > 0 ? audioMimeType : "audio/webm",
          data: audioData
        }
      });
    }

    // Prepare contents array
    let contents = [{ role: "user", parts: contentParts }];

    const normalizeAskDirectorResponseText = (rawText: string): string => {
      if (!(type === 'blueprint_question' && subType === 'ask_director')) return rawText;

      const buildGrammarTip = (approach: string) => {
        if (/polite|formal/i.test(approach)) {
          return 'Use polite verb forms and softening words; this works because it protects social distance while staying clear.';
        }
        if (/direct|firm/i.test(approach)) {
          return 'Use explicit intent with compact sentence structure; this works because clarity is prioritized over softness.';
        }
        return 'Use natural word order plus tone markers; this works because natives optimize meaning and social tone together.';
      };

      const normalizeApproach = (value: any, index: number) => {
        const cleaned = typeof value === 'string' ? value.trim() : '';
        if (cleaned && !/director tactic/i.test(cleaned)) return cleaned;
        const defaults = ['The Polite Route', 'The Direct Route', 'The Friendly Route'];
        return defaults[index] || `Tactic ${index + 1}`;
      };

      const toDirectorSchema = (raw: any) => {
        const question = (raw?.question || userAttempt || inputText || '').toString();

        if (Array.isArray(raw?.micro_situations)) {
          const micro_situations = raw.micro_situations
            .map((sit: any) => {
              const tactics = Array.isArray(sit?.tactics)
                ? sit.tactics
                    .map((t: any, idx: number) => ({
                      approach_name: normalizeApproach(t?.approach_name, idx),
                      target_phrase: (t?.target_phrase || '').toString(),
                      literal_translation: (t?.literal_translation || t?.pragmatic_translation || '').toString(),
                      native_perception: (t?.native_perception || '').toString(),
                      grammar_hack: (t?.grammar_hack || buildGrammarTip(normalizeApproach(t?.approach_name, idx))).toString(),
                      intensity: Number(t?.intensity) || 5,
                    }))
                    .filter((t: any) => !!t.target_phrase)
                : [];

              const expanded = [...tactics];
              const seed = expanded[0];
              while (seed && expanded.length < 3) {
                const nextIndex = expanded.length;
                const approach = normalizeApproach('', nextIndex);
                expanded.push({
                  ...seed,
                  approach_name: approach,
                  grammar_hack: buildGrammarTip(approach),
                  intensity: nextIndex === 1 ? 6 : 4,
                });
              }

              if (!expanded.length) return null;

              return {
                trigger_statement: (sit?.trigger_statement || '').toString(),
                trigger_translation: (sit?.trigger_translation || '').toString(),
                scenario_setup: (sit?.scenario_setup || 'Director scenario').toString(),
                way_to_respond: (sit?.way_to_respond || '').toString(),
                tactics: expanded.slice(0, 3),
              };
            })
            .filter(Boolean);

          return { question, micro_situations };
        }

        const target_phrase = (raw?.target_phrase || raw?.corrected_phrase || '').toString();
        if (!target_phrase) {
          return { question, micro_situations: [] };
        }

        const literal = (raw?.literal_translation || raw?.pragmatic_translation || '').toString();
        const perception = (raw?.native_perception || '').toString();
        const baseTactics = ['The Polite Route', 'The Direct Route', 'The Friendly Route'].map((label, idx) => ({
          approach_name: label,
          target_phrase,
          literal_translation: literal,
          native_perception: perception,
          grammar_hack: buildGrammarTip(label),
          intensity: idx === 1 ? 6 : 4,
        }));

        return {
          question,
          micro_situations: [
            {
              trigger_statement: (raw?.trigger_statement || '').toString(),
              trigger_translation: (raw?.trigger_translation || '').toString(),
              scenario_setup: (raw?.scenario_setup || 'Director recommendation').toString(),
              way_to_respond: (raw?.way_to_respond || '').toString(),
              tactics: baseTactics,
            },
          ],
        };
      };

      try {
        const parsed = JSON.parse(rawText);

        if (parsed?.candidates?.[0]?.content?.parts?.[0]?.text) {
          const innerText = parsed.candidates[0].content.parts[0].text;
          const innerParsed = JSON.parse(innerText);
          return JSON.stringify(toDirectorSchema(innerParsed));
        }

        return JSON.stringify(toDirectorSchema(parsed));
      } catch {
        return rawText;
      }
    };

    const normalizeProsodyAnalysisResponseText = (rawText: string): string => {
      if (type !== 'prosody_analysis') return rawText;

      const fallback = {
        score: 0,
        transcription: '',
        feedback: 'Analysis could not be parsed. Please try recording again in a quieter environment.',
        phoneticComparison: '',
        matched: false,
        wordBreakdown: []
      };

      const sanitizeStatus = (status: string) => {
        if (status === 'correct' || status === 'distorted' || status === 'omitted' || status === 'inserted') {
          return status;
        }
        return 'distorted';
      };

      const normalizePayload = (payload: any) => {
        const words = Array.isArray(payload?.wordBreakdown) ? payload.wordBreakdown : [];
        return {
          score: Number(payload?.score) || 0,
          transcription: String(payload?.transcription || ''),
          feedback: String(payload?.feedback || fallback.feedback),
          phoneticComparison: String(payload?.phoneticComparison || ''),
          matched: Boolean(payload?.matched),
          wordBreakdown: words.map((item: any) => ({
            word: String(item?.word || ''),
            score: Number(item?.score) || 0,
            status: sanitizeStatus(String(item?.status || 'distorted')),
            ipa: String(item?.ipa || ''),
            targetIpa: String(item?.targetIpa || ''),
            spokenWord: String(item?.spokenWord || ''),
            suggestion: item?.suggestion ? String(item.suggestion) : ''
          }))
        };
      };

      try {
        // Strip <think>...</think> blocks (used by Reasoning models)
        // Improved regex handles unclosed tags or tags at the end of the string
        const withoutThink = rawText.replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, '').trim();

        const cleaned = withoutThink
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```$/i, '')
          .trim();

        const parsed = JSON.parse(cleaned);
        return JSON.stringify(normalizePayload(parsed));
      } catch {
        console.warn("[DEBUG] JSON Parse failed for text:", rawText.substring(0, 100) + "...");
        return JSON.stringify(fallback);
      }
    };

    // For roleplay_chat, PREPEND the conversation history
    if (type === 'roleplay_chat' && history && Array.isArray(history) && history.length > 0) {
      // Ensure history items are valid Content objects { role, parts }
      // We assume the client sends them correctly, but basic validation helps
      const validHistory = history.filter((h: any) => h.role && h.parts);
      contents = [...validHistory, ...contents];
    }

    try {
      // DEBUG: Log the roles sequence to ensure correct turn order
      console.log("Trace Contents Roles:", contents.map((c: any) => c.role));

      // Extract the original userPrompt from the last content part
      // Our providers expect (system, user, options)
      let finalUserPrompt = userPrompt;
      let finalHistory = undefined;
      let finalContentParts = undefined;

      // Extract multimodal attachments and raw string from contents
      // This mapping simplifies the adapter contract
      const lastMessage = contents[contents.length - 1];
      if (lastMessage && lastMessage.role === 'user') {
        const textPart = lastMessage.parts.find((p: any) => p.text);
        if (textPart) {
          finalUserPrompt = textPart.text;
        }
        finalContentParts = lastMessage.parts.filter((p: any) => !p.text);
      }

      // Everything before the last message is history
      if (contents.length > 1) {
        finalHistory = contents.slice(0, contents.length - 1);
      }

      // Generate text using the unified provider abstraction
      console.log(`[DEBUG] Calling ${providerName}.generate() with model ${modelName}...`);
      const rawText = await llmProvider.generate(systemPrompt, finalUserPrompt, {
        history: finalHistory,
        contentParts: finalContentParts && finalContentParts.length > 0 ? finalContentParts : undefined
      });
      
      // CRITICAL: Strip reasoning/thought blocks immediately
      // Handles unclosed tags via (?:...|$) and various tag names (think, thought, reason, reasoning)
      const resultText = rawText.replace(/<(think|thought|reason|reasoning|Thought)>[\s\S]*?(?:<\/\1>|$)/gi, '').trim();
      
      console.log("[DEBUG] Provider.generate() stripped text start:", resultText.substring(0, 100));

      const normalizedText = normalizeAskDirectorResponseText(resultText);
      const responseText = normalizeProsodyAnalysisResponseText(normalizedText);
      return new Response(responseText, {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } catch (primaryError) {
      console.warn(`Primary provider ${providerName} (${modelName}) failed. Retrying with backup Gemini. Error:`, primaryError);

      try {
        const backupProvider = createProvider('gemini', 'gemini-2.5-flash-lite');
        
        let finalUserPrompt = userPrompt;
        let finalHistory = undefined;
        let finalContentParts = undefined;
        
        const lastMessage = contents[contents.length - 1];
        if (lastMessage && lastMessage.role === 'user') {
          const textPart = lastMessage.parts.find((p: any) => p.text);
          if (textPart) finalUserPrompt = textPart.text;
          finalContentParts = lastMessage.parts.filter((p: any) => !p.text);
        }
        if (contents.length > 1) {
          finalHistory = contents.slice(0, contents.length - 1);
        }

        const rawText = await backupProvider.generate(systemPrompt, finalUserPrompt, {
          history: finalHistory,
          contentParts: finalContentParts && finalContentParts.length > 0 ? finalContentParts : undefined
        });

        // Strip think tags on backup too
        const resultText = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

        const normalizedText = normalizeAskDirectorResponseText(resultText);
        const responseText = normalizeProsodyAnalysisResponseText(normalizedText);
        return new Response(responseText, {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (backupError) {
        const primaryMsg = primaryError instanceof Error ? primaryError.message : String(primaryError);
        const backupMsg = backupError instanceof Error ? backupError.message : String(backupError);
        throw new Error(`Both primary and backup providers failed. Primary: ${primaryMsg}. Backup: ${backupMsg}`);
      }
    }

  } catch (error) {
    console.error("Generation error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: errorMessage.includes("Unauthorized") ? 401 : 500,
    });
  }
});
