// BloomScroll Content Extractor (Simplified)
// Extracts ONLY reliable card types from study sets
// Complex types should be imported via JSON packs

import { getAllSets } from './storage';
import type { BloomCard, StudySet, Flashcard } from '../types/schema';

// Helper to generate unique IDs
const genId = () => crypto.randomUUID();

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
        cards.push({
            id: genId(),
            type: 'fill_gap',
            front: {
                icon: '✍️',
                title: 'FILL THE GAP',
                content: ex.question,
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
                        tip: tool.example ? `Example: ${tool.example}` : undefined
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
        const traps = lesson.pedagogy?.contrastive_analysis?.traps || [];
        for (const trap of traps) {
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

    return cards;
}

// ==========================================
// MAIN EXTRACTION FUNCTION
// ==========================================

export function extractAllBloomCards(): BloomCard[] {
    try {
        const allSets = getAllSets();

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

function shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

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
        byType.get(card.type)!.push(card);
    }

    if (byType.size === 0) {
        return [];
    }

    // Shuffle each group
    const shuffledGroups = [...byType.values()].map(shuffle);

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
