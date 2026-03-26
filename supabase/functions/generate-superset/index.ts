// @ts-nocheck
/// <reference lib="deno.ns" />

import { createCorsHeaders } from "../_shared/cors.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { createProvider } from "../generate-ai/providers/index.ts";
import type { ProviderConfig } from "../generate-ai/providers/types.ts";
import {
  SYSTEM_PROMPT_VOCAB,
  SYSTEM_PROMPT_READING_V2,
  SYSTEM_PROMPT_CHEAT_CODES_PHASE_1_STRUCTURAL,
  SYSTEM_PROMPT_BLUEPRINT_INIT,
  CEFR_LEVELS,
  CEFR_ADAPTATION_NOTES,
} from "../generate-ai/prompts.ts";
import {
  buildSupersetBlueprintsSystemPrompt,
  buildSupersetBlueprintsUserContext,
  buildSupersetCheatCodesSystemPrompt,
  buildSupersetCheatCodesUserContext,
  buildSupersetReadingSystemPrompt,
  buildSupersetReadingUserContext,
  buildSupersetVocabSystemPrompt,
} from "./superset_prompts.ts";

const GRAMMAR_RULES: Record<string, string> = {
  German: `
- NOUNS: 8 forms (Labels: 'Singular Nominativ', 'Singular Akkusativ', 'Singular Dativ', 'Singular Genitiv', 'Plural Nominativ', 'Plural Akkusativ', 'Plural Dativ', 'Plural Genitiv'). Include articles.
- VERBS: 11 forms (Labels: 'Präsens ich', 'Präsens du', 'Präsens er/sie/es', 'Präsens wir', 'Präsens ihr', 'Präsens sie/Sie', 'Präteritum ich', 'Perfekt ich', 'Konjunktiv II ich', 'Imperativ du', 'Infinitiv').
- ADJECTIVES: 3 forms (Labels: 'Positiv', 'Komparativ', 'Superlativ').
- MANDATORY: Include native translations for EVERY form.`,
  Japanese: `
- VERBS: 10 forms (Labels: 'Dictionary Form', 'Masu Form (Polite)', 'Nai Form (Negative)', 'Te Form (Connective)', 'Ta Form (Past)', 'Potential', 'Passive', 'Causative', 'Volitional', 'Conditional (ba)').
- ADJECTIVES: 4 forms (Labels: 'Present Affirmative', 'Present Negative', 'Past Affirmative', 'Past Negative').
- MANDATORY: Include native translations for EVERY form.`,
  Spanish: `
- VERBS: 12 forms (Focus on: Presente (6 persons), Pretérito Indefinido, Pretérito Imperfecto, Futuro Simple, Subjuntivo Presente, Gerundio, Participio, Infinitivo).
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Masc. Sing.', 'Fem. Sing.', 'Masc. Plur.', 'Fem. Plur.').
- MANDATORY: Include native translations for EVERY form.`,
  French: `
- VERBS: 12 forms (Focus on: Présent (6 persons), Passé Composé, Imparfait, Futur Simple, Subjonctif Présent, Participe Présent, Participe Passé, Infinitif).
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Masc. Sing.', 'Fem. Sing.', 'Masc. Plur.', 'Fem. Plur.').
- MANDATORY: Include native translations for EVERY form.`,
  Italian: `
- VERBS: 12 forms (Focus on: Presente (6 persons), Passato Prossimo, Imperfetto, Futuro, Congiuntivo Presente, Gerundio, Participio Passato, Infinito).
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Masc. Sing.', 'Fem. Sing.', 'Masc. Plur.', 'Fem. Plur.').
- MANDATORY: Include native translations for EVERY form.`,
  Portuguese: `
- VERBS: 12 forms (Focus on: Presente (6 persons), Pretérito Perfeito, Pretérito Imperfeito, Futuro, Subjuntivo Presente, Gerúndio, Particípio, Infinitivo).
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Masc. Sing.', 'Fem. Sing.', 'Masc. Plur.', 'Fem. Plur.').
- MANDATORY: Include native translations for EVERY form.`,
  Chinese: `
- NOUNS: 3 forms (Labels: 'Simplified Char', 'Traditional Char', 'Measure Word').
- VERBS: 3 forms (Contexts: 'Perfective (le)', 'Progressive (zhe/zai)', 'Experiential (guo)').
- MANDATORY: Include native translations for EVERY form.`,
  Russian: `
- NOUNS: 12 forms (Labels: Nom/Acc/Gen/Dat/Ins/Pre x Sing/Plur).
- VERBS: Provide the Aspectual Pair (Imperfective/Perfective) as base. Then 4 Past forms (M/F/N/Plural) and 6 Present/Future forms (Я/Ты/Он/Она/Оно/Мы/Вы/Они) + Imperative.
- MANDATORY: Include native translations for EVERY form.`,
  Korean: `
- VERBS/ADJECTIVES: 7 forms (Labels: 'Dictionary Form', 'Informal Low (Banmal)', 'Informal High (Polite)', 'Formal High (Deferential)', 'Past Tense (Polite)', 'Future/Presumptive', 'Honorific Infix').
- NOUNS: 4 forms (Labels: 'Base Word', 'Topic (-eun/neun)', 'Subject (-i/ga)', 'Object (-eul/reul)').
- MANDATORY: Include native translations for EVERY form.`,
  Hindi: `
- NOUNS/ADJECTIVES: 4 forms (Labels: 'Direct Singular', 'Direct Plural', 'Oblique Singular', 'Oblique Plural').
- VERBS: 8 forms (Labels: 'Infinitive', 'Habitual (Masc)', 'Habitual (Fem)', 'Perfective (Masc)', 'Perfective (Fem)', 'Future', 'Subjunctive', 'Imperative (Respectful)').
- MANDATORY: Include native translations for EVERY form.`,
  Telugu: `
- NOUNS: 5 forms (Labels: 'Nominative', 'Accusative', 'Dative', 'Genitive/Oblique', 'Locative/Instrumental').
- VERBS: 8 forms (Labels: 'Infinitive', 'Present Continuous (Masc)', 'Present Continuous (Fem)', 'Past Tense (Masc)', 'Past Tense (Fem)', 'Future/Habitual', 'Negative Conjugation', 'Verbal Adjective').
- MANDATORY: Include native translations for EVERY form.`,
};

function applyPromptVars(
  template: string,
  vars: {
    targetLanguage?: string;
    sourceLanguage?: string;
    targetLevel?: string;
    targetLevelRules?: string;
    grammarRules?: string;
  },
): string {
  return template
    .replace(/\${targetLanguage}/g, vars.targetLanguage || "")
    .replace(/\${sourceLanguage}/g, vars.sourceLanguage || "")
    .replace(/\${targetLevel}/g, vars.targetLevel || "B1")
    .replace(/\${targetLevelRules}/g, vars.targetLevelRules || "")
    .replace(/\${grammarRules}/g, vars.grammarRules || "");
}

function slugify(input: string): string {
  return (input || "superset_topic")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_-]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function stripCodeFences(text: string): string {
  return text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
}

function stripReasoning(text: string): string {
  return text
    .replace(/<(think|thought|reason|reasoning|Thought)>[\s\S]*?(?:<\/\1>|$)/gi, "")
    .trim();
}

function parseJsonSafely(text: string): any {
  const cleaned = stripCodeFences(stripReasoning(text));
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
  }
  return JSON.parse(cleaned);
}

function uniqueStrings(values: unknown[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const text = typeof value === "string" ? value.trim() : "";
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(text);
  }
  return result;
}

function inferAnchorRole(item: any): string {
  const pos = String(item?.partOfSpeech || "").toLowerCase();
  const word = String(item?.word || "").trim();
  if (pos.includes("verb")) return "action";
  if (pos.includes("adjective") || pos.includes("adverb")) return "descriptor";
  if (/\s/.test(word)) return "social";
  if (pos.includes("noun")) return "core_topic";
  return "support";
}

function deriveTopicDNA(params: {
  topic?: string;
  readingTheme?: string;
  theme?: string;
  targetLanguage?: string;
  vocabulary?: any[];
}): any {
  const canonical = params.topic || params.readingTheme || params.theme || "General communication";
  const words = Array.isArray(params.vocabulary) ? params.vocabulary.slice(0, 5).map((v) => v?.word).filter(Boolean) : [];
  return {
    topicTitle: canonical,
    canonicalTopic: canonical,
    scenarioSummary: `The learner is preparing to handle realistic ${canonical.toLowerCase()} interactions in ${params.targetLanguage || "the target language"}.`,
    themeKeywords: uniqueStrings([canonical, params.readingTheme, params.theme, ...words]),
    suggestedSettings: [`Everyday ${canonical.toLowerCase()} setting`, "Real-world interaction"],
    communicativeGoals: [
      "Understand key vocabulary in context",
      "Recognize useful sentence patterns",
      "Handle the situation naturally",
    ],
    toneGuidance: "Keep the language natural, teachable, and CEFR-appropriate.",
  };
}

function deriveAnchorVocabulary(vocabulary: any[], rawAnchors?: any[]): any[] {
  const vocabMap = new Map((vocabulary || []).map((v) => [v.word?.toLowerCase(), v]));

  // If AI provided raw strings, use them. Otherwise fallback to first 8.
  const source = Array.isArray(rawAnchors) && rawAnchors.length > 0 ? rawAnchors : vocabulary.slice(0, 8);

  return source
    .map((item) => {
      const word = typeof item === "string" ? item : item?.word;
      if (!word) return null;

      const mainEntry = vocabMap.get(word.toLowerCase());
      return {
        word: word,
        translation: mainEntry?.translation || item?.translation || "",
        role: item?.role || inferAnchorRole(mainEntry || item),
        reason: item?.reason || "High reuse potential across explanation, reading, and conversation.",
      };
    })
    .filter(Boolean);
}

function collectReusedVocabularyFromText(text: string, wordBank: any[]): string[] {
  const haystack = String(text || "").toLowerCase();
  return uniqueStrings(
    (Array.isArray(wordBank) ? wordBank : [])
      .map((item) => (typeof item?.word === "string" ? item.word : ""))
      .filter((word) => word && haystack.includes(word.toLowerCase())),
  );
}

function flattenBlueprints(grammarConstructor: any): any[] {
  if (!grammarConstructor) return [];
  const flat: any[] = [];

  const explicit = Array.isArray(grammarConstructor.blueprints) ? grammarConstructor.blueprints : [];
  for (const blueprint of explicit) {
    if (blueprint?.id || blueprint?.unique_blueprint_id) flat.push(blueprint);
  }

  const exercises = Array.isArray(grammarConstructor.exercises) ? grammarConstructor.exercises : [];
  for (const exercise of exercises) {
    const blueprints = Array.isArray(exercise?.blueprints) ? exercise.blueprints : [];
    for (const blueprint of blueprints) {
      if (blueprint?.id || blueprint?.unique_blueprint_id) flat.push(blueprint);
    }
  }

  const seen = new Set<string>();
  return flat.filter((blueprint) => {
    const id = blueprint?.id || blueprint?.unique_blueprint_id;
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function extractBlueprintManifestFromLesson(lesson: any): any[] {
  const grammarConstructor = lesson?.pedagogy?.grammar_constructor;
  const flat = flattenBlueprints(grammarConstructor);

  return flat.map((bp: any, index: number) => ({
    id: bp.id || bp.unique_blueprint_id || `bp_${String(index + 1).padStart(2, "0")}`,
    name: bp.name || `Pattern ${index + 1}`,
    structureFormula: bp.structure_formula || bp.structureFormula || "N/A",
    exampleSentence: bp.example_sentence || bp.exampleSentence || "",
    translation: bp.translation || "",
    usageScenario: bp.explanation_xray || bp.usage_scenario || "",
    grammarFocus: [],
    priority: bp.is_correct === false ? "secondary" : "primary",
  }));
}

function deriveScenarioContext(params: {
  topicDNA?: any;
  manifest?: any[];
  topic?: string;
}): any {
  const topicDNA = params.topicDNA || deriveTopicDNA({ topic: params.topic });
  const manifest = Array.isArray(params.manifest) ? params.manifest : [];
  return {
    label: topicDNA.topicTitle || params.topic || "Superset Scenario",
    summary: topicDNA.scenarioSummary || `A practical scenario related to ${params.topic || "the topic"}.`,
    location: topicDNA.suggestedSettings?.[0] || "Real-world setting",
    socialFrame: topicDNA.toneGuidance || "Natural and CEFR-appropriate communication",
    situations: manifest.slice(0, 5).map((item: any) => ({
      context: item.usageScenario || `Use ${item.name} in context.`,
      targetSentence: item.exampleSentence || "",
      translation: item.translation || "",
      grammarToolUsed: item.name || "",
      blueprintId: item.id || "",
    })),
  };
}

function deriveWorldContextFromReading(reading: any): any {
  const section = Array.isArray(reading?.readingSections) ? reading.readingSections[0] : null;
  const metadata = reading?.metadata || section?.metadata || {};
  const conversationContext = reading?.conversationContext || {};
  const culturalNotes = Array.isArray(reading?.culturalNotes) ? reading.culturalNotes : [];
  const title = reading?.title || metadata?.title || section?.title;

  return {
    title: title || "Superset Reading World",
    setting: metadata?.theme || metadata?.genre || section?.setting || "Connected learning scenario",
    theme: metadata?.theme || undefined,
    subThemes: metadata?.subThemes || [],
    summary: conversationContext?.summary || reading?.id || "Reading-driven scenario context",
    characters: Array.isArray(conversationContext?.characters) ? conversationContext.characters : [],
    culturalNotes,
    keyVocabulary: Array.isArray(conversationContext?.keyVocabulary) ? conversationContext.keyVocabulary : [],
    grammarPatterns: Array.isArray(conversationContext?.grammarPatterns)
      ? conversationContext.grammarPatterns
      : [],
  };
}

function deriveFormulaLinks(reading: any, blueprintManifest: any[]): any[] {
  const section = Array.isArray(reading?.readingSections) ? reading.readingSections[0] : null;
  const sentences = Array.isArray(section?.content) ? section.content : [];
  const manifest = Array.isArray(blueprintManifest) ? blueprintManifest : [];
  const links: any[] = [];

  for (const sentence of sentences) {
    const smartConstruction = String(sentence?.smartLesson?.construction || "").toLowerCase();
    const grammarTags = Array.isArray(sentence?.grammarTags)
      ? sentence.grammarTags.map((tag: string) => String(tag).toLowerCase())
      : [];

    const matched = manifest.find((item: any) => {
      const name = String(item?.name || "").toLowerCase();
      const formula = String(item?.structureFormula || "").toLowerCase();
      return (
        (formula && smartConstruction && smartConstruction.includes(formula)) ||
        grammarTags.some((tag) => name && tag.includes(name))
      );
    });

    if (!matched) continue;

    links.push({
      sentenceId: sentence?.id || "",
      blueprintId: matched.id,
      blueprintName: matched.name,
      structureFormula: matched.structureFormula,
      linkStrength: "supporting",
      rationale: "Matched using sentence construction or grammar tags.",
    });
  }

  return links;
}

function normalizeVocabStage(parsed: any, body: any): any {
  const data = parsed?.data || parsed || {};
  const vocabulary = Array.isArray(data.vocabulary) ? data.vocabulary : [];
  return {
    title: data.title || body.topic || "Superset Vocabulary",
    targetLanguage: data.targetLanguage || body.targetLanguage || "Unknown",
    difficulty: data.difficulty || body.difficulty || body.cefrLevel || "Intermediate",
    vocabulary,
    flashcards: Array.isArray(data.flashcards) ? data.flashcards : [],
    topicDNA: data.topicDNA || deriveTopicDNA({ ...body, vocabulary }),
    anchorVocabulary: deriveAnchorVocabulary(vocabulary, data.anchorVocabulary),
  };
}

function normalizeCheatCodesStage(parsed: any, body: any): any {
  const data = parsed?.data || parsed || {};
  const cheatCodeModule = data.cheat_code_module || data.lesson || null;
  const rawGrammarConstructor =
    cheatCodeModule?.pedagogy?.grammar_constructor ||
    data.grammar_constructor ||
    data.cheat_code_module?.pedagogy?.grammar_constructor ||
    data;

  const lesson =
    data.lesson ||
    (cheatCodeModule?.pedagogy
      ? cheatCodeModule
      : {
          topic_id: slugify(body.topic || body.topicDNA?.canonicalTopic || "superset_cheat_codes"),
          title: cheatCodeModule?.title || `Cheat Codes: ${body.topic || "Superset"}`,
          target_language: body.targetLanguage || "Unknown",
          difficulty: body.difficulty || body.cefrLevel || "Intermediate",
          cefr_level: body.cefrLevel,
          pedagogy: {
            grammar_constructor: {
              introduction: rawGrammarConstructor?.introduction || "Pattern Recognition",
              exercises: Array.isArray(rawGrammarConstructor?.exercises)
                ? rawGrammarConstructor.exercises
                : [],
              blueprints:
                Array.isArray(rawGrammarConstructor?.blueprints) && rawGrammarConstructor.blueprints.length > 0
                  ? rawGrammarConstructor.blueprints
                  : flattenBlueprints(rawGrammarConstructor),
            },
          },
        });

  const manifest =
    Array.isArray(data.blueprintManifest) && data.blueprintManifest.length > 0
      ? data.blueprintManifest
      : extractBlueprintManifestFromLesson(lesson);

  return {
    lesson,
    blueprintManifest: manifest,
    scenarioContext: data.scenarioContext || deriveScenarioContext({
      topicDNA: body.topicDNA,
      manifest,
      topic: body.topic,
    }),
    reusedVocabulary:
      Array.isArray(data.reusedVocabulary) && data.reusedVocabulary.length > 0
        ? uniqueStrings(data.reusedVocabulary)
        : collectReusedVocabularyFromText(JSON.stringify(data), body.wordBank || []),
  };
}

function normalizeReadingStage(parsed: any, body: any): any {
  const data = parsed?.data || parsed || {};
  const reading = data.reading || data;

  const formulaLinks =
    Array.isArray(data.formulaLinks) && data.formulaLinks.length > 0
      ? data.formulaLinks
      : deriveFormulaLinks(reading, body.blueprintManifest || []);

  return {
    reading,
    worldContext: data.worldContext || deriveWorldContextFromReading(reading),
    formulaLinks,
    reusedVocabulary:
      Array.isArray(data.reusedVocabulary) && data.reusedVocabulary.length > 0
        ? uniqueStrings(data.reusedVocabulary)
        : collectReusedVocabularyFromText(JSON.stringify(reading), body.wordBank || []),
    reusedBlueprintIds:
      Array.isArray(data.reusedBlueprintIds) && data.reusedBlueprintIds.length > 0
        ? uniqueStrings(data.reusedBlueprintIds)
        : uniqueStrings(formulaLinks.map((link: any) => link?.blueprintId)),
  };
}

function normalizeBlueprintsStage(parsed: any, body: any): any {
  const data = parsed?.data || parsed || {};
  const initData =
    data.lesson?.init_data ||
    data.init_data ||
    data.blueprintInitData ||
    data;

  const lesson =
    data.lesson ||
    {
      title: initData?.courseTitle || `Blueprints: ${body.topic || "Superset"}`,
      duration: "15-20 min",
      objectives:
        body.topicDNA?.communicativeGoals?.slice(0, 3) || [
          "Understand the social situation",
          "Navigate the interaction naturally",
          "Apply useful patterns in context",
        ],
      init_data: {
        courseTitle: initData?.courseTitle || `Blueprints: ${body.topic || "Superset"}`,
        overview: initData?.overview || body.worldContext?.summary || "Connected scenario training.",
        situation_description:
          initData?.situation_description || body.worldContext?.setting || "Real-world connected scenario.",
        eavesdrop_dialogue: Array.isArray(initData?.eavesdrop_dialogue) ? initData.eavesdrop_dialogue : [],
        archetype_previews: Array.isArray(initData?.archetype_previews) ? initData.archetype_previews : [],
      },
      vocabulary: [],
    };

  return {
    lesson,
    reusedVocabulary:
      Array.isArray(data.reusedVocabulary) && data.reusedVocabulary.length > 0
        ? uniqueStrings(data.reusedVocabulary)
        : collectReusedVocabularyFromText(JSON.stringify(data), body.wordBank || []),
    reusedBlueprintIds:
      Array.isArray(data.reusedBlueprintIds) && data.reusedBlueprintIds.length > 0
        ? uniqueStrings(data.reusedBlueprintIds)
        : collectReusedVocabularyFromText(JSON.stringify(data), body.blueprintManifest || []).filter(Boolean),
    derivedCharacterIds:
      Array.isArray(data.derivedCharacterIds) && data.derivedCharacterIds.length > 0
        ? uniqueStrings(data.derivedCharacterIds)
        : uniqueStrings(
            (body.worldContext?.characters || []).slice(0, 2).map((character: any) => character?.id),
          ),
  };
}

function normalizeStageResponse(stage: string, parsed: any, body: any): any {
  switch (stage) {
    case "vocab":
      return normalizeVocabStage(parsed, body);
    case "cheat_codes":
      return normalizeCheatCodesStage(parsed, body);
    case "reading":
      return normalizeReadingStage(parsed, body);
    case "blueprints":
      return normalizeBlueprintsStage(parsed, body);
    default:
      return parsed?.data || parsed;
  }
}

function buildVocabUserPrompt(body: any, cefrLabel: string, difficultyLabel: string): string {
  const levelMeta = CEFR_LEVELS[cefrLabel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;

  let prompt = `
Generate connected superset vocabulary content.

Target Language: ${body.targetLanguage}
Native Language: ${body.nativeLanguage}
Topic: ${body.topic || body.theme || "General vocabulary"}
CEFR Level: ${cefrLabel} (${levelMeta.name})
Difficulty: ${difficultyLabel}

IMPORTANT:
- Keep example sentences around ${levelMeta.sentenceLength}.
- Generate the normal vocabulary + flashcards output.
- ALSO include "topicDNA" and "anchorVocabulary" at the top level.
- Anchor vocabulary should be the most reusable subset, not the entire vocabulary set.
- Return one valid JSON object only.
`;

  if (body.excludedWordsText) {
    prompt = `CRITICAL - AVOID DUPLICATES: The user already knows the following words. Do NOT include them in your output. Review this alphabetical list carefully:\n${body.excludedWordsText}\n\n` + prompt;
  }

  return prompt.trim();
}

function buildCheatCodesUserPrompt(body: any, cefrLabel: string, difficultyLabel: string): string {
  const levelMeta = CEFR_LEVELS[cefrLabel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
  const contextBlock = buildSupersetCheatCodesUserContext({
    wordBank: body.wordBank || [],
    anchorVocabulary: body.anchorVocabulary || [],
    topicDNA: body.topicDNA,
  });

  return `
Generate the superset Cheat Codes stage.

Target Language: ${body.targetLanguage}
Native Language: ${body.nativeLanguage}
Topic: ${body.topic || body.topicDNA?.canonicalTopic || "Common grammar patterns"}
CEFR Level: ${cefrLabel} (${levelMeta.name})
Difficulty: ${difficultyLabel}

${contextBlock}

Return one valid JSON object with this top-level shape:
{
  "lesson": {
    "topic_id": "snake_case_id",
    "title": "Module title",
    "target_language": "${body.targetLanguage}",
    "difficulty": "${difficultyLabel}",
    "cefr_level": "${cefrLabel}",
    "pedagogy": {
      "grammar_constructor": {
        "introduction": "string",
        "exercises": [ ... ],
        "blueprints": [ ... optional flat list ... ]
      }
    }
  },
  "blueprintManifest": [ ... ],
  "scenarioContext": { ... },
  "reusedVocabulary": ["word1", "word2"]
}

Rules:
- The lesson should center on a strong grammar_constructor flow.
- Reuse seeded and anchor vocabulary where natural.
- Do NOT force all seeded words into every example.
- The blueprintManifest should reflect the best reusable formulas from the lesson.
- Return JSON only.
`.trim();
}

function buildReadingUserPrompt(body: any, cefrLabel: string, difficultyLabel: string): string {
  const levelMeta = CEFR_LEVELS[cefrLabel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
  const sentenceRange = levelMeta.sentenceCount;
  const wordsPerSentence = levelMeta.sentenceLength;
  const contextBlock = buildSupersetReadingUserContext({
    wordBank: body.wordBank || [],
    anchorVocabulary: body.anchorVocabulary || [],
    topicDNA: body.topicDNA,
    blueprintManifest: body.blueprintManifest || [],
    scenarioContext: body.scenarioContext,
  });

  return `
Generate the superset Reading stage.

Target Language: ${body.targetLanguage}
Native Language: ${body.nativeLanguage}
Topic: ${body.topic || body.theme || "Daily life"}
CEFR Level: ${cefrLabel} (${levelMeta.name} - ${levelMeta.canDo})
Difficulty: ${difficultyLabel}
Genre: ${body.genre || "slice_of_life"}
Theme: ${body.readingTheme || body.theme || "conversation"}
Reading Mode: ${body.readingMode || "Story"}
${body.learningObjective ? `Learning Objective: ${body.learningObjective}` : ""}

${contextBlock}

Return one valid JSON object with this top-level shape:
{
  "reading": { ...normal reading output... },
  "worldContext": { ... },
  "formulaLinks": [ ... ],
  "reusedVocabulary": ["word1", "word2"],
  "reusedBlueprintIds": ["bp_01", "bp_02"]
}

Rules:
- The reading must have exactly 1 readingSections entry.
- It should contain exactly ${sentenceRange} sentences.
- Average sentence length should be about ${wordsPerSentence}.
- Reuse seeded formulas in key teaching moments, not every sentence.
- Reuse seeded vocabulary where natural, but invent extra language when needed.
- Return JSON only.
`.trim();
}

function buildBlueprintsUserPrompt(body: any, cefrLabel: string, difficultyLabel: string): string {
  const levelMeta = CEFR_LEVELS[cefrLabel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;
  const contextBlock = buildSupersetBlueprintsUserContext({
    wordBank: body.wordBank || [],
    anchorVocabulary: body.anchorVocabulary || [],
    topicDNA: body.topicDNA,
    blueprintManifest: body.blueprintManifest || [],
    scenarioContext: body.scenarioContext,
    worldContext: body.worldContext,
    formulaLinks: body.formulaLinks || [],
    narrativeHandoff: body.narrativeHandoff,
  });

  return `
Generate the superset Blueprints stage.

Target Language: ${body.targetLanguage}
Native Language: ${body.nativeLanguage}
Scenario: ${body.topic || body.topicDNA?.canonicalTopic || "Connected scenario"}
CEFR Level: ${cefrLabel} (${levelMeta.name}) — ${levelMeta.canDo}
Difficulty: ${difficultyLabel}

${contextBlock}

Return one valid JSON object with this top-level shape:
{
  "lesson": {
    "title": "string",
    "duration": "string",
    "objectives": ["obj1", "obj2"],
    "init_data": {
      "courseTitle": "string",
      "overview": "string",
      "situation_description": "string",
      "eavesdrop_dialogue": [ ... ],
      "archetype_previews": [ ... ]
    },
    "vocabulary": []
  },
  "reusedVocabulary": ["word1", "word2"],
  "reusedBlueprintIds": ["bp_01", "bp_02"],
  "derivedCharacterIds": ["char_01"]
}

Rules:
- Keep the blueprint scenario in the same world family as the reading.
- Reuse known setting, tone, and social frame where helpful.
- Archetypes may be derived from reading characters or strongly inspired by them.
- Do not force formulas into every line of dialogue.
- Return JSON only.
`.trim();
}

Deno.serve(async (req: Request) => {
  const corsHeaders = createCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Unauthorized: Missing Authorization header");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      throw new Error("Unauthorized: Invalid token");
    }

    const body = await req.json();
    const {
      stage,
      topic,
      targetLanguage,
      nativeLanguage,
      difficulty,
      cefrLevel,
      theme,
      genre,
      readingTheme,
      readingMode,
      learningObjective,
    } = body;

    if (!stage || !["vocab", "cheat_codes", "reading", "blueprints"].includes(stage)) {
      throw new Error("Invalid stage. Expected one of: vocab, cheat_codes, reading, blueprints.");
    }

    const { error: limitError } = await supabaseClient.rpc("check_and_increment_usage", {
      feature_name: "ai_generations",
      increment_amount: 1,
    });

    if (limitError) {
      throw new Error(`Usage Limit Reached: ${limitError.message}`);
    }

    let providerName = "gemini";
    let modelName = "gemini-2.5-flash-lite";

    try {
      const { data: configRow } = await supabaseClient
        .from("app_config")
        .select("value")
        .eq("key", "llm_provider")
        .single();

      if (configRow?.value) {
        const config = configRow.value as ProviderConfig;
        const effectiveProvider = config.active_provider || "gemini";

        if (config.scope === "admin_only") {
          const { data: profile } = await supabaseClient
            .from("profiles")
            .select("is_admin")
            .eq("id", user.id)
            .single();

          providerName = profile?.is_admin ? effectiveProvider : "gemini";
        } else {
          providerName = effectiveProvider;
        }

        const providerEntry = config.providers?.[providerName];
        if (providerEntry?.model) {
          modelName = providerEntry.model;
        }
      }
    } catch (e) {
      console.warn("[SUPERSET] Could not fetch provider config:", e);
    }

    console.log(`[SUPERSET] Using provider ${providerName} with model ${modelName}`);

    const llmProvider = createProvider(providerName, modelName);
    const cefrLabel =
      cefrLevel || (["A1", "A2", "B1", "B2", "C1", "C2"].includes(difficulty) ? difficulty : "B1");
    const difficultyLabel = difficulty || "Intermediate";
    const levelMeta = CEFR_LEVELS[cefrLabel as keyof typeof CEFR_LEVELS] || CEFR_LEVELS.B1;

    let systemPrompt = "";
    let userPrompt = "";

    switch (stage) {
      case "vocab": {
        const selectedRules =
          GRAMMAR_RULES[targetLanguage] ||
          `
- Provide a similarly comprehensive list of the 5-10 most important grammatical forms for the detected language and Part of Speech (POS).
- Include essential conjugations, gender variations, case endings, or core forms that best support learning.
- Include native translations for every form.
`;

        const targetLevelRules =
          CEFR_ADAPTATION_NOTES?.vocab?.[cefrLabel as keyof typeof CEFR_ADAPTATION_NOTES.vocab] || "";

        const baseSystemPrompt = applyPromptVars(SYSTEM_PROMPT_VOCAB, {
          targetLanguage,
          sourceLanguage: nativeLanguage,
          targetLevel: cefrLabel,
          targetLevelRules,
          grammarRules: selectedRules,
        });

        systemPrompt = buildSupersetVocabSystemPrompt(baseSystemPrompt);
        userPrompt = buildVocabUserPrompt(body, cefrLabel, difficultyLabel);
        break;
      }

      case "cheat_codes": {
        const targetLevelRules =
          CEFR_ADAPTATION_NOTES?.cheat_codes?.[
            cefrLabel as keyof typeof CEFR_ADAPTATION_NOTES.cheat_codes
          ] || "";

        const baseSystemPrompt = applyPromptVars(SYSTEM_PROMPT_CHEAT_CODES_PHASE_1_STRUCTURAL, {
          targetLanguage,
          sourceLanguage: nativeLanguage,
          targetLevel: cefrLabel,
          targetLevelRules,
        });

        systemPrompt = buildSupersetCheatCodesSystemPrompt(baseSystemPrompt);
        if (body.excludedGrammarText) {
          systemPrompt = `GRAMMAR CURRICULUM AWARENESS
The learner has already been introduced to the following grammar concepts:
${body.excludedGrammarText}

INSTRUCTION:
1. PRIORITIZE teaching new, verified grammar structures appropriate for their CEFR level.
2. Maintain academic rigor: NEVER invent, hallucinate, or fabricate grammar rules. Only teach standard, documented ${targetLanguage} grammar.
3. If the topic requires it, you MAY reuse previously learned concepts, but you MUST present them in a more advanced, nuanced, or complex context (e.g., edge cases, exceptions, or combinations).
\n` + systemPrompt;
        }
        userPrompt = buildCheatCodesUserPrompt(body, cefrLabel, difficultyLabel);
        break;
      }

      case "reading": {
        const baseSystemPrompt = applyPromptVars(SYSTEM_PROMPT_READING_V2, {
          targetLanguage,
          sourceLanguage: nativeLanguage,
          targetLevel: cefrLabel,
        });

        systemPrompt = buildSupersetReadingSystemPrompt(baseSystemPrompt);
        userPrompt = buildReadingUserPrompt(body, cefrLabel, difficultyLabel);
        break;
      }

      case "blueprints": {
        const targetLevelRules =
          CEFR_ADAPTATION_NOTES?.blueprint?.[
            cefrLabel as keyof typeof CEFR_ADAPTATION_NOTES.blueprint
          ] || "";

        const baseSystemPrompt = applyPromptVars(SYSTEM_PROMPT_BLUEPRINT_INIT, {
          targetLanguage,
          sourceLanguage: nativeLanguage,
          targetLevel: cefrLabel,
          targetLevelRules,
        });

        systemPrompt = buildSupersetBlueprintsSystemPrompt(baseSystemPrompt);
        userPrompt = buildBlueprintsUserPrompt(body, cefrLabel, difficultyLabel);
        break;
      }
    }

    try {
      const rawText = await llmProvider.generate(systemPrompt, userPrompt);
      const parsed = parseJsonSafely(rawText);
      const normalized = normalizeStageResponse(stage, parsed, {
        ...body,
        topic,
        targetLanguage,
        nativeLanguage,
        difficulty: difficultyLabel,
        cefrLevel: cefrLabel,
        theme,
        genre,
        readingTheme,
        readingMode,
        learningObjective,
      });

      return new Response(JSON.stringify({ stage, data: normalized }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (primaryError) {
      console.warn(
        `[SUPERSET] Primary provider ${providerName} (${modelName}) failed. Retrying with backup Gemini.`,
        primaryError,
      );

      const backupProvider = createProvider("gemini", "gemini-2.5-flash-lite");
      const rawText = await backupProvider.generate(systemPrompt, userPrompt);
      const parsed = parseJsonSafely(rawText);
      const normalized = normalizeStageResponse(stage, parsed, {
        ...body,
        topic,
        targetLanguage,
        nativeLanguage,
        difficulty: difficultyLabel,
        cefrLevel: cefrLabel,
        theme,
        genre,
        readingTheme,
        readingMode,
        learningObjective,
      });

      return new Response(JSON.stringify({ stage, data: normalized }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  } catch (error) {
    console.error("[SUPERSET] Generation error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);

    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: errorMessage.includes("Unauthorized") ? 401 : 500,
    });
  }
});
