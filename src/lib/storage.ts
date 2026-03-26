import type { StudySet, CheatCodeProgress, CheatCodeLesson } from '../types/schema';

// Helper to get the correct storage key for a user
const getStorageKey = (userId: string) => `user_${userId}_sets`;
const LEGACY_STORAGE_KEY = 'lang_app_sets';
// User-scoped active set key
const getActiveSetKey = (userId: string) => `user_${userId}_active_set_id`;

// Initialize storage: Migrate legacy data if needed
export const initializeStorage = (userId: string) => {
  try {
    const userKey = getStorageKey(userId);
    const userData = localStorage.getItem(userKey);
    const legacyData = localStorage.getItem(LEGACY_STORAGE_KEY);

    // If user has no data but legacy data exists (first login after update)
    if (!userData && legacyData) {
      console.log('Migrating legacy data to user namespace...');
      const sets: StudySet[] = JSON.parse(legacyData);

      // Tag all legacy sets with this user ID and mark as local-only
      const migratedSets = sets.map((s) => ({
        ...s,
        userId: userId,
        isSynced: false,
        lastModified: new Date().toISOString(),
      }));

      localStorage.setItem(userKey, JSON.stringify(migratedSets));
    }

    // ALWAYS clean up legacy data to prevent leakage to other users
    // This handles the case where user already has data but legacy key still exists
    if (legacyData) {
      console.log('Cleaning up legacy storage key to prevent data leakage...');
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      // Also clean up old active set key if present
      localStorage.removeItem('lang_app_active_set');
    }
  } catch (e) {
    console.error('Storage initialization failed', e);
  }
};

// Helper to normalize legacy data structures
const normalizeStudySet = (set: StudySet): StudySet => {
  const anySet = set as any;

  // 1. Fix Cheat Codes / Grammar Lessons
  // Legacy AI output sometimes stored this as 'cheat_code_module' (single object)
  if (!set.grammarLessons || set.grammarLessons.length === 0) {
    if (anySet.cheat_code_module) {
      // Check if it really resembles a lesson (has title/content)
      set.grammarLessons = Array.isArray(anySet.cheat_code_module)
        ? anySet.cheat_code_module
        : [anySet.cheat_code_module];
    } else if (anySet.grammar_lessons) {
      set.grammarLessons = anySet.grammar_lessons; // Snake case handling
    } else if (anySet.cheat_codes) {
      set.grammarLessons = anySet.cheat_codes;
    }
  }

  // 2. Ensure arrays are initialized (Prevent "cannot read property of undefined")
  set.vocabulary = set.vocabulary || [];
  set.flashcards = set.flashcards || []; // Often optional but good to have

  // Repair legacy reading sections missing critical fields
  set.readingSections = (set.readingSections || []).map((section, idx) => ({
    ...section,
    id: section.id || crypto.randomUUID?.() || `${set.id}-reading-${idx}`,
    mode: section.mode || 'Story',
  }));
  set.grammarLessons = set.grammarLessons || [];
  set.blueprints = set.blueprints || [];
  set.childSetIds = set.childSetIds || [];

  // 3. Robust Superset Identification
  if (
    set.childSetIds.length > 0 ||
    (set as any).supersetMeta !== undefined ||
    (set as any).isSuperset === true
  ) {
    (set as any).isSuperset = true;
  }

  return set;
};

// Get all sets for a specific user
export const getAllSets = (userId: string): StudySet[] => {
  if (!userId) return [];
  try {
    const key = getStorageKey(userId);
    const stored = localStorage.getItem(key);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    // Apply normalization on read
    return parsed.map(normalizeStudySet);
  } catch (e) {
    console.error('Failed to load sets', e);
    return [];
  }
};

// Get active set (Generic, lookup in user's list)
export const getActiveSet = (userId: string): StudySet | null => {
  if (!userId) return null;
  try {
    const sets = getAllSets(userId);
    const activeId = localStorage.getItem(getActiveSetKey(userId));
    if (!activeId) return null;

    const activeSet = sets.find((s) => s.id === activeId);
    if (!activeSet) return null;

    // Merge logic for collections
    if (activeSet.childSetIds && activeSet.childSetIds.length > 0) {
      const childSets = sets.filter((s) => activeSet.childSetIds?.includes(s.id));
      return {
        ...activeSet,
        vocabulary: childSets.flatMap((s) => s.vocabulary || []),
        flashcards: childSets.flatMap((s) => s.flashcards || []),
        readingSections: childSets.flatMap((s) => s.readingSections || []),
        grammarLessons: childSets.flatMap((s) => s.grammarLessons || []),
        blueprints: childSets.flatMap((s) => s.blueprints || []),
      };
    }

    return activeSet;
  } catch {
    return null;
  }
};

export const setActiveSetId = (id: string | null, userId: string): void => {
  if (id) {
    localStorage.setItem(getActiveSetKey(userId), id);
    // Update lastUsed
    const sets = getAllSets(userId);
    const index = sets.findIndex((s) => s.id === id);
    if (index !== -1) {
      sets[index].lastUsed = new Date().toISOString();
      sets[index].lastModified = new Date().toISOString(); // Touch modification
      saveSetsToStorage(userId, sets);
    }
  } else {
    localStorage.removeItem(getActiveSetKey(userId));
  }
  window.dispatchEvent(new Event('storage-update'));
};

const saveSetsToStorage = (userId: string, sets: StudySet[]) => {
  localStorage.setItem(getStorageKey(userId), JSON.stringify(sets));
  window.dispatchEvent(new Event('storage-update'));
};

export const addStudySet = (newSet: StudySet, userId: string): void => {
  if (!userId) return; // Guard: No anonymous writes
  try {
    const sets = getAllSets(userId);

    // Normalize the new set immediately to prevent bad data from entering storage
    const normalizedNewSet = normalizeStudySet(newSet);

    // Ensure ownership fields
    const setWithMeta = {
      ...normalizedNewSet,
      userId,
      lastModified: new Date().toISOString(),
      isSynced: newSet.isSynced ?? false,
    };

    const updatedSets = [...sets, setWithMeta];
    saveSetsToStorage(userId, updatedSets);
    setActiveSetId(newSet.id, userId);
  } catch (e) {
    console.error('Failed to save set', e);
  }
};

export const updateStudySet = (
  updatedSet: StudySet,
  userId: string,
  touchTimestamp = true,
): void => {
  if (!userId) return;
  try {
    const sets = getAllSets(userId);
    const index = sets.findIndex((s) => s.id === updatedSet.id);
    if (index !== -1) {
      sets[index] = {
        ...updatedSet,
        lastModified: touchTimestamp
          ? new Date().toISOString()
          : updatedSet.lastModified || new Date().toISOString(),
      };
      saveSetsToStorage(userId, sets);
    }
  } catch (e) {
    console.error('Failed to update set', e);
  }
};

export const deleteStudySet = (id: string, userId: string): void => {
  if (!userId) return;
  try {
    const sets = getAllSets(userId);
    const updatedSets = sets.filter((s) => s.id !== id);
    saveSetsToStorage(userId, updatedSets);

    if (localStorage.getItem(getActiveSetKey(userId)) === id) {
      setActiveSetId(null, userId);
    }
  } catch (e) {
    console.error('Failed to delete set', e);
  }
};

// Bulk overwrite (for Sync)
export const overwriteAllSets = (userId: string, sets: StudySet[]) => {
  saveSetsToStorage(userId, sets);
};

// Legacy shim not supported - components must be updated
export const saveStudySet = (_set: StudySet) => {
  console.warn('Legacy saveStudySet called without userId');
};

export const updateCheatCodeProgress = (topicId: string, userId: string): void => {
  if (!userId) return;
  const sets = getAllSets(userId);
  let updated = false;

  sets.forEach((set) => {
    const lesson = set.grammarLessons?.find((l) => l.topic_id === topicId);
    if (lesson) {
      lesson.progress = {
        ...lesson.progress,
        last_reviewed: new Date().toISOString(),
        strength: 100,
      };
      set.lastModified = new Date().toISOString();
      updated = true;
    }
  });

  if (updated) saveSetsToStorage(userId, sets);
};

/**
 * Persist results from interactive cheatcode phases (4 + 5).
 * Merges new results into the lesson's progress object.
 */
export const saveCheatCodePhaseResults = (
  topicId: string,
  userId: string,
  results: Pick<
    CheatCodeProgress,
    'transformation_results' | 'recall_results' | 'micro_sim_results' | 'completed_phases'
  >,
): void => {
  if (!userId) return;
  const sets = getAllSets(userId);
  let updated = false;

  sets.forEach((set) => {
    const lesson = set.grammarLessons?.find((l) => l.topic_id === topicId);
    if (lesson) {
      if (!lesson.progress) lesson.progress = {};

      // Append array results
      if (results.transformation_results) {
        lesson.progress.transformation_results = [
          ...(lesson.progress.transformation_results || []),
          ...results.transformation_results,
        ];
      }
      if (results.recall_results) {
        lesson.progress.recall_results = [
          ...(lesson.progress.recall_results || []),
          ...results.recall_results,
        ];
      }
      if (results.micro_sim_results) {
        lesson.progress.micro_sim_results = [
          ...(lesson.progress.micro_sim_results || []),
          ...results.micro_sim_results,
        ];
      }
      if (results.completed_phases) {
        const existing = new Set(lesson.progress.completed_phases || []);
        results.completed_phases.forEach((p) => existing.add(p));
        lesson.progress.completed_phases = Array.from(existing).sort();
      }

      set.lastModified = new Date().toISOString();
      updated = true;
    }
  });

  if (updated) saveSetsToStorage(userId, sets);
};

/**
 * Persist pedagogical data from dynamically generated phases (Phase 2, Phase 4, etc).
 */
export const addCheatCodePhaseData = (
  topicId: string,
  userId: string,
  phaseData: Partial<CheatCodeLesson['pedagogy']>,
): void => {
  if (!userId) return;
  const sets = getAllSets(userId);
  let updated = false;

  sets.forEach((set) => {
    const lesson = set.grammarLessons?.find((l) => l.topic_id === topicId);
    if (lesson) {
      if (!lesson.pedagogy) lesson.pedagogy = {} as any;
      // Deep merge for key pedagogical blocks to prevent parallel overwrites
      const blocks = [
        'concept_breakdown',
        'concept_sorter',
        'syntax_balance_scale',
        'real_world_practice',
      ];
      blocks.forEach((block) => {
        if (phaseData[block as keyof typeof phaseData]) {
          lesson.pedagogy![block as keyof typeof lesson.pedagogy] = {
            ...(lesson.pedagogy![block as keyof typeof lesson.pedagogy] || {}),
            ...(phaseData[block as keyof typeof phaseData] as any),
          };
        }
      });
      // Assign any other top-level keys
      Object.keys(phaseData).forEach((key) => {
        if (!blocks.includes(key)) {
          (lesson.pedagogy as any)[key] = (phaseData as any)[key];
        }
      });
      set.lastModified = new Date().toISOString();
      updated = true;
    }
  });

  if (updated) saveSetsToStorage(userId, sets);
};

/**
 * Persist reading comprehension progress and evaluation scores.
 */
export const saveReadingProgress = (
  readingId: string,
  userId: string,
  progress: NonNullable<import('../types/schema').ReadingContent['readingProgress']>,
): void => {
  if (!userId) return;
  const sets = getAllSets(userId);
  let updated = false;

  sets.forEach((set) => {
    const reading = set.readingSections?.find((r) => r.id === readingId);
    if (reading) {
      reading.readingProgress = progress;
      set.lastModified = new Date().toISOString();
      updated = true;
    }
  });

  if (updated) saveSetsToStorage(userId, sets);
};

/**
 * Persist mid-session reading comprehension quiz states.
 */
export const saveInProgressQuiz = (
  readingId: string,
  userId: string,
  inProgressQuiz: Record<string, any> | undefined,
): void => {
  if (!userId) return;
  const sets = getAllSets(userId);
  let updated = false;

  sets.forEach((set) => {
    const reading = set.readingSections?.find((r) => r.id === readingId);
    if (reading) {
      reading.inProgressQuiz = inProgressQuiz;
      set.lastModified = new Date().toISOString();
      updated = true;
    }
  });

  if (updated) saveSetsToStorage(userId, sets);
};

// Build an alphabetized exclusion list of previous words to prevent AI duplicates
export const getFormattedExclusionList = (
  userId: string | undefined,
  filteredSets?: StudySet[],
): string | undefined => {
  if (!userId) return undefined;
  const allSets = filteredSets || getAllSets(userId);
  if (!allSets || allSets.length === 0) return undefined;

  const wordSet = new Set<string>();
  // Collect up to last 1000 words to keep prompt reasonable
  let count = 0;
  for (let i = allSets.length - 1; i >= 0; i--) {
    const set = allSets[i];
    if (set.vocabulary) {
      for (const v of set.vocabulary) {
        if (v.word) wordSet.add(v.word.toLowerCase().trim());
        count++;
        if (count >= 1000) break;
      }
    }
    if (count >= 1000) break;
  }

  if (wordSet.size === 0) return undefined;

  const words = Array.from(wordSet).sort();
  const grouped: Record<string, string[]> = {};

  words.forEach((w) => {
    let groupKey = w.charAt(0).toUpperCase();
    // Use Unicode property escapes to match letters from ANY language script
    const isLetter = /^\p{L}$/u.test(groupKey);
    if (!isLetter) {
      groupKey = '#';
    }
    if (!grouped[groupKey]) grouped[groupKey] = [];
    grouped[groupKey].push(w);
  });

  let exclusionText = '';
  for (const letter of Object.keys(grouped).sort()) {
    exclusionText += `${letter}: ${grouped[letter].join(', ')}\n`;
  }

  return exclusionText;
};

// Build a flat list of previously learned grammar formulas and concepts
export const getFormattedGrammarExclusionList = (
  userId: string | undefined,
  targetLanguage: string,
  filteredSets?: StudySet[],
): string | undefined => {
  if (!userId) return undefined;
  let allSets = filteredSets || getAllSets(userId);
  if (!allSets || allSets.length === 0) return undefined;

  // Filter deeply by target language if requested
  if (targetLanguage) {
    allSets = allSets.filter(
      (s) => s.targetLanguage?.toLowerCase() === targetLanguage.toLowerCase(),
    );
  }

  const grammarSet = new Set<string>();
  let count = 0;

  for (let i = allSets.length - 1; i >= 0; i--) {
    const set = allSets[i];

    // Check Cheat Code Sets
    if (set.grammarLessons && Array.isArray(set.grammarLessons) && set.grammarLessons.length > 0) {
      set.grammarLessons.forEach((lesson) => {
        // 1. Master Builder Flow (Blueprint Constructor)
        const blueprints = lesson.pedagogy.grammar_constructor?.blueprints || [];
        blueprints.forEach((bp) => {
          if (bp.name) grammarSet.add(bp.name.trim());
        });

        // 2. Legacy / Shared Concept Breakdown
        const mechanics = lesson.pedagogy.concept_breakdown?.mechanics || [];
        mechanics.forEach((mech) => {
          if (mech.pattern_name) grammarSet.add(mech.pattern_name.trim());
        });
      });

      count++;
      // Cap at 10 past sets to keep AI prompt highly focused and token-efficient.
      if (count >= 10) break;
    }
  }

  if (grammarSet.size === 0) return undefined;

  // Returning a comma-separated string of the concepts is usually enough for the LLM
  return Array.from(grammarSet).filter(Boolean).sort().join(', ');
};
