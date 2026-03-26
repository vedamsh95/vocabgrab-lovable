/**
 * Superset prompt add-ons and builders
 *
 * This file is intentionally SMALL and additive.
 * It does NOT replace the main prompt system in `generate-ai/prompts.ts`.
 * Instead, it provides:
 *
 * 1. shared "soft reuse" rules for superset generation
 * 2. stage-specific addon blocks for Vocab / Cheat Codes / Reading / Blueprints
 * 3. helper builders for injecting structured superset context into user prompts
 *
 * Philosophy:
 * - Prefer coherence, not forced reuse
 * - Prefer quality and CEFR fit over rigid consistency
 * - Reuse seeded vocab / formulas / world context where natural
 * - Allow the model to invent when needed for realism and pedagogy
 */

export const SUPERSET_SHARED_GENERATION_PRINCIPLES = `
## SUPERSET GENERATION PRINCIPLES

You are generating content for a CONNECTED language-learning superset.

Priority order:
1. Naturalness and teaching quality
2. CEFR appropriateness
3. Topic coherence
4. Reuse of seeded vocabulary, formulas, and world context
5. Completeness of schema

This means:
- Reuse seeded material where it improves continuity and pedagogy.
- Do NOT force reuse if it harms realism, clarity, or sentence quality.
- You MAY introduce additional vocabulary, grammar, transitions, and dialogue structures when needed for fluency, coherence, or cultural authenticity.
- Treat seeded vocabulary and formulas as anchors and preferences, not as a prison.
`;

export const SUPERSET_SHARED_SOFT_REUSE_RULES = `
## SOFT REUSE RULES

- Prefer seeded vocabulary where natural.
- Prefer known formulas in major teaching moments.
- Prefer known world context, characters, and social setting when continuing a scenario.
- You do NOT need to use every seeded word.
- You do NOT need to use only the provided formulas.
- You do NOT need to map every sentence to a known formula.
- If a better sentence, explanation, or dialogue move requires extra language, invent it.
`;

export const SUPERSET_REUSE_TARGET_GUIDANCE = `
## COVERAGE TARGET GUIDANCE

These are target ranges, not hard constraints:

- Cheat Codes should naturally reuse roughly 8-10 seeded vocabulary items.
- Reading should naturally reuse roughly 10-15 seeded vocabulary items.
- Reading should explicitly demonstrate roughly 3-5 seeded formulas in key teaching sentences.
- Blueprints should naturally reuse roughly 4-7 seeded vocabulary items.
- Blueprints should operationalize roughly 2-4 seeded formulas in practical interaction.

Across the full superset, aim for broad meaningful reuse, but never sacrifice naturalness just to hit a number.
`;

export const SUPERSET_VOCAB_ADDON = `
## SUPERSET VOCAB ADDON

In addition to the normal vocabulary and flashcards output, also generate:

1. "topicDNA"
2. "anchorVocabulary"

Return them in this shape:

{
  "topicDNA": {
    "topicTitle": "Clean human-readable topic title",
    "canonicalTopic": "Normalized topic label",
    "scenarioSummary": "1-2 sentence practical summary of the real-world situation learners are preparing for",
    "themeKeywords": ["keyword1", "keyword2", "keyword3"],
    "suggestedSettings": ["setting 1", "setting 2"],
    "communicativeGoals": ["goal 1", "goal 2", "goal 3"],
    "toneGuidance": "Short note on expected tone/register"
  },
  "anchorVocabulary": ["word1", "word2", "word3"]
}

Rules:
- "anchorVocabulary" should be a SIMPLE ARRAY OF STRINGS containing the MOST reusable words.
- Choose 10-15 high-priority anchor items from the main vocabulary list.
- Do NOT provide translations or reasons here; just the words.
`;

export const SUPERSET_CHEAT_CODES_ADDON = `
## SUPERSET CHEAT CODES ADDON

You will receive:
- seeded vocabulary from the superset vocab stage
- anchor vocabulary (the highest-priority reusable words)
- topic DNA describing the real-world communicative frame

Use that material as guidance.

Additional output requirements:
1. Produce the normal Cheat Codes lesson output.
2. Also produce:
   - "blueprintManifest"
   - "scenarioContext"
   - "reusedVocabulary"

Return these additional fields in this shape:

{
  "blueprintManifest": [
    {
      "id": "bp_01",
      "name": "Formula / pattern name",
      "structureFormula": "The exact structure formula",
      "exampleSentence": "Representative target-language sentence",
      "translation": "Translation of the representative sentence",
      "usageScenario": "When this formula is naturally useful",
      "grammarFocus": ["tag1", "tag2"],
      "priority": "primary | secondary"
    }
  ],
  "scenarioContext": {
    "label": "Short scenario label",
    "summary": "1-2 sentence situational frame for downstream modules",
    "location": "Optional specific location",
    "socialFrame": "Optional note on formality / social dynamic",
    "situations": [
      {
        "context": "Short setup",
        "targetSentence": "Target-language sentence",
        "translation": "Native translation",
        "grammarToolUsed": "Pattern name",
        "blueprintId": "bp_01"
      }
    ]
  },
  "reusedVocabulary": ["word1", "word2", "word3"]
}

Rules:
- Reuse seeded vocabulary where natural, especially anchor vocabulary.
- Do NOT force all seeded words into examples.
- The 5 main formulas should be useful, teachable, and transferable.
- Additional support language is allowed whenever needed to make examples natural.
`;

export const SUPERSET_READING_ADDON = `
## SUPERSET READING ADDON

You will receive:
- seeded vocabulary
- anchor vocabulary
- blueprint manifest from Cheat Codes
- optional scenario context

Use them to create a connected reading experience.

Additional output requirements:
1. Produce the normal Reading output.
2. Also produce:
   - "worldContext"
   - "formulaLinks"
   - "reusedVocabulary"
   - "reusedBlueprintIds"
   - "narrativeHandoff"

Return these additional fields in this shape:

{
  "worldContext": {
    "title": "Optional title for the world / scene",
    "setting": "Clear scene description",
    "theme": "Broad theme",
    "subThemes": ["subtheme1", "subtheme2"],
    "summary": "Short summary of the world/story frame",
    "characters": [
      {
        "id": "char_01",
        "name": "Character name",
        "personality": "Personality summary",
        "role": "protagonist | secondary | narrator",
        "background": "Optional background",
        "speechStyle": "Optional speech style",
        "catchphrase": "Optional catchphrase"
      }
    ],
    "culturalNotes": [
      {
        "topic": "Cultural topic",
        "description": "Explanation",
        "realWorldApplication": "How the learner applies this"
      }
    ],
    "keyVocabulary": [
      {
        "word": "word",
        "translation": "meaning",
        "context": "usage context"
      }
    ],
    "grammarPatterns": ["pattern1", "pattern2"]
  },
  "formulaLinks": [
    {
      "sentenceId": "sent_1",
      "blueprintId": "bp_01",
      "blueprintName": "Pattern name",
      "structureFormula": "Exact formula",
      "linkStrength": "explicit | supporting"
    }
  ],
  "reusedVocabulary": ["word1", "word2"],
  "reusedBlueprintIds": ["bp_01", "bp_03"],
  "narrativeHandoff": "A 1-2 sentence description of exactly where the story ends, serving as the immediate starting prompt for the subsequent interactive roleplay phase."
}

Rules:
- The reading must remain natural and coherent first.
- Do NOT force every sentence to use seeded vocabulary.
- Do NOT force every sentence to map to a blueprint.
- Instead, use seeded formulas in the strongest teaching moments.
- Several key sentences should clearly demonstrate known formulas, but the rest of the passage may use whatever language best supports realism and flow.
- You may add extra vocabulary, transitions, and structures whenever needed.
`;

export const SUPERSET_BLUEPRINTS_ADDON = `
## SUPERSET BLUEPRINTS ADDON

You will receive:
- seeded vocabulary
- anchor vocabulary
- blueprint manifest
- optional scenario context from Cheat Codes
- world context from Reading
- optional sentence-to-formula links from Reading

Use them to create an applied conversational training layer that feels like it belongs to the SAME world.

Additional output requirements:
1. Produce the normal Blueprint output.
2. Also produce:
   - "reusedVocabulary"
   - "reusedBlueprintIds"
   - "derivedCharacterIds"

Return these additional fields in this shape:

{
  "reusedVocabulary": ["word1", "word2"],
  "reusedBlueprintIds": ["bp_01", "bp_04"],
  "derivedCharacterIds": ["char_01", "char_02"]
}

Rules:
- Keep the blueprint scenario in the same world family as the reading.
- Reuse setting, tone, and social frame where helpful.
- Archetypes may be derived from reading characters or strongly inspired by them.
- Grammar hacks should align with the known formulas when relevant.
- Do NOT make the dialogue robotic by forcing formulas into every turn.
- You may introduce additional filler, repair strategies, politeness language, and spontaneous conversation structures whenever needed.
`;

export function buildSupersetStagePreamble(stageName: string): string {
  return [
    `## SUPERSET STAGE: ${stageName.toUpperCase()}`,
    SUPERSET_SHARED_GENERATION_PRINCIPLES.trim(),
    SUPERSET_SHARED_SOFT_REUSE_RULES.trim(),
    SUPERSET_REUSE_TARGET_GUIDANCE.trim(),
  ].join('\n\n');
}

export function buildWordBankSection(
  vocabulary: Array<{
    word: string;
    translation: string;
    partOfSpeech?: string;
    exampleSentence?: string;
  }>,
): string {
  if (!vocabulary?.length) {
    return '## SEEDED VOCABULARY\nNone provided.';
  }

  const words = vocabulary.map((item) => item.word).filter(Boolean);
  return ['## SEEDED VOCABULARY (Reuse where natural)', words.join(', ')].join('\n');
}

export function buildAnchorVocabularySection(
  anchors: Array<{
    word: string;
    translation: string;
    role: string;
    reason?: string;
  }>,
): string {
  if (!anchors?.length) {
    return '## ANCHOR VOCABULARY\nNone provided.';
  }

  const words = anchors.map((item) => item.word).filter(Boolean);
  return ['## ANCHOR VOCABULARY (High Priority for Reuse)', words.join(', ')].join('\n');
}

export function buildTopicDNASection(topicDNA: {
  topicTitle: string;
  canonicalTopic: string;
  scenarioSummary: string;
  themeKeywords: string[];
  suggestedSettings: string[];
  communicativeGoals: string[];
  toneGuidance?: string;
}): string {
  return [
    '## TOPIC DNA',
    `Topic Title: ${topicDNA.topicTitle}`,
    `Canonical Topic: ${topicDNA.canonicalTopic}`,
    `Scenario Summary: ${topicDNA.scenarioSummary}`,
    `Theme Keywords: ${topicDNA.themeKeywords.join(', ') || 'None'}`,
    `Suggested Settings: ${topicDNA.suggestedSettings.join(', ') || 'None'}`,
    `Communicative Goals: ${topicDNA.communicativeGoals.join(', ') || 'None'}`,
    `Tone Guidance: ${topicDNA.toneGuidance || 'None'}`,
  ].join('\n');
}

export function buildBlueprintManifestSection(
  manifest: Array<{
    id: string;
    name: string;
    structureFormula: string;
    exampleSentence?: string;
    translation?: string;
    usageScenario?: string;
    priority?: string;
  }>,
): string {
  if (!manifest.length) {
    return '## BLUEPRINT MANIFEST\nNone provided.';
  }

  const header = '| ID | Name | Formula | Example | Translation | Usage | Priority |';
  const divider = '|---|---|---|---|---|---|---|';
  const rows = manifest.map(
    (item) =>
      `| ${item.id} | ${item.name} | ${item.structureFormula} | ${item.exampleSentence || ''} | ${
        item.translation || ''
      } | ${item.usageScenario || ''} | ${item.priority || ''} |`,
  );

  return ['## BLUEPRINT MANIFEST', header, divider, ...rows].join('\n');
}

export function buildScenarioContextSection(scenarioContext?: {
  label: string;
  summary: string;
  location?: string;
  socialFrame?: string;
  situations: Array<{
    context: string;
    targetSentence: string;
    translation: string;
    grammarToolUsed?: string;
    blueprintId?: string;
  }>;
}): string {
  if (!scenarioContext) {
    return '## SCENARIO CONTEXT\nNone provided.';
  }

  const lines = [
    '## SCENARIO CONTEXT',
    `Label: ${scenarioContext.label}`,
    `Summary: ${scenarioContext.summary}`,
    `Location/Social: ${scenarioContext.location || 'N/A'} / ${scenarioContext.socialFrame || 'N/A'}`,
    '\n### Situations:',
    '| Context | Sentence | Translation | Grammar Tool | Blueprint ID |',
    '|---|---|---|---|---|',
  ];

  scenarioContext.situations.forEach((situation) => {
    lines.push(
      `| ${situation.context} | ${situation.targetSentence} | ${situation.translation} | ${
        situation.grammarToolUsed || ''
      } | ${situation.blueprintId || ''} |`,
    );
  });

  return lines.join('\n');
}

export function buildWorldContextSection(worldContext: {
  title?: string;
  setting: string;
  theme?: string;
  subThemes?: string[];
  summary?: string;
  characters: Array<{
    id: string;
    name: string;
    personality: string;
    role: string;
    background?: string;
    speechStyle?: string;
    catchphrase?: string;
  }>;
  culturalNotes: Array<{
    topic: string;
    description: string;
    realWorldApplication?: string;
  }>;
  grammarPatterns?: string[];
}): string {
  const characterLines =
    worldContext.characters.length > 0
      ? [
          '| ID | Name | Personality | Role | Background | Speech Style | Catchphrase |',
          '|---|---|---|---|---|---|---|',
          ...worldContext.characters.map((c) => `| ${c.id} | ${c.name} | ${c.personality} | ${c.role} | ${c.background || ''} | ${c.speechStyle || ''} | ${c.catchphrase || ''} |`)
        ]
      : ['None'];

  const culturalLines =
    worldContext.culturalNotes.length > 0
      ? [
          '| Topic | Description | Real-World Application |',
          '|---|---|---|',
          ...worldContext.culturalNotes.map((n) => `| ${n.topic} | ${n.description} | ${n.realWorldApplication || ''} |`)
        ]
      : ['None'];

  return [
    '## WORLD CONTEXT',
    `Title: ${worldContext.title || 'N/A'}`,
    `Setting: ${worldContext.setting}`,
    `Theme: ${worldContext.theme || 'N/A'}`,
    `Sub-Themes: ${(worldContext.subThemes || []).join(', ') || 'None'}`,
    `Summary: ${worldContext.summary || 'N/A'}`,
    `Grammar Patterns: ${(worldContext.grammarPatterns || []).join(', ') || 'None'}`,
    '\nCharacters:',
    ...characterLines,
    '\nCultural Notes:',
    ...culturalLines,
  ].join('\n');
}

export function buildFormulaLinksSection(
  formulaLinks: Array<{
    sentenceId: string;
    blueprintId: string;
    blueprintName: string;
    structureFormula: string;
    linkStrength: string;
    rationale?: string;
  }>,
): string {
  if (!formulaLinks.length) {
    return '## FORMULA LINKS\nNone provided.';
  }

  const lines = formulaLinks.map(
    (link) =>
      `- [${link.linkStrength}] **${link.sentenceId}** -> **${link.blueprintId}** (${link.blueprintName}) | Formula: ${link.structureFormula}`,
  );

  return ['## FORMULA LINKS', ...lines].join('\n');
}

export function buildSupersetVocabSystemPrompt(baseSystemPrompt: string): string {
  return [baseSystemPrompt.trim(), buildSupersetStagePreamble('vocab'), SUPERSET_VOCAB_ADDON.trim()]
    .filter(Boolean)
    .join('\n\n');
}

export function buildSupersetCheatCodesSystemPrompt(baseSystemPrompt: string): string {
  return [
    baseSystemPrompt.trim(),
    buildSupersetStagePreamble('cheat_codes'),
    SUPERSET_CHEAT_CODES_ADDON.trim(),
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function buildSupersetReadingSystemPrompt(baseSystemPrompt: string): string {
  return [
    baseSystemPrompt.trim(),
    buildSupersetStagePreamble('reading'),
    SUPERSET_READING_ADDON.trim(),
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function buildSupersetBlueprintsSystemPrompt(baseSystemPrompt: string): string {
  return [
    baseSystemPrompt.trim(),
    buildSupersetStagePreamble('blueprints'),
    SUPERSET_BLUEPRINTS_ADDON.trim(),
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function buildSupersetCheatCodesUserContext(input: {
  wordBank: Array<{
    word: string;
    translation: string;
    partOfSpeech?: string;
    exampleSentence?: string;
  }>;
  anchorVocabulary: Array<{
    word: string;
    translation: string;
    role: string;
    reason?: string;
  }>;
  topicDNA: {
    topicTitle: string;
    canonicalTopic: string;
    scenarioSummary: string;
    themeKeywords: string[];
    suggestedSettings: string[];
    communicativeGoals: string[];
    toneGuidance?: string;
  };
}): string {
  return [
    buildWordBankSection(input.wordBank),
    buildAnchorVocabularySection(input.anchorVocabulary),
    buildTopicDNASection(input.topicDNA),
  ].join('\n\n');
}

export function buildSupersetReadingUserContext(input: {
  wordBank: Array<{
    word: string;
    translation: string;
    partOfSpeech?: string;
    exampleSentence?: string;
  }>;
  anchorVocabulary: Array<{
    word: string;
    translation: string;
    role: string;
    reason?: string;
  }>;
  topicDNA: {
    topicTitle: string;
    canonicalTopic: string;
    scenarioSummary: string;
    themeKeywords: string[];
    suggestedSettings: string[];
    communicativeGoals: string[];
    toneGuidance?: string;
  };
  blueprintManifest: Array<{
    id: string;
    name: string;
    structureFormula: string;
    exampleSentence?: string;
    translation?: string;
    usageScenario?: string;
    priority?: string;
  }>;
  scenarioContext?: {
    label: string;
    summary: string;
    location?: string;
    socialFrame?: string;
    situations: Array<{
      context: string;
      targetSentence: string;
      translation: string;
      grammarToolUsed?: string;
      blueprintId?: string;
    }>;
  };
}): string {
  return [
    buildWordBankSection(input.wordBank),
    buildAnchorVocabularySection(input.anchorVocabulary),
    buildTopicDNASection(input.topicDNA),
    buildBlueprintManifestSection(input.blueprintManifest),
    buildScenarioContextSection(input.scenarioContext),
  ].join('\n\n');
}

export function buildSupersetBlueprintsUserContext(input: {
  wordBank: Array<{
    word: string;
    translation: string;
    partOfSpeech?: string;
    exampleSentence?: string;
  }>;
  anchorVocabulary: Array<{
    word: string;
    translation: string;
    role: string;
    reason?: string;
  }>;
  topicDNA: {
    topicTitle: string;
    canonicalTopic: string;
    scenarioSummary: string;
    themeKeywords: string[];
    suggestedSettings: string[];
    communicativeGoals: string[];
    toneGuidance?: string;
  };
  blueprintManifest: Array<{
    id: string;
    name: string;
    structureFormula: string;
    exampleSentence?: string;
    translation?: string;
    usageScenario?: string;
    priority?: string;
  }>;
  scenarioContext?: {
    label: string;
    summary: string;
    location?: string;
    socialFrame?: string;
    situations: Array<{
      context: string;
      targetSentence: string;
      translation: string;
      grammarToolUsed?: string;
      blueprintId?: string;
    }>;
  };
  worldContext: {
    title?: string;
    setting: string;
    theme?: string;
    subThemes?: string[];
    summary?: string;
    characters: Array<{
      id: string;
      name: string;
      personality: string;
      role: string;
      background?: string;
      speechStyle?: string;
      catchphrase?: string;
    }>;
    culturalNotes: Array<{
      topic: string;
      description: string;
      realWorldApplication?: string;
    }>;
    grammarPatterns?: string[];
  };
  formulaLinks?: Array<{
    sentenceId: string;
    blueprintId: string;
    blueprintName: string;
    structureFormula: string;
    linkStrength: string;
    rationale?: string;
  }>;
  narrativeHandoff?: string;
}): string {
  return [
    buildWordBankSection(input.wordBank),
    buildAnchorVocabularySection(input.anchorVocabulary),
    buildTopicDNASection(input.topicDNA),
    buildBlueprintManifestSection(input.blueprintManifest),
    buildScenarioContextSection(input.scenarioContext),
    buildWorldContextSection(input.worldContext),
    buildFormulaLinksSection(input.formulaLinks || []),
    buildNarrativeHandoffSection(input.narrativeHandoff),
  ].filter(Boolean).join('\n\n');
}

export function buildNarrativeHandoffSection(handoff?: string): string {
  if (!handoff || handoff.trim() === '') return '';
  return [
    '## NARRATIVE HANDOFF / CONTINUITY TRIGGER',
    'The reading stage just concluded with the following moment:',
    handoff.trim(),
    '',
    'CRITICAL INSTRUCTION: You MUST start the roleplay and blueprints scenarios exactly from this narrative moment to maintain a seamless continuity.'
  ].join('\n');
}
