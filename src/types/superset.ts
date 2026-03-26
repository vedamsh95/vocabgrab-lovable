import type {
  BlueprintLesson,
  CheatCodeLesson,
  ConversationCharacter,
  CulturalNote,
  Flashcard,
  ReadingContent,
  StudySet,
  VocabItem,
} from './schema';

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type SupersetGenerationStage = 'vocab' | 'cheat_codes' | 'reading' | 'blueprints';

export type SupersetPipelineStep = SupersetGenerationStage | 'assemble' | 'save';

export type SupersetStageStatus = 'idle' | 'running' | 'succeeded' | 'failed';

export interface NumberRange {
  min: number;
  max: number;
}

export interface SupersetBaseParams {
  topic: string;
  targetLanguage: string;
  nativeLanguage: string;
  cefrLevel: CEFRLevel;
  difficulty?: string;
  theme?: string;
  genre?: string;
  readingTheme?: string;
  readingMode?: 'Story' | 'Conversation' | 'News';
  learningObjective?: string;
}

export interface SupersetTopicDNA {
  topicTitle: string;
  canonicalTopic: string;
  scenarioSummary: string;
  themeKeywords: string[];
  suggestedSettings: string[];
  communicativeGoals: string[];
  toneGuidance?: string;
}

export interface SupersetAnchorVocabulary {
  word: string;
  translation: string;
  role: 'core_topic' | 'action' | 'social' | 'descriptor' | 'support';
  reason?: string;
}

export interface SupersetReuseGuidance {
  cheatCodesVocabulary: NumberRange;
  readingVocabulary: NumberRange;
  readingFormulas: NumberRange;
  blueprintsVocabulary: NumberRange;
  blueprintsFormulas: NumberRange;
}

export interface SupersetBlueprintManifestItem {
  id: string;
  name: string;
  structureFormula: string;
  exampleSentence?: string;
  translation?: string;
  usageScenario?: string;
  grammarFocus?: string[];
  priority?: 'primary' | 'secondary';
}

export interface SupersetScenarioSentence {
  context: string;
  targetSentence: string;
  translation: string;
  grammarToolUsed?: string;
  blueprintId?: string;
}

export interface SupersetScenarioContext {
  label: string;
  summary: string;
  location?: string;
  socialFrame?: string;
  situations: SupersetScenarioSentence[];
}

export interface SupersetSentenceFormulaLink {
  sentenceId: string;
  blueprintId: string;
  blueprintName: string;
  structureFormula: string;
  linkStrength: 'explicit' | 'supporting';
  rationale?: string;
}

export interface SupersetWorldContext {
  title?: string;
  setting: string;
  theme?: string;
  subThemes?: string[];
  summary?: string;
  characters: ConversationCharacter[];
  culturalNotes: CulturalNote[];
  keyVocabulary?: { word: string; translation: string; context: string }[];
  grammarPatterns?: string[];
}

export interface SupersetVocabStageResult {
  title: string;
  targetLanguage: string;
  difficulty?: string;
  vocabulary: VocabItem[];
  flashcards: Flashcard[];
  topicDNA: SupersetTopicDNA;
  anchorVocabulary: SupersetAnchorVocabulary[];
}

export interface SupersetCheatCodesStageResult {
  lesson: CheatCodeLesson;
  blueprintManifest: SupersetBlueprintManifestItem[];
  scenarioContext: SupersetScenarioContext;
  reusedVocabulary: string[];
}

export interface SupersetReadingStageResult {
  reading: ReadingContent;
  worldContext: SupersetWorldContext;
  formulaLinks: SupersetSentenceFormulaLink[];
  reusedVocabulary: string[];
  reusedBlueprintIds: string[];
  narrativeHandoff?: string;
}

export interface SupersetBlueprintsStageResult {
  lesson: BlueprintLesson;
  reusedVocabulary: string[];
  reusedBlueprintIds: string[];
  derivedCharacterIds?: string[];
}

export interface SupersetStageResultMap {
  vocab: SupersetVocabStageResult;
  cheat_codes: SupersetCheatCodesStageResult;
  reading: SupersetReadingStageResult;
  blueprints: SupersetBlueprintsStageResult;
}

export type SupersetStageData<TStage extends SupersetGenerationStage> =
  SupersetStageResultMap[TStage];

export interface SupersetContext {
  params: SupersetBaseParams;
  reuseGuidance?: SupersetReuseGuidance;
  vocab?: SupersetVocabStageResult;
  cheatCodes?: SupersetCheatCodesStageResult;
  reading?: SupersetReadingStageResult;
  blueprints?: SupersetBlueprintsStageResult;
}

export interface SupersetMetadata {
  version: 'v1';
  pipeline: 'superset';
  createdAt: string;
  topicDNA: SupersetTopicDNA;
  anchorVocabulary: SupersetAnchorVocabulary[];
  blueprintManifest: SupersetBlueprintManifestItem[];
  worldContext?: SupersetWorldContext;
  formulaLinks?: SupersetSentenceFormulaLink[];
  reuseGuidance?: SupersetReuseGuidance;
}

export type SupersetStudySet = StudySet & {
  isSuperset: true;
  supersetMeta: SupersetMetadata;
};

export interface SupersetBuildResult {
  context: SupersetContext;
  studySet: SupersetStudySet;
}

export interface SupersetStageProgress {
  step: SupersetPipelineStep;
  status: SupersetStageStatus;
  message?: string;
  error?: string;
  startedAt?: string;
  finishedAt?: string;
  progressPercent?: number;
}

export type SupersetProgressMap = Record<SupersetPipelineStep, SupersetStageProgress>;

export interface SupersetProgressEvent {
  step: SupersetPipelineStep;
  status: SupersetStageStatus;
  message?: string;
  error?: string;
  progressPercent?: number;
}

export interface SupersetStageEnvelope<
  TStage extends SupersetGenerationStage,
  TData extends SupersetStageData<TStage>,
> {
  stage: TStage;
  data: TData;
}

export interface SupersetVocabRequest extends SupersetBaseParams {
  stage: 'vocab';
  excludedWordsText?: string;
}

export interface SupersetCheatCodesRequest extends SupersetBaseParams {
  stage: 'cheat_codes';
  wordBank: VocabItem[];
  topicDNA: SupersetTopicDNA;
  anchorVocabulary: SupersetAnchorVocabulary[];
  reuseGuidance?: SupersetReuseGuidance;
  excludedGrammarText?: string;
}

export interface SupersetReadingRequest extends SupersetBaseParams {
  stage: 'reading';
  wordBank: VocabItem[];
  topicDNA: SupersetTopicDNA;
  anchorVocabulary: SupersetAnchorVocabulary[];
  blueprintManifest: SupersetBlueprintManifestItem[];
  scenarioContext?: SupersetScenarioContext;
  reuseGuidance?: SupersetReuseGuidance;
}

export interface SupersetBlueprintsRequest extends SupersetBaseParams {
  stage: 'blueprints';
  wordBank: VocabItem[];
  topicDNA: SupersetTopicDNA;
  anchorVocabulary: SupersetAnchorVocabulary[];
  blueprintManifest: SupersetBlueprintManifestItem[];
  scenarioContext?: SupersetScenarioContext;
  worldContext: SupersetWorldContext;
  formulaLinks?: SupersetSentenceFormulaLink[];
  reuseGuidance?: SupersetReuseGuidance;
  narrativeHandoff?: string;
}

export type SupersetStageRequest =
  | SupersetVocabRequest
  | SupersetCheatCodesRequest
  | SupersetReadingRequest
  | SupersetBlueprintsRequest;

export type SupersetVocabResponse = SupersetStageEnvelope<'vocab', SupersetVocabStageResult>;

export type SupersetCheatCodesResponse = SupersetStageEnvelope<
  'cheat_codes',
  SupersetCheatCodesStageResult
>;

export type SupersetReadingResponse = SupersetStageEnvelope<'reading', SupersetReadingStageResult>;

export type SupersetBlueprintsResponse = SupersetStageEnvelope<
  'blueprints',
  SupersetBlueprintsStageResult
>;

export type SupersetStageResponse =
  | SupersetVocabResponse
  | SupersetCheatCodesResponse
  | SupersetReadingResponse
  | SupersetBlueprintsResponse;
