// BloomScroll JSON Pack Importer
// Allows importing LLM-generated content packs

import React, { useState, useEffect } from 'react';
import { Upload, CheckCircle, XCircle, Trash2, Package, FileJson, Sparkles } from 'lucide-react';
import { getBloomPacks, saveBloomPack, deleteBloomPack } from '../../lib/bloomStorage';
import { supabase } from '../../lib/auth';
import type { BloomCard, BloomPack, BloomCardType } from '../../types/schema';
import { sanitizeRecursive } from '../../utils/sanitizer';

// Valid card types for validation
const VALID_CARD_TYPES: BloomCardType[] = [
    'quick_recall', 'fill_gap', 'battle_words', 'pro_tip', 'false_friend',
    'spot_pattern', 'dialogue_slice', 'culture_drop', 'word_surgery', 'say_it_right'
];

// Prompt template for LLM content generation
const PROMPT_TEMPLATE = `Generate a BloomScroll learning pack for [LANGUAGE] at [LEVEL] level about [TOPIC].

Create 15-25 micro-learning cards as a JSON array. Use a MIX of these 10 card types:

CARD TYPES:
1. quick_recall - Vocab flashcard (tap to reveal translation)
2. fill_gap - Fill in the blank sentence  
3. battle_words - Multiple choice (needs options[] and correctIndex)
4. pro_tip - Grammar hack or learning tip
5. false_friend - Common mistake/pitfall warning
6. spot_pattern - Show 2-3 examples, user spots the grammar pattern
7. dialogue_slice - Short conversation snippet with translation
8. culture_drop - Cultural insight or fun fact
9. word_surgery - Break down a word into morphemes
10. say_it_right - Pronunciation tip with phonetic guide

STRUCTURE:
{
  "type": "[one of the 10 types above]",
  "front": {
    "icon": "emoji",
    "title": "CARD TYPE TITLE",
    "content": "Main content/question",
    "subtext": "Optional hint"
  },
  "back": {
    "content": "Answer/explanation",
    "tip": "Optional learning tip"
  },
  "interaction": "tap_reveal" | "multi_choice",
  "options": ["A", "B", "C", "D"],  // Only for battle_words
  "correctIndex": 0  // Only for battle_words
}

EXAMPLES:
[
  {"type": "quick_recall", "front": {"icon": "🧠", "title": "QUICK RECALL", "content": "Guten Morgen", "subtext": "What does this mean?"}, "back": {"content": "Good morning", "tip": "Used until about 11am"}, "interaction": "tap_reveal"},
  
  {"type": "fill_gap", "front": {"icon": "✍️", "title": "FILL THE GAP", "content": "Ich ___ müde. (am)", "subtext": "What goes in the blank?"}, "back": {"content": "bin", "tip": "ich bin = I am"}, "interaction": "tap_reveal"},
  
  {"type": "battle_words", "front": {"icon": "⚔️", "title": "BATTLE OF WORDS", "content": "How do you say 'thank you'?", "subtext": "Pick one!"}, "back": {"content": "Danke"}, "interaction": "multi_choice", "options": ["Bitte", "Danke", "Hallo", "Tschüss"], "correctIndex": 1},
  
  {"type": "pro_tip", "front": {"icon": "💡", "title": "PRO TIP", "content": "German Verb Position Rule", "subtext": "A grammar hack!"}, "back": {"content": "In main clauses, the verb is ALWAYS in position 2", "tip": "Heute gehe ich = Today go I"}, "interaction": "tap_reveal"},
  
  {"type": "false_friend", "front": {"icon": "⚠️", "title": "WATCH OUT!", "content": "Gift ≠ gift", "subtext": "A common trap!"}, "back": {"content": "Gift means POISON in German!", "tip": "Use 'Geschenk' for gift"}, "interaction": "tap_reveal"},
  
  {"type": "spot_pattern", "front": {"icon": "🎯", "title": "SPOT THE PATTERN", "content": "Ich gehe. Du gehst. Er geht.\\nWhat's the pattern?", "subtext": "Find the rule!"}, "back": {"content": "Verb endings: -e, -st, -t for ich/du/er", "tip": "Most verbs follow this!"}, "interaction": "tap_reveal"},
  
  {"type": "dialogue_slice", "front": {"icon": "💬", "title": "REAL TALK", "content": "A: Wie geht's?\\nB: Gut, danke!", "subtext": "What are they saying?"}, "back": {"content": "A: How's it going?\\nB: Good, thanks!", "tip": "Super casual greeting"}, "interaction": "tap_reveal"},
  
  {"type": "culture_drop", "front": {"icon": "🌍", "title": "CULTURE DROP", "content": "Germans shake hands A LOT", "subtext": "Good to know!"}, "back": {"content": "Even casual meetings often include a handshake. It's polite!", "tip": "Firm grip, eye contact!"}, "interaction": "tap_reveal"},
  
  {"type": "word_surgery", "front": {"icon": "🔗", "title": "WORD SURGERY", "content": "Handschuh", "subtext": "Let's break it down!"}, "back": {"content": "Hand (hand) + Schuh (shoe) = Glove!", "tip": "A 'hand-shoe' - love compound words!"}, "interaction": "tap_reveal"},
  
  {"type": "say_it_right", "front": {"icon": "🗣️", "title": "SAY IT RIGHT", "content": "Brötchen", "subtext": "Pronunciation check!"}, "back": {"content": "/ˈbrøːtçən/ - BRURT-shen", "tip": "The ö sounds like 'ir' in 'bird'"}, "interaction": "tap_reveal"}
]

Generate ONLY the JSON array, no markdown or explanation. Mix card types for variety!`;

interface ValidationResult {
    valid: boolean;
    errors: string[];
    cardCount: number;
}

function validateBloomCards(cards: unknown[]): ValidationResult {
    const errors: string[] = [];
    let validCount = 0;

    if (!Array.isArray(cards)) {
        return { valid: false, errors: ['Input is not an array'], cardCount: 0 };
    }

    cards.forEach((card, index) => {
        const prefix = `Card ${index + 1}:`;

        if (typeof card !== 'object' || card === null) {
            errors.push(`${prefix} Not an object`);
            return;
        }

        const c = card as Record<string, unknown>;

        // Required fields
        if (!c.type || !VALID_CARD_TYPES.includes(c.type as BloomCardType)) {
            errors.push(`${prefix} Invalid or missing 'type' (must be one of: ${VALID_CARD_TYPES.join(', ')})`);
        }

        if (!c.front || typeof c.front !== 'object') {
            errors.push(`${prefix} Missing 'front' object`);
        } else {
            const front = c.front as Record<string, unknown>;
            if (!front.icon) errors.push(`${prefix} Missing 'front.icon'`);
            if (!front.title) errors.push(`${prefix} Missing 'front.title'`);
            if (!front.content) errors.push(`${prefix} Missing 'front.content'`);
        }

        if (!c.back || typeof c.back !== 'object') {
            errors.push(`${prefix} Missing 'back' object`);
        } else {
            const back = c.back as Record<string, unknown>;
            if (!back.content) errors.push(`${prefix} Missing 'back.content'`);
        }

        if (!c.interaction) {
            errors.push(`${prefix} Missing 'interaction'`);
        }

        // Multi-choice specific validation
        if (c.type === 'battle_words' || c.type === 'fill_gap') {
            if (c.interaction === 'multi_choice') {
                if (!Array.isArray(c.options) || c.options.length < 2) {
                    errors.push(`${prefix} Multi-choice cards need at least 2 options`);
                }
                if (typeof c.correctIndex !== 'number') {
                    errors.push(`${prefix} Multi-choice cards need 'correctIndex'`);
                }
            }
        }

        if (errors.filter(e => e.startsWith(prefix)).length === 0) {
            validCount++;
        }
    });

    return {
        valid: errors.length === 0,
        errors: errors.slice(0, 10), // Limit to first 10 errors
        cardCount: validCount
    };
}

function generateCardId(): string {
    return crypto.randomUUID();
}

function processImportedCards(rawCards: unknown[], language: string): BloomCard[] {
    return (rawCards as Record<string, unknown>[]).map(card => ({
        id: generateCardId(),
        type: card.type as BloomCardType,
        front: card.front as BloomCard['front'],
        back: card.back as BloomCard['back'],
        interaction: card.interaction as BloomCard['interaction'],
        options: card.options as string[] | undefined,
        correctIndex: card.correctIndex as number | undefined,
        tags: card.tags as string[] | undefined,
        language: (card.language as string) || language,
        srsId: `imported_${generateCardId()}`
    }));
}

const BloomPackImporter: React.FC = () => {
    const [userId, setUserId] = useState<string | null>(null);
    const [jsonInput, setJsonInput] = useState('');
    const [packName, setPackName] = useState('');
    const [language, setLanguage] = useState('');
    const [validation, setValidation] = useState<ValidationResult | null>(null);
    const [importing, setImporting] = useState(false);
    const [packs, setPacks] = useState<BloomPack[]>([]);
    const [showPacks, setShowPacks] = useState(false);

    // Get userId on mount
    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (user?.id) {
                setUserId(user.id);
                setPacks(getBloomPacks(user.id));
            }
        });
    }, []);

    const handleValidate = () => {
        try {
            const parsed = JSON.parse(jsonInput);
            const cards = Array.isArray(parsed) ? parsed : parsed.cards || parsed;
            const result = validateBloomCards(cards);
            setValidation(result);
        } catch (e) {
            setValidation({
                valid: false,
                errors: [`Invalid JSON: ${(e as Error).message}`],
                cardCount: 0
            });
        }
    };

    const handleImport = () => {
        if (!validation?.valid || !packName || !language || !userId) return;

        setImporting(true);

        try {
            const parsed = JSON.parse(jsonInput);
            const rawCards = Array.isArray(parsed) ? parsed : parsed.cards || parsed;

            // XSS Protection: Sanitize all string content in uploaded JSON
            const sanitizedCards = sanitizeRecursive(rawCards);

            const cards = processImportedCards(sanitizedCards, language);

            const pack: BloomPack = {
                id: crypto.randomUUID(),
                name: packName,
                language,
                cards,
                createdAt: new Date().toISOString()
            };

            saveBloomPack(pack, userId);
            setPacks(getBloomPacks(userId));

            // Reset form
            setJsonInput('');
            setPackName('');
            setLanguage('');
            setValidation(null);

            alert(`✅ Successfully imported ${cards.length} cards!`);
        } catch (e) {
            alert(`Failed to import: ${(e as Error).message}`);
        } finally {
            setImporting(false);
        }
    };

    const handleDeletePack = (packId: string) => {
        if (!userId) return;
        if (confirm('Are you sure you want to delete this pack?')) {
            deleteBloomPack(packId, userId);
            setPacks(getBloomPacks(userId));
        }
    };

    return (
        <div className="min-h-screen bg-bg-surface p-6">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-2">
                    <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-accent/10 border border-accent/20">
                        <Sparkles className="w-5 h-5 text-accent" />
                        <span className="text-accent font-medium">BloomScroll Pack Importer</span>
                    </div>
                    <p className="text-text-muted text-sm max-w-md mx-auto">
                        Import JSON packs generated from AI to expand your learning library
                    </p>
                </div>

                {/* Import Form */}
                <div className="bg-bg-elevated rounded-2xl border border-border-default p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-2">
                                Pack Name
                            </label>
                            <input
                                type="text"
                                value={packName}
                                onChange={(e) => setPackName(e.target.value)}
                                placeholder="e.g., Spanish Restaurant Vocab"
                                className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus:border-accent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-2">
                                Language
                            </label>
                            <input
                                type="text"
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                placeholder="e.g., German, Spanish, French"
                                className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus:border-accent"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-2">
                            JSON Content
                        </label>
                        <textarea
                            value={jsonInput}
                            onChange={(e) => {
                                setJsonInput(e.target.value);
                                setValidation(null);
                            }}
                            placeholder='Paste your JSON array here...\n\n[\n  {\n    "type": "quick_recall",\n    "front": { "icon": "🧠", "title": "QUICK RECALL", "content": "..." },\n    ...\n  }\n]'
                            rows={12}
                            className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus:border-accent resize-none"
                        />
                    </div>

                    {/* Validation Result */}
                    {validation && (
                        <div className={`p-4 rounded-xl border ${validation.valid
                            ? 'bg-success/10 border-success/30'
                            : 'bg-error/10 border-error/30'
                            }`}>
                            <div className="flex items-center gap-2 mb-2">
                                {validation.valid ? (
                                    <>
                                        <CheckCircle className="w-5 h-5 text-success" />
                                        <span className="text-success font-medium">
                                            Valid! {validation.cardCount} cards ready to import
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="w-5 h-5 text-error" />
                                        <span className="text-error font-medium">
                                            Validation failed
                                        </span>
                                    </>
                                )}
                            </div>
                            {validation.errors.length > 0 && (
                                <ul className="text-sm text-error space-y-1 mt-2">
                                    {validation.errors.map((err, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className="text-error">•</span>
                                            {err}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-4">
                        <button
                            onClick={handleValidate}
                            className="flex-1 px-4 py-3 rounded-xl bg-bg-surface hover:bg-bg-elevated-hover text-text-primary font-medium transition-all flex items-center justify-center gap-2 border border-border-default"
                        >
                            <FileJson className="w-5 h-5" />
                            Validate JSON
                        </button>
                        <button
                            onClick={handleImport}
                            disabled={!validation?.valid || !packName || !language || importing}
                            className="flex-1 px-4 py-3 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                        >
                            <Upload className="w-5 h-5" />
                            {importing ? 'Importing...' : 'Import Pack'}
                        </button>
                    </div>
                </div>

                {/* Existing Packs */}
                <div className="bg-bg-elevated rounded-2xl border border-border-default p-6">
                    <button
                        onClick={() => setShowPacks(!showPacks)}
                        className="w-full flex items-center justify-between text-text-primary"
                    >
                        <div className="flex items-center gap-3">
                            <Package className="w-5 h-5 text-accent" />
                            <span className="font-medium">Imported Packs ({packs.length})</span>
                        </div>
                        <span className="text-text-muted">{showPacks ? '▲' : '▼'}</span>
                    </button>

                    {showPacks && (
                        <div className="mt-4 space-y-3">
                            {packs.length === 0 ? (
                                <p className="text-text-muted text-center py-4">
                                    No imported packs yet
                                </p>
                            ) : (
                                packs.map(pack => (
                                    <div
                                        key={pack.id}
                                        className="flex items-center justify-between p-4 rounded-xl bg-bg-surface border border-border-default"
                                    >
                                        <div>
                                            <h4 className="text-text-primary font-medium">{pack.name}</h4>
                                            <p className="text-sm text-text-muted">
                                                {pack.language} • {pack.cards.length} cards • {new Date(pack.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleDeletePack(pack.id)}
                                            className="p-2 text-error hover:bg-error/20 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>

                {/* Help Section */}
                <div className="bg-gradient-to-r from-info/10 to-accent/10 rounded-2xl border border-info/20 p-6">
                    <h3 className="text-text-primary font-medium mb-3 flex items-center gap-2">
                        <span className="text-xl">💡</span>
                        How to Generate Content
                    </h3>
                    <ol className="text-sm text-text-secondary space-y-2 mb-4">
                        <li>1. Copy the prompt below</li>
                        <li>2. Paste it into Claude, GPT-4, or Gemini</li>
                        <li>3. Replace [LANGUAGE], [LEVEL], and [TOPIC]</li>
                        <li>4. Copy the generated JSON and paste above!</li>
                    </ol>

                    {/* Copyable Prompt Template */}
                    <div className="mt-4 bg-bg-surface rounded-xl p-4 border border-border-default">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-text-muted font-medium">PROMPT TEMPLATE</span>
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(PROMPT_TEMPLATE);
                                    alert('Prompt copied to clipboard!');
                                }}
                                className="px-3 py-1 text-xs bg-accent hover:bg-accent-hover text-white rounded-lg transition-colors"
                            >
                                📋 Copy Prompt
                            </button>
                        </div>
                        <pre className="text-xs text-text-muted whitespace-pre-wrap max-h-60 overflow-y-auto">
                            {PROMPT_TEMPLATE}
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BloomPackImporter;
