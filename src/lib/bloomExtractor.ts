// BloomScroll Content Extractor (Simplified)
// Extracts ONLY reliable card types from study sets
// Complex types should be imported via JSON packs

import { getAllSets } from './storage';
import type { BloomCard, StudySet, Flashcard } from '../types/schema';
import { generateUUID, shuffleArray } from '../utils/secureRandom';

// Helper to generate unique IDs
const genId = () => generateUUID();

// ==========================================
// EXTRACTION FUNCTIONS (5 Core Types Only)
// ==========================================

/**
 * Type 1: Quick Recall (Vocabulary)
 * Front: Target language word
 * Back: Translation + example sentence
 */
function extractFromVocabulary(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const vocab of set.vocabulary || []) {
        cards.push({
            id: genId(),
            type: 'quick_recall',
            front: {
                icon: '🧠',
                title: 'QUICK RECALL',
                content: vocab.word,
                subtext: 'What does it mean?'
            },
            back: {
                content: vocab.translation,
                tip: vocab.exampleSentence || vocab.grammarTip,
                audioText: vocab.word
            },
            interaction: 'tap_reveal',
            language: set.targetLanguage,
            sourceSetId: set.id,
            sourceType: 'vocabulary',
            srsId: `vocab_${set.id}_${vocab.word}`
        });
    }

    return cards;
}

/**
 * Type 1b: Quick Recall (Flashcards)
 * Front: Question/Term
 * Back: Answer/Definition
 */
function extractFromFlashcards(set: StudySet): BloomCard[] {
    return (set.flashcards || []).map((fc: Flashcard) => ({
        id: genId(),
        type: 'quick_recall' as const,
        front: {
            icon: '🧠',
            title: 'QUICK RECALL',
            content: fc.front,
            subtext: 'Tap to reveal'
        },
        back: {
            content: fc.back,
            audioText: fc.front
        },
        interaction: 'tap_reveal' as const,
        language: set.targetLanguage,
        sourceSetId: set.id,
        sourceType: 'flashcard',
        srsId: `flash_${set.id}_${fc.front.slice(0, 20)}`
    }));
}

/**
 * Type 2: Fill the Gap (Fill in blanks)
 * Front: Sentence with blank
 * Back: Answer (tap to reveal)
 */
function extractFromFillBlanks(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const ex of set.exercises?.fillInBlanks || []) {
        let cleanQuestion = ex.question;

        // Fix for "Double Blank" bug:
        // If the question has multiple blanks (___), the AI might have masked the word multiple times.
        // We restore the sentence and re-mask ONLY the first instance.
        const blankCount = (cleanQuestion.match(/___/g) || []).length;
        if (blankCount > 1 && ex.answer) {
            // 1. Restore the full sentence (replace all ___ with answer)
            const restored = cleanQuestion.replaceAll('___', ex.answer);

            // 2. Find the index of the answer (case insensitive check, but sensitive replacement)
            // We want to replace the word that matches the answer.
            const regex = new RegExp(ex.answer, 'i'); // Find first match
            cleanQuestion = restored.replace(regex, '___');
        }

        cards.push({
            id: genId(),
            type: 'fill_gap',
            front: {
                icon: '✍️',
                title: 'FILL THE GAP',
                content: cleanQuestion,
                subtext: 'What goes in the blank?'
            },
            back: {
                content: ex.answer,
                tip: `Answer: ${ex.answer}`
            },
            interaction: 'tap_reveal',
            language: set.targetLanguage,
            sourceSetId: set.id,
            sourceType: 'fillInBlank',
            srsId: `fill_${set.id}_${ex.id}`
        });
    }

    return cards;
}

/**
 * Type 3: Battle of Words (Multiple Choice)
 * User picks answer, shows correct/incorrect
 */
function extractFromMultipleChoice(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const ex of set.exercises?.multipleChoice || []) {
        const correctIdx = ex.options.indexOf(ex.answer);
        cards.push({
            id: genId(),
            type: 'battle_words',
            front: {
                icon: '⚔️',
                title: 'BATTLE OF WORDS',
                content: ex.question,
                subtext: 'Pick the correct answer!'
            },
            back: {
                content: ex.answer,
                tip: 'Great job if you got it right!'
            },
            interaction: 'multi_choice',
            options: ex.options,
            correctIndex: correctIdx >= 0 ? correctIdx : 0,
            language: set.targetLanguage,
            sourceSetId: set.id,
            sourceType: 'multipleChoice',
            srsId: `mc_${set.id}_${ex.id}`
        });
    }

    return cards;
}

/**
 * Type 4: Pro Tips (Grammar Tips from CheatCodes)
 * Just show the tip for reading/learning
 */
function extractGrammarTips(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const lesson of set.grammarLessons || []) {
        // Extract tools as grammar tips
        const toolbox = lesson.pedagogy?.the_toolbox;
        if (toolbox) {
            const tools = [toolbox.tool_1, toolbox.tool_2, toolbox.tool_3].filter(Boolean);
            for (const tool of tools) {
                if (!tool) continue;
                cards.push({
                    id: genId(),
                    type: 'pro_tip',
                    front: {
                        icon: '💡',
                        title: 'PRO TIP',
                        content: tool.name,
                        subtext: 'A helpful grammar hack!'
                    },
                    back: {
                        content: tool.usage_scenario,
                        tip: ('example' in tool && tool.example) ? `Example: ${tool.example}` : undefined
                    },
                    interaction: 'tap_reveal',
                    language: lesson.target_language,
                    sourceSetId: set.id,
                    sourceType: 'grammarTip',
                    srsId: `tip_${set.id}_${tool.name.slice(0, 20)}`
                });
            }
        }
    }

    return cards;
}

/**
 * Type 5: False Friend / Pitfalls
 * Show common traps for reading/learning
 */
function extractPitfalls(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const lesson of set.grammarLessons || []) {
        // Extract traps from contrastive analysis
        const traps = lesson.pedagogy?.contrastive_analysis?.traps;
        if (traps && Array.isArray(traps)) {
            for (const trap of traps) {
                if (!trap || !trap.trap) continue;
                cards.push({
                    id: genId(),
                    type: 'false_friend',
                    front: {
                        icon: '⚠️',
                        title: 'COMMON PITFALL',
                        content: `⚠️ ${trap.trap}`,
                        subtext: 'Watch out for this!'
                    },
                    back: {
                        content: `✅ ${trap.solution}`,
                        tip: trap.explanation
                    },
                    interaction: 'tap_reveal',
                    language: lesson.target_language,
                    sourceSetId: set.id,
                    sourceType: 'pitfall',
                    srsId: `pit_${set.id}_${trap.trap.slice(0, 20)}`
                });
            }
        }
    }

    return cards;
}

/**
 * Type 6: Blueprints (Immersion & Deconstruction)
 * Extracts Native Phrases and Grammar Hacks
 */
function extractFromBlueprints(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const blueprint of set.blueprints || []) {
        // 6a. Native Phrases (Deconstruction)
        if (blueprint.deconstruction?.nativePhrases && Array.isArray(blueprint.deconstruction.nativePhrases)) {
            for (const phrase of blueprint.deconstruction.nativePhrases) {
                cards.push({
                    id: genId(),
                    type: 'dialogue_slice',
                    front: {
                        icon: '💬',
                        title: 'NATIVE PHRASE',
                        content: phrase.phrase,
                        subtext: 'How locals say it'
                    },
                    back: {
                        content: phrase.translation,
                        tip: `Logic: ${phrase.logic.the_unspoken_rule}`,
                        audioText: phrase.phrase
                    },
                    interaction: 'tap_reveal',
                    language: set.targetLanguage,
                    sourceSetId: set.id,
                    sourceType: 'blueprint_phrase',
                    srsId: `bp_phrase_${set.id}_${phrase.phrase.slice(0, 20)}`
                });
            }
        }

        // 6b. Grammar Hacks (Deconstruction)
        if (blueprint.deconstruction?.grammarHacks && Array.isArray(blueprint.deconstruction.grammarHacks)) {
            for (const hack of blueprint.deconstruction.grammarHacks) {
                cards.push({
                    id: genId(),
                    type: 'pro_tip',
                    front: {
                        icon: '⚡',
                        title: 'GRAMMAR HACK',
                        content: hack.ruleName,
                        subtext: 'A shortcut for fluency'
                    },
                    back: {
                        content: hack.nativeShortcut,
                        tip: hack.explanation
                    },
                    interaction: 'tap_reveal',
                    language: set.targetLanguage,
                    sourceSetId: set.id,
                    sourceType: 'blueprint_hack',
                    srsId: `bp_hack_${set.id}_${hack.ruleName.slice(0, 20)}`
                });
            }
        }
    }

    return cards;
}

/**
 * Type 7: Reading (Smart Lessons & Sentences)
 */
function extractFromReading(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const section of set.readingSections || []) {
        for (const sentence of section.content || []) {
            // 7a. Smart Lessons (Pro Tips)
            if (sentence.smartLesson) {
                cards.push({
                    id: genId(),
                    type: 'pro_tip',
                    front: {
                        icon: '🧠',
                        title: 'SMART LESSON',
                        content: sentence.smartLesson.construction,
                        subtext: 'Pattern Recognition'
                    },
                    back: {
                        content: sentence.smartLesson.situation,
                        tip: sentence.smartLesson.constructionNote
                    },
                    interaction: 'tap_reveal',
                    language: set.targetLanguage,
                    sourceSetId: set.id,
                    sourceType: 'reading_smart_lesson',
                    srsId: `read_smart_${set.id}_${sentence.id}`
                });
            }
        }
    }

    return cards;
}

// ==========================================
// MAIN EXTRACTION FUNCTION
// ==========================================

export function extractAllBloomCards(userId: string): BloomCard[] {
    try {
        const allSets = getAllSets(userId);

        if (!allSets || !Array.isArray(allSets)) {
            console.warn('No study sets found for BloomScroll extraction');
            return [];
        }

        const cards: BloomCard[] = [];

        for (const set of allSets) {
            if (!set) continue;

            // Skip nested sets (containers)
            if (set.childSetIds && set.childSetIds.length > 0) continue;

            try {
                // Only extract the 5 core reliable types:
                // 1. Vocab (Quick Recall)
                cards.push(...extractFromVocabulary(set));
                // 1b. Flashcards (Quick Recall)
                cards.push(...extractFromFlashcards(set));
                // 2. Fill Blanks (Tap to reveal)
                cards.push(...extractFromFillBlanks(set));
                // 3. Multiple Choice (Interactive)
                cards.push(...extractFromMultipleChoice(set));
                // 4. Grammar Tips (Read/learn)
                cards.push(...extractGrammarTips(set));
                // 5. Pitfalls (Read/learn)
                cards.push(...extractPitfalls(set));
                // 6. Blueprints (Native Phrases & Grammar Hacks)
                cards.push(...extractFromBlueprints(set));
                // 7. Reading (Smart Lessons)
                cards.push(...extractFromReading(set));

            } catch (setError) {
                console.error(`Error extracting from set ${set.id}:`, setError);
            }
        }

        return cards;
    } catch (error) {
        console.error('Error in extractAllBloomCards:', error);
        return [];
    }
}

// ==========================================
// INTERLEAVING (Simple shuffle by type)
// ==========================================

export function interleaveCards(cards: BloomCard[]): BloomCard[] {
    if (!cards || !Array.isArray(cards) || cards.length === 0) {
        return [];
    }

    // Group by type
    const byType: Map<string, BloomCard[]> = new Map();
    for (const card of cards) {
        if (!card || !card.type) continue;
        if (!byType.has(card.type)) {
            byType.set(card.type, []);
        }
        const group = byType.get(card.type);
        if (group) {
            group.push(card);
        }
    }

    if (byType.size === 0) {
        return [];
    }

    // Shuffle each group
    const shuffledGroups = [...byType.values()].map(shuffleArray);

    // Interleave: round-robin from each group
    const result: BloomCard[] = [];
    let hasMore = true;
    let index = 0;

    while (hasMore) {
        hasMore = false;
        for (const group of shuffledGroups) {
            if (index < group.length) {
                result.push(group[index]);
                hasMore = true;
            }
        }
        index++;
    }

    return result;
}
