import { v4 as uuidv4 } from 'uuid';
import { getFormattedExclusionList, getAllSets, getFormattedGrammarExclusionList } from './storage';
import { studySetService } from './studySetService';
import { supersetService } from './supersetService';
import type {
  SupersetBaseParams,
  SupersetBlueprintsStageResult,
  SupersetBuildResult,
  SupersetCheatCodesStageResult,
  SupersetContext,
  SupersetProgressEvent,
  SupersetReadingStageResult,
  SupersetStudySet,
  SupersetVocabStageResult,
} from '../types/superset';
import type { BlueprintLesson, ReadingContent } from '../types/schema';

export interface RunSupersetOptions {
  userId: string;
  onProgress?: (event: SupersetProgressEvent) => void;
}

const DEFAULT_REUSE_GUIDANCE = {
  cheatCodesVocabulary: { min: 4, max: 8 },
  readingVocabulary: { min: 6, max: 10 },
  readingFormulas: { min: 3, max: 5 },
  blueprintsVocabulary: { min: 4, max: 7 },
  blueprintsFormulas: { min: 2, max: 4 },
} as const;

function emitProgress(onProgress: RunSupersetOptions['onProgress'], event: SupersetProgressEvent) {
  onProgress?.(event);
}

function normalizeReadingSection(
  reading: ReadingContent,
  fallbackTitle: string,
  targetLanguage: string,
) {
  if (reading.metadata && (reading as any).readingSections && !(reading as any).title) {
    const parsed = reading as any;
    const sections = (parsed.readingSections || []).map((section: any) => ({
      ...section,
      targetLanguage: section.targetLanguage || parsed.targetLanguage || targetLanguage,
      metadata: {
        ...parsed.metadata,
        ...section.metadata,
      },
      comprehensionQuestions: section.comprehensionQuestions || parsed.comprehensionQuestions || [],
      conversationContext: section.conversationContext || parsed.conversationContext || null,
      srsData: section.srsData || parsed.srsData || null,
      culturalNotes: section.culturalNotes || parsed.culturalNotes || [],
      id: section.id || uuidv4(),
      mode: section.mode || parsed.mode || 'Story',
    }));

    return sections[0] || null;
  }

  return {
    ...reading,
    id: reading.id || uuidv4(),
    mode: reading.mode || 'Story',
    title: reading.title || fallbackTitle,
    targetLanguage: reading.targetLanguage || targetLanguage,
  };
}

function normalizeReadingOutput(
  stageResult: SupersetReadingStageResult,
  fallbackTitle: string,
  targetLanguage: string,
): ReadingContent[] {
  const raw = stageResult.reading as any;

  if (Array.isArray(raw?.readingSections)) {
    const parsed = raw;
    return (parsed.readingSections || []).map((section: any) => ({
      ...section,
      title: section.title || parsed.title || fallbackTitle,
      targetLanguage: section.targetLanguage || parsed.targetLanguage || targetLanguage,
      metadata: {
        ...(parsed.metadata || {}),
        ...(section.metadata || {}),
      },
      comprehensionQuestions: section.comprehensionQuestions || parsed.comprehensionQuestions || [],
      conversationContext: section.conversationContext || parsed.conversationContext || null,
      srsData: section.srsData || parsed.srsData || null,
      culturalNotes: section.culturalNotes || parsed.culturalNotes || [],
      id: section.id || uuidv4(),
      mode: section.mode || parsed.mode || 'Story',
    }));
  }

  const section = normalizeReadingSection(stageResult.reading, fallbackTitle, targetLanguage);
  return section ? [section] : [];
}

function buildBlueprintLesson(
  blueprintStage: SupersetBlueprintsStageResult,
  params: SupersetBaseParams,
): BlueprintLesson[] {
  const lesson = blueprintStage.lesson;
  if (!lesson) return [];

  return [
    {
      ...lesson,
      title: lesson.title || params.topic,
      duration: lesson.duration || '15-20 min',
      objectives: Array.isArray(lesson.objectives) ? lesson.objectives : [],
      vocabulary: Array.isArray(lesson.vocabulary) ? lesson.vocabulary : [],
    },
  ];
}

function buildSupersetMetadata(context: SupersetContext) {
  return {
    version: 'v1' as const,
    pipeline: 'superset' as const,
    createdAt: new Date().toISOString(),
    topicDNA: context.vocab?.topicDNA || {
      topicTitle: context.params.topic,
      canonicalTopic: context.params.topic,
      scenarioSummary: `Connected superset for ${context.params.topic}.`,
      themeKeywords: [context.params.topic],
      suggestedSettings: ['General scenario'],
      communicativeGoals: ['Build connected understanding across modules'],
      toneGuidance: 'Natural and CEFR-appropriate.',
    },
    anchorVocabulary: context.vocab?.anchorVocabulary || [],
    blueprintManifest: context.cheatCodes?.blueprintManifest || [],
    worldContext: context.reading?.worldContext,
    formulaLinks: context.reading?.formulaLinks || [],
    narrativeHandoff: context.reading?.narrativeHandoff,
    reuseGuidance: context.reuseGuidance,
  };
}

function assembleStudySet(context: SupersetContext): SupersetStudySet {
  const vocabStage = context.vocab as SupersetVocabStageResult;
  const cheatCodesStage = context.cheatCodes as SupersetCheatCodesStageResult;
  const readingStage = context.reading as SupersetReadingStageResult;
  const blueprintsStage = context.blueprints as SupersetBlueprintsStageResult;

  const title = vocabStage?.title || context.params.topic;

  const targetLanguage = vocabStage?.targetLanguage || context.params.targetLanguage;

  const readingSections = readingStage
    ? normalizeReadingOutput(readingStage, title, targetLanguage)
    : [];

  return {
    id: uuidv4(),
    title,
    targetLanguage,
    difficulty: vocabStage?.difficulty || context.params.difficulty || context.params.cefrLevel,
    cefrLevel: context.params.cefrLevel,
    createdAt: new Date().toISOString(),
    vocabulary: vocabStage?.vocabulary || [],
    flashcards: vocabStage?.flashcards || [],
    readingSections,
    grammarLessons: cheatCodesStage?.lesson ? [cheatCodesStage.lesson] : [],
    blueprints: blueprintsStage ? buildBlueprintLesson(blueprintsStage, context.params) : [],
    courseInfo: {
      overview:
        context.vocab?.topicDNA?.scenarioSummary ||
        context.reading?.worldContext?.summary ||
        `Connected superset for ${context.params.topic}.`,
      proficiencyLevel: context.params.cefrLevel,
      learningStyle: 'Superset',
    },
    isSuperset: true,
    supersetMeta: buildSupersetMetadata(context),
  };
}

export async function runSupersetGeneration(
  params: SupersetBaseParams,
  options: RunSupersetOptions,
): Promise<SupersetBuildResult> {
  const { userId, onProgress } = options;

  const context: SupersetContext = {
    params,
    reuseGuidance: { ...DEFAULT_REUSE_GUIDANCE },
  };

  emitProgress(onProgress, {
    step: 'vocab',
    status: 'running',
    message: 'Analyzing your history to prevent duplicates...',
    progressPercent: 10,
  });

  // Calculate deduplication block
  const allVocabSets = getAllSets(userId).filter(
    (s) =>
      Array.isArray(s.vocabulary) &&
      s.vocabulary.length > 0 &&
      s.targetLanguage?.toLowerCase() === params.targetLanguage?.toLowerCase(),
  );

  const excludedWordsText = getFormattedExclusionList(userId, allVocabSets);

  emitProgress(onProgress, {
    step: 'vocab',
    status: 'running',
    message: 'Generating shared vocabulary seed...',
    progressPercent: 15,
  });

  const vocabResponse = await supersetService.generateVocab({
    ...params,
    excludedWordsText,
  });
  context.vocab = vocabResponse.data;

  emitProgress(onProgress, {
    step: 'vocab',
    status: 'succeeded',
    message: 'Vocabulary seed ready.',
    progressPercent: 25,
  });

  emitProgress(onProgress, {
    step: 'cheat_codes',
    status: 'running',
    message: 'Building grammar spine from the shared seed...',
    progressPercent: 30,
  });

  const cheatCodesResponse = await supersetService.generateCheatCodes({
    ...params,
    wordBank: context.vocab.vocabulary,
    topicDNA: context.vocab.topicDNA,
    anchorVocabulary: context.vocab.anchorVocabulary,
    reuseGuidance: context.reuseGuidance,
    excludedGrammarText: getFormattedGrammarExclusionList(userId, params.targetLanguage),
  });
  context.cheatCodes = cheatCodesResponse.data;

  emitProgress(onProgress, {
    step: 'cheat_codes',
    status: 'succeeded',
    message: 'Grammar spine ready.',
    progressPercent: 50,
  });

  emitProgress(onProgress, {
    step: 'reading',
    status: 'running',
    message: 'Building reading world from vocab and formulas...',
    progressPercent: 55,
  });

  const readingResponse = await supersetService.generateReading({
    ...params,
    wordBank: context.vocab.vocabulary,
    topicDNA: context.vocab.topicDNA,
    anchorVocabulary: context.vocab.anchorVocabulary,
    blueprintManifest: context.cheatCodes.blueprintManifest,
    scenarioContext: context.cheatCodes.scenarioContext,
    reuseGuidance: context.reuseGuidance,
  });
  context.reading = readingResponse.data;

  emitProgress(onProgress, {
    step: 'reading',
    status: 'succeeded',
    message: 'Reading world ready.',
    progressPercent: 75,
  });

  emitProgress(onProgress, {
    step: 'blueprints',
    status: 'running',
    message: 'Generating applied scenario blueprints...',
    progressPercent: 80,
  });

  const blueprintsResponse = await supersetService.generateBlueprints({
    ...params,
    wordBank: context.vocab.vocabulary,
    topicDNA: context.vocab.topicDNA,
    anchorVocabulary: context.vocab.anchorVocabulary,
    blueprintManifest: context.cheatCodes.blueprintManifest,
    scenarioContext: context.cheatCodes.scenarioContext,
    worldContext: context.reading.worldContext,
    formulaLinks: context.reading.formulaLinks,
    narrativeHandoff: context.reading.narrativeHandoff,
    reuseGuidance: context.reuseGuidance,
  });
  context.blueprints = blueprintsResponse.data;

  emitProgress(onProgress, {
    step: 'blueprints',
    status: 'succeeded',
    message: 'Blueprint scenario ready.',
    progressPercent: 90,
  });

  emitProgress(onProgress, {
    step: 'assemble',
    status: 'running',
    message: 'Assembling the final superset study set...',
    progressPercent: 94,
  });

  const studySet = assembleStudySet(context);

  emitProgress(onProgress, {
    step: 'assemble',
    status: 'succeeded',
    message: 'Superset assembled.',
    progressPercent: 97,
  });

  emitProgress(onProgress, {
    step: 'save',
    status: 'running',
    message: 'Saving the superset study set...',
    progressPercent: 98,
  });

  await studySetService.createSet(studySet, userId);

  emitProgress(onProgress, {
    step: 'save',
    status: 'succeeded',
    message: 'Superset study set saved.',
    progressPercent: 100,
  });

  return {
    context,
    studySet,
  };
}

export const supersetOrchestrator = {
  run: runSupersetGeneration,
};
