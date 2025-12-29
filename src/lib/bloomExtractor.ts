// BloomScroll Content Extractor
// Extracts micro-learning cards from ALL study sets in the library

import { getAllSets } from './storage';
import type {
    BloomCard,
    StudySet,
    Flashcard
} from '../types/schema';

// Helper to generate unique IDs
const genId = () => crypto.randomUUID();

// ==========================================
// EXTRACTION FUNCTIONS
// ==========================================

function extractFromVocabulary(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const vocab of set.vocabulary || []) {
        // Quick Recall card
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
                tip: vocab.grammarTip || vocab.exampleSentence,
                audioText: vocab.word
            },
            interaction: 'tap_reveal',
            language: set.targetLanguage,
            sourceSetId: set.id,
            sourceType: 'vocabulary',
            srsId: `vocab_${set.id}_${vocab.word}`
        });

        // Word Surgery card if morphology exists
        if (vocab.morphology && vocab.morphology.length > 0) {
            const breakdown = vocab.morphology
                .map(m => `${m.segment} (${m.gloss})`)
                .join(' + ');

            cards.push({
                id: genId(),
                type: 'word_surgery',
                front: {
                    icon: '🔗',
                    title: 'WORD SURGERY',
                    content: vocab.word,
                    subtext: "Let's break it down!"
                },
                back: {
                    content: breakdown + '\n\n= ' + vocab.translation,
                    tip: 'Understanding word parts helps you decode new words!',
                    audioText: vocab.word
                },
                interaction: 'tap_reveal',
                language: set.targetLanguage,
                sourceSetId: set.id,
                sourceType: 'vocabulary_morphology',
                srsId: `morph_${set.id}_${vocab.word}`
            });
        }
    }

    return cards;
}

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

function extractFromExercises(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    // Fill in the blanks → Fill the Gap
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
                tip: `The answer is: ${ex.answer}`
            },
            interaction: 'tap_reveal',
            language: set.targetLanguage,
            sourceSetId: set.id,
            sourceType: 'fillInBlank',
            srsId: `fill_${set.id}_${ex.id}`
        });
    }

    // Multiple choice → Battle of Words
    for (const ex of set.exercises?.multipleChoice || []) {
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
                tip: 'Well done if you got it right!'
            },
            interaction: 'multi_choice',
            options: ex.options,
            correctIndex: ex.options.indexOf(ex.answer),
            language: set.targetLanguage,
            sourceSetId: set.id,
            sourceType: 'multipleChoice',
            srsId: `mc_${set.id}_${ex.id}`
        });
    }

    return cards;
}

function extractFromBlueprints(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const bp of set.blueprints || []) {
        // Dialogue slices
        const dialogues = bp.dialogue || bp.immersion?.dialogueScript || [];
        for (const line of dialogues) {
            cards.push({
                id: genId(),
                type: 'dialogue_slice',
                front: {
                    icon: '💬',
                    title: 'REAL CONVERSATION',
                    content: `${line.speaker}: "${line.nativeText}"`,
                    subtext: 'What does this mean?'
                },
                back: {
                    content: line.translation,
                    tip: line.toneNote || 'Context is key!',
                    audioText: line.nativeText
                },
                interaction: 'tap_reveal',
                language: set.targetLanguage,
                sourceSetId: set.id,
                sourceType: 'dialogue',
                srsId: `dial_${set.id}_${line.nativeText.slice(0, 20)}`
            });
        }

        // Grammar points → Pro Tips
        for (const gp of bp.grammarPoints || []) {
            cards.push({
                id: genId(),
                type: 'pro_tip',
                front: {
                    icon: '💡',
                    title: 'PRO TIP',
                    content: gp.concept,
                    subtext: 'Tap for the grammar hack →'
                },
                back: {
                    content: gp.explanation + '\n\nStructure: ' + gp.structure,
                    tip: gp.commonMistakes ? `⚠️ Avoid: ${gp.commonMistakes}` : undefined
                },
                interaction: 'tap_reveal',
                language: set.targetLanguage,
                sourceSetId: set.id,
                sourceType: 'grammarPoint',
                srsId: `gram_${set.id}_${gp.concept.slice(0, 20)}`
            });
        }

        // Cultural insight → Culture Drop
        if (bp.culturalInsight) {
            cards.push({
                id: genId(),
                type: 'culture_drop',
                front: {
                    icon: '🌍',
                    title: 'CULTURE DROP',
                    content: bp.culturalInsight,
                    subtext: 'Nice to know!'
                },
                back: {
                    content: '🎉 Cultural knowledge unlocked!',
                    tip: 'Understanding culture helps language stick.'
                },
                interaction: 'tap_reveal',
                language: set.targetLanguage,
                sourceSetId: set.id,
                sourceType: 'culture',
                srsId: `cult_${set.id}_${bp.title.slice(0, 20)}`
            });
        }

        // Vocabulary from blueprint
        for (const v of bp.vocabulary || []) {
            cards.push({
                id: genId(),
                type: 'quick_recall',
                front: {
                    icon: '🧠',
                    title: 'QUICK RECALL',
                    content: v.term,
                    subtext: v.pronunciation ? `/${v.pronunciation}/` : undefined
                },
                back: {
                    content: v.translation,
                    tip: v.mnemonic || v.contextNotes,
                    audioText: v.term
                },
                interaction: 'tap_reveal',
                language: set.targetLanguage,
                sourceSetId: set.id,
                sourceType: 'blueprintVocab',
                srsId: `bpv_${set.id}_${v.term}`
            });
        }

        // Quiz items → Battle of Words
        for (const q of bp.quiz || []) {
            cards.push({
                id: genId(),
                type: 'battle_words',
                front: {
                    icon: '⚔️',
                    title: 'BATTLE OF WORDS',
                    content: q.question,
                    subtext: 'Choose wisely!'
                },
                back: {
                    content: q.options[q.correctIndex],
                    tip: q.explanation
                },
                interaction: 'multi_choice',
                options: q.options,
                correctIndex: q.correctIndex,
                language: set.targetLanguage,
                sourceSetId: set.id,
                sourceType: 'blueprintQuiz',
                srsId: `bpq_${set.id}_${q.question.slice(0, 20)}`
            });
        }
    }

    return cards;
}

function extractFromCheatCodes(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const lesson of set.grammarLessons || []) {
        // Inductive examples → Spot the Pattern
        const examples = lesson.pedagogy?.inductive_discovery?.examples || [];
        if (examples.length >= 2) {
            const exampleText = examples
                .slice(0, 3)
                .map(ex => `${ex.sentence}\n(${ex.translation})`)
                .join('\n\n');

            cards.push({
                id: genId(),
                type: 'spot_pattern',
                front: {
                    icon: '🎯',
                    title: 'SPOT THE PATTERN',
                    content: exampleText,
                    subtext: "What's the pattern here?"
                },
                back: {
                    content: lesson.title,
                    tip: examples[0]?.logic_tag || 'Look for the repeated structure!'
                },
                interaction: 'tap_reveal',
                language: lesson.target_language,
                sourceSetId: set.id,
                sourceType: 'cheatCodeInductive',
                srsId: `ind_${set.id}_${lesson.topic_id}`
            });
        }

        // Contrastive analysis → False Friend / Pro Tip
        const traps = lesson.pedagogy?.contrastive_analysis?.traps || [];
        for (const trap of traps) {
            cards.push({
                id: genId(),
                type: 'false_friend',
                front: {
                    icon: '⚠️',
                    title: 'FALSE FRIEND ALERT',
                    content: `⚠️ ${trap.trap}`,
                    subtext: 'This is a common trap! Tap to see why.'
                },
                back: {
                    content: `✅ ${trap.solution}`,
                    tip: trap.explanation
                },
                interaction: 'tap_reveal',
                language: lesson.target_language,
                sourceSetId: set.id,
                sourceType: 'cheatCodeTrap',
                srsId: `trap_${set.id}_${trap.trap.slice(0, 20)}`
            });
        }

        // Tools → Pro Tips (tool_1, tool_2, tool_3 structure)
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
                        subtext: 'Tap for the hack →'
                    },
                    back: {
                        content: tool.usage_scenario,
                        tip: tool.example ? `Example: ${tool.example}` : undefined
                    },
                    interaction: 'tap_reveal',
                    language: lesson.target_language,
                    sourceSetId: set.id,
                    sourceType: 'cheatCodeTool',
                    srsId: `tool_${set.id}_${tool.name.slice(0, 20)}`
                });
            }
        }
    }

    return cards;
}

function extractFromReading(set: StudySet): BloomCard[] {
    const cards: BloomCard[] = [];

    for (const section of set.readingSections || []) {
        for (const sentence of section.content || []) {
            cards.push({
                id: genId(),
                type: 'dialogue_slice',
                front: {
                    icon: '📖',
                    title: 'READING PRACTICE',
                    content: sentence.sentence,
                    subtext: 'What does this mean?'
                },
                back: {
                    content: sentence.translation,
                    tip: sentence.formationNote || sentence.smartLesson?.constructionNote,
                    audioText: sentence.sentence
                },
                interaction: 'tap_reveal',
                language: set.targetLanguage,
                sourceSetId: set.id,
                sourceType: 'reading',
                srsId: `read_${set.id}_${sentence.id}`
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

        // Safety check
        if (!allSets || !Array.isArray(allSets)) {
            console.warn('No study sets found for BloomScroll extraction');
            return [];
        }

        const cards: BloomCard[] = [];

        for (const set of allSets) {
            if (!set) continue; // Skip null/undefined sets

            // Skip nested sets (containers)
            if (set.childSetIds && set.childSetIds.length > 0) continue;

            try {
                cards.push(...extractFromVocabulary(set));
                cards.push(...extractFromFlashcards(set));
                cards.push(...extractFromExercises(set));
                cards.push(...extractFromBlueprints(set));
                cards.push(...extractFromCheatCodes(set));
                cards.push(...extractFromReading(set));
            } catch (setError) {
                console.error(`Error extracting from set ${set.id}:`, setError);
                // Continue with other sets
            }
        }

        return cards;
    } catch (error) {
        console.error('Error in extractAllBloomCards:', error);
        return [];
    }
}

// Fisher-Yates shuffle with seed for reproducibility
function shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

// Interleave cards by type to prevent monotony
export function interleaveCards(cards: BloomCard[]): BloomCard[] {
    // Safety check: if cards is not an array or empty, return empty array
    if (!cards || !Array.isArray(cards) || cards.length === 0) {
        return [];
    }

    // Group by type
    const byType: Map<string, BloomCard[]> = new Map();
    for (const card of cards) {
        if (!card || !card.type) continue; // Skip invalid cards
        if (!byType.has(card.type)) {
            byType.set(card.type, []);
        }
        byType.get(card.type)!.push(card);
    }

    // If no valid cards, return empty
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
