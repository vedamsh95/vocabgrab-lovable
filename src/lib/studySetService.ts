import { getAllSets, addStudySet } from "./storage";
import type { StudySet } from "../types/schema";

export const studySetService = {
    getUserSets: async (userId: string): Promise<StudySet[]> => {
        // Return from LocalStorage to match the rest of the app
        return Promise.resolve(getAllSets(userId));
    },

    createSet: async (set: Partial<StudySet>, userId: string): Promise<StudySet> => {
        // Add to LocalStorage
        // Note: addStudySet expects a full StudySet, but usually the partial has the required fields in this context.
        // We might need to cast or ensure ID/dates are present if the caller doesn't provide them.
        // However, looking at usages, JsonImporter creates the full object.
        // If other callers pass partial, we might need safe-guarding, but for now we trust the client flow or let storage handle it.

        // Since addStudySet is synchronous and void, we wrap it.
        // Warning: storage.ts addStudySet expects 'StudySet', but this signature says 'Partial<StudySet>'.
        // We should check if we need to generate ID.

        if (!set.id) throw new Error("Set ID required for local storage");

        addStudySet(set as StudySet, userId);
        return Promise.resolve(set as StudySet);
    }

    // Todo: Add delete/update wrappers if needed by other components
};
