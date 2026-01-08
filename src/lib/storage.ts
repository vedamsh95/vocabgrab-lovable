import type { StudySet } from '../types/schema';

const STORAGE_KEY = 'lang_app_sets';
const ACTIVE_SET_KEY = 'lang_app_active_set_id';

// Get all saved study sets
export const getAllSets = (): StudySet[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const sets: StudySet[] = stored ? JSON.parse(stored) : [];

        // MIGRATION: Auto-move 'lessons' to 'blueprints'
        let hasChanges = false;
        const migratedSets = sets.map(s => {
            // Handle legacy property
            if (s.lessons && !s.blueprints && s.lessons.length > 0) {
                s.blueprints = s.lessons;
                delete s.lessons;
                hasChanges = true;
            }
            return s;
        });

        if (hasChanges) {
            console.log("Migrated legacy 'lessons' to 'blueprints'");
            localStorage.setItem(STORAGE_KEY, JSON.stringify(migratedSets));
        }

        return migratedSets;
    } catch (e) {
        console.error("Failed to load study sets", e);
        return [];
    }
};

// Get the currently active set
export const getActiveSet = (): StudySet | null => {
    try {
        const sets = getAllSets();
        const activeId = localStorage.getItem(ACTIVE_SET_KEY);

        let activeSet = sets.find(s => s.id === activeId) || (sets.length > 0 ? sets[0] : null);

        if (activeSet && activeSet.childSetIds && activeSet.childSetIds.length > 0) {
            // It's a nested set! Merge content dynamically.
            const childIds = activeSet.childSetIds;
            const childSets = sets.filter(s => childIds.includes(s.id));

            const mergedVocab = childSets.flatMap(s => s.vocabulary || []);
            const mergedFlashcards = childSets.flatMap(s => s.flashcards || []);
            const mergedFillInBlanks = childSets.flatMap(s => s.exercises?.fillInBlanks || []);
            const mergedMultipleChoice = childSets.flatMap(s => s.exercises?.multipleChoice || []);
            const mergedReading = childSets.flatMap(s => s.readingSections || []);
            const mergedGrammar = childSets.flatMap(s => s.grammarLessons || []);
            const mergedBlueprints = childSets.flatMap(s => s.blueprints || []); // Updated property

            // Return a transient combined set
            return {
                ...activeSet,
                vocabulary: mergedVocab,
                flashcards: mergedFlashcards,
                exercises: {
                    fillInBlanks: mergedFillInBlanks,
                    multipleChoice: mergedMultipleChoice
                },
                readingSections: mergedReading,
                grammarLessons: mergedGrammar,
                blueprints: mergedBlueprints
            };
        }

        return activeSet;
    } catch (e) {
        return null;
    }
};

// Set the active study set ID
export const setActiveSetId = (id: string | null): void => {
    try {
        if (id) {
            localStorage.setItem(ACTIVE_SET_KEY, id);

            // Update lastUsed timestamp
            const sets = getAllSets();
            const index = sets.findIndex(s => s.id === id);
            if (index !== -1) {
                sets[index].lastUsed = new Date().toISOString();
                localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
            }
        } else {
            localStorage.removeItem(ACTIVE_SET_KEY);
        }

        // Dispatch a custom event so components can react to storage changes
        window.dispatchEvent(new Event('storage-update'));
    } catch (e) {
        console.error("Failed to set active set", e);
    }
};

// Add a new study set (Appends instead of overwrites)
export const addStudySet = (newSet: StudySet): void => {
    try {
        const sets = getAllSets();
        const updatedSets = [...sets, newSet];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSets));

        // Automatically make the new set active
        setActiveSetId(newSet.id);
    } catch (e) {
        console.error("Failed to save study set", e);
    }
};

// Update an existing study set
export const updateStudySet = (updatedSet: StudySet): void => {
    try {
        const sets = getAllSets();
        const index = sets.findIndex(s => s.id === updatedSet.id);

        if (index !== -1) {
            sets[index] = updatedSet;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
        }
    } catch (e) {
        console.error("Failed to update study set", e);
    }
};

// Delete a study set
export const deleteStudySet = (id: string): void => {
    try {
        const sets = getAllSets();
        const updatedSets = sets.filter(s => s.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSets));

        // If we deleted the active set, switch to another one
        const activeId = localStorage.getItem(ACTIVE_SET_KEY);
        if (activeId === id) {
            if (updatedSets.length > 0) {
                setActiveSetId(updatedSets[0].id);
            } else {
                setActiveSetId(null);
            }
        }
    } catch (e) {
        console.error("Failed to delete study set", e);
    }
};

// Legacy support wrapper (to avoid breaking existing code temporarily)
export const saveStudySet = (set: StudySet) => addStudySet(set);

// Update progress for a specific Cheat Code Lesson
export const updateCheatCodeProgress = (topicId: string): void => {
    try {
        const sets = getAllSets();
        let setUpdated = false;

        // Find the set containing the lesson
        const updatedSets = sets.map(set => {
            if (set.grammarLessons) {
                const lessonIndex = set.grammarLessons.findIndex(l => l.topic_id === topicId);
                if (lessonIndex !== -1) {
                    // Update the specific lesson
                    set.grammarLessons[lessonIndex] = {
                        ...set.grammarLessons[lessonIndex],
                        progress: {
                            last_reviewed: new Date().toISOString(),
                            strength: 100 // Reset decay to full strength
                        }
                    };
                    setUpdated = true;
                }
            }
            return set;
        });

        if (setUpdated) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSets));
            // Dispatch event to refresh UI
            window.dispatchEvent(new Event('storage-update'));
        }
    } catch (e) {
        console.error("Failed to update cheat code progress", e);
    }
};
