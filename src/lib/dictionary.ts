export interface DictionaryEntry {
    word: string;
    definition: string;
    pos: string;
    gender?: string;
}

// Lazy loaded dictionary
let dictionary: Record<string, DictionaryEntry> | null = null;
let loadingPromise: Promise<void> | null = null;

export const loadDictionary = async (): Promise<void> => {
    if (dictionary) return;
    if (loadingPromise) return loadingPromise;

    console.log("Loading dictionary...");
    loadingPromise = fetch('/data/german_dictionary.json')
        .then(response => {
            if (!response.ok) throw new Error('Failed to load dictionary');
            return response.json();
        })
        .then(data => {
            dictionary = data as Record<string, DictionaryEntry>;
            console.log("Dictionary loaded.", Object.keys(dictionary).length, "entries.");
        })
        .catch(err => {
            console.error("Dictionary load error:", err);
            loadingPromise = null; // Reset on error to allow retry
        });

    return loadingPromise;
};

export const lookupWord = (word: string): DictionaryEntry | null => {
    if (!dictionary) return null;

    const cleanWord = word.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
    const entry = dictionary[cleanWord];

    return entry || null;
};

export const isDictionaryLoaded = () => !!dictionary;
