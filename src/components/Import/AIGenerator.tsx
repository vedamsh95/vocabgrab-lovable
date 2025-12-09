import React, { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { Sparkles, Key, Globe, AlertCircle, Check, Loader2, Save, RefreshCw, Cpu, BookOpen, List, HelpCircle, ChevronDown, ChevronUp, Pilcrow, Zap } from 'lucide-react';
import { addStudySet } from '../../lib/storage';
import { v4 as uuidv4 } from 'uuid';
import type { StudySet } from '../../types/schema';

const GROQ_MODELS = [
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)' },
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fast)' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
];

const SYSTEM_PROMPT_VOCAB = `
You are a language learning content generator. Output ONLY valid JSON.
Schema:
{
  "title": "Topic Name",
  "targetLanguage": "German",
  "difficulty": "Beginner",
  "vocabulary": [
    { 
      "word": "Apfel", 
      "translation": "Apple", 
      "exampleSentence": "Ich esse einen Apfel.", 
      "grammarTip": "Masculine noun (der Apfel)",
      "morphology": [
        { "segment": "Apfel", "gloss": "apple", "type": "root" }
      ]
    }
  ],
  "flashcards": [
    { "front": "Apfel", "back": "Apple" }
  ],
  "exercises": {
    "fillInBlanks": [
        { "id": "unique_id_1", "question": "Ich esse einen ___.", "answer": "Apfel" }
    ],
    "multipleChoice": [
        { "id": "unique_id_2", "question": "What is 'Apple'?", "answer": "Apfel", "options": ["Apfel", "Birne", "Banane"] }
    ]
  }
}
Generate 10-15 vocab items, flashcards, and mixed exercises.
`;

const SYSTEM_PROMPT_READING = `
You are a language learning content generator. Output ONLY valid JSON.
Schema:
{
  "title": "Story Title",
  "targetLanguage": "German",
  "difficulty": "Intermediate",
  "readingSections": [
    {
      "id": "unique_section_id",
      "title": "Chapter 1",
      "targetLanguage": "German",
      "mode": "Story", // or "Conversation"
      "content": [
        {
          "id": "sent_1",
          "speaker": "Narrator",
          "sentence": "Der alte Mann saß auf der Bank.",
          "translation": "The old man sat on the bench.",
          "formationNote": "Verb 'saß' is in Präteritum (past tense).",
          "smartLesson": {
            "construction": "clause: Subject + Verb + Place",
            "constructionNote": "Standard main clause word order.",
            "situation": "Narrative past tense."
          },
          "grammarTags": ["Präteritum", "Dative Preposition"],
          "grammarAnalysis": [
             { "segment": "Der alte Mann", "color": "blue", "label": "Subject" },
             { "segment": "saß", "color": "red", "label": "Verb" },
             { "segment": "auf der Bank", "color": "green", "label": "Place" }
          ]
        }
      ]
    }
  ]
}
Generate a short story or conversation.
IMPORTANT: The length must be EXACTLY as requested by the user (plus or minus 2-3 sentences). Do not generate a very short text if a longer one is requested.
`;

const SYSTEM_PROMPT_GRAMMAR = `
You are a language learning content generator. Output ONLY valid JSON.
Schema:
{
  "title": "Grammar Topic",
  "targetLanguage": "German",
  "difficulty": "B1",
  "grammarLessons": [
    {
      "lesson_meta": {
        "topic_id": "unique_id",
        "target_language": "German",
        "topic_name": "Topic Name",
        "cefr_level": "B1",
        "learning_objective": "By the end of this lesson..."
      },
      "pedagogy": {
        "hook": {
          "description": "Short scenario...",
          "content": "Dialogue or story...",
          "audio_script": "Optional script..."
        },
        "inductive_discovery": {
          "description": "Examples...",
          "examples": [
            { 
              "sentence": "...", 
              "translation": "...", 
              "highlight_indices": [0, 5],
              "morphology": [
                { "segment": "...", "gloss": "...", "type": "root" },
                { "segment": "...", "gloss": "...", "type": "suffix" }
              ]
            }
          ]
        },
        "deductive_explanation": {
          "morphology": { "description": "...", "formula": "...", "exceptions": ["..."] },
          "pragmatics": { "description": "...", "usage_notes": "..." }
        },
        "contrastive_analysis": {
          "description": "Common mistakes...",
          "common_pitfalls": [
            { "incorrect": "...", "correct": "...", "explanation": "..." }
          ]
        },
        "morphology_focus": {
            "description": "Detailed breakdown of key words...",
            "examples": [
                {
                    "word": "Unfreundlichkeit",
                    "translation": "Unfriendliness",
                    "morphology": [
                        { "segment": "Un", "gloss": "not", "type": "prefix" },
                        { "segment": "freund", "gloss": "friend", "type": "root" },
                        { "segment": "lich", "gloss": "adj", "type": "suffix" },
                        { "segment": "keit", "gloss": "noun", "type": "suffix" }
                    ]
                }
            ]
        }
      },
      "practice": {
        "scaffolded_exercises": [
          { "type": "multiple_choice", "question": "...", "options": ["..."], "correct_answer": "...", "hint": "..." },
          { 
            "type": "morpheme_builder", 
            "word": "Unfriendliness", 
            "translation": "Unfreundlichkeit", 
            "segments": [
              { "text": "un", "type": "prefix", "meaning": "not" },
              { "text": "friend", "type": "root", "meaning": "friend" },
              { "text": "li", "type": "suffix", "meaning": "adjective former" },
              { "text": "ness", "type": "suffix", "meaning": "noun former" }
            ],
            "hint": "Start with the prefix meaning 'not'."
          }
        ]
      }
    }
  ],
  "vocabulary": [
    { 
      "word": "...", 
      "translation": "...", 
      "exampleSentence": "...", 
      "grammarTip": "...",
      "morphology": [ { "segment": "...", "gloss": "...", "type": "root" } ]
    }
  ],
  "flashcards": [
    { "front": "...", "back": "..." }
  ],
  "exercises": {
    "fillInBlanks": [ { "id": "...", "question": "...", "answer": "..." } ],
    "multipleChoice": [ { "id": "...", "question": "...", "answer": "...", "options": ["..."] } ]
  }
}
Generate a complete lesson with detailed academic explanations, extensive contrastive analysis, and interactive exercises.
IMPORTANT: You MUST generate the 'vocabulary', 'flashcards', and 'exercises' sections in addition to the 'grammarLessons' section. Do not omit them.

CRITICAL INSTRUCTIONS FOR QUANTITY AND STRUCTURE:
1. **QUANTITY**: You MUST generate between 8 and 15 items for 'vocabulary', 'flashcards', and 'exercises'. Do NOT generate just 1 example.
2. **HOOK**: The 'hook' section in 'pedagogy' is MANDATORY. You must include a relevant story or dialogue that introduces the grammar concept.
3. **DEPTH**: Do not be brief. Provide detailed explanations and multiple examples.

EXAMPLE OF EXPECTED DEPTH AND QUALITY (Follow this structure and detail level, but generate MORE items):
{
  "title": "Verbs in Warehouse Jobs: Action and Process",
  "targetLanguage": "German",
  "difficulty": "B1",
  "grammarLessons": [
    {
      "lesson_meta": {
        "topic_id": "verbs_warehouse_jobs_b1",
        "target_language": "German",
        "topic_name": "Verbs in Warehouse Jobs: Action and Process",
        "cefr_level": "B1",
        "learning_objective": "By the end of this lesson, learners will be able to identify and correctly use common German verbs related to warehouse operations, understanding their prefixes, typical contexts, and grammatical cases."
      },
      "pedagogy": {
        "hook": {
          "description": "Imagine a busy day at a large logistics center. What actions are happening all around you? People are moving things, checking lists, packing boxes, and operating machines. Every one of these actions is described by a verb. Today, we'll explore the German verbs essential for understanding and working in a warehouse environment.",
          "content": "Ein Blick in ein modernes Lager:\nTeamleiterin Anna: 'Guten Morgen, Leute! Lasst uns heute die neuen Lieferungen schnell **einlagern** und die Bestellungen für den Versand **kommissionieren**. Herr Müller, bitte **prüfen** Sie die Lieferscheine. Frau Schmidt, könnten Sie bitte die fertig gepackten Paletten **verladen**?'\nLagermitarbeiter Marc: 'Verstanden! Ich **entlade** gerade den LKW und **sortiere** die Waren nach Kategorie.'\nTeamleiterin Anna: 'Sehr gut. Und vergessen Sie nicht, alles im System zu **scannen** und zu **verpacken**, bevor es **versendet** wird. Effizienz ist der Schlüssel!'",
          "audio_script": "Ein Blick in ein modernes Lager:\nTeamleiterin Anna: 'Guten Morgen, Leute! Lasst uns heute die neuen Lieferungen schnell einlagern und die Bestellungen für den Versand kommissionieren. Herr Müller, bitte prüfen Sie die Lieferscheine. Frau Schmidt, könnten Sie bitte die fertig gepackten Paletten verladen?'\nLagermitarbeiter Marc: 'Verstanden! Ich entlade gerade den LKW und sortiere die Waren nach Kategorie.'\nTeamleiterin Anna: 'Sehr gut. Und vergessen Sie nicht, alles im System zu scannen und zu verpacken, bevor es versendet wird. Effizienz ist der Schlüssel!'"
        },
        "inductive_discovery": {
          "description": "Observe the following sentences, focusing on the highlighted verbs. Pay attention to how the verbs change and what meaning they convey in the context of a warehouse.",
          "examples": [
            {
              "sentence": "Die Mitarbeiter **lagern** die Pakete sorgfältig **ein**.",
              "translation": "The employees carefully **store** the packages.",
              "highlight_indices": [15, 23, 39, 41],
              "morphology": [
                { "segment": "ein", "gloss": "in", "type": "prefix" },
                { "segment": "lagern", "gloss": "to store", "type": "root" }
              ]
            }
          ]
        },
        "deductive_explanation": {
          "morphology": {
            "description": "Many verbs related to warehouse jobs involve prefixes that modify their meaning, often indicating direction (in, out, off) or completion of an action. These can be separable or inseparable. Separable prefixes (like 'ein-', 'aus-', 'auf-') detach from the verb in present tense and simple past, moving to the end of the clause. Inseparable prefixes (like 'ver-', 'ent-', 'be-', 'zer-') always remain attached to the verb. Verbs without prefixes are often direct borrowings (e.g., 'scannen', 'kommissionieren'). Understanding these prefixes is crucial for grasping the precise action in a logistical context.",
            "formula": "Separable Prefix Verb: Subjekt + Verb (stem) + Objekt + Separable Prefix\nExample: 'Wir laden die Waren **aus**.'\n\nInseparable Prefix Verb: Subjekt + Inseparable Prefix + Verb (stem) + Objekt\nExample: 'Wir **verladen** die Waren.'",
            "exceptions": [
              "Some verbs can have both separable and inseparable prefixes, leading to different meanings (e.g., 'übersetzen' - to translate (inseparable) vs. 'übersetzen' - to ferry across (separable)). For warehouse verbs, this is less common but good to be aware of.",
              "Verbs ending in '-ieren' (e.g., 'kommissionieren', 'transportieren') are typically of foreign origin and do not take a 'ge-' prefix in the Partizip II (e.g., 'kommissioniert', not 'gekommissioniert')."
            ]
          },
          "pragmatics": {
            "description": "These verbs are commonly used in a professional, often formal, context within logistics, supply chain management, and general labor. They are typically found in work instructions, reports, and professional communication. The choice between a separable and inseparable verb, even if both exist (e.g., 'laden' vs. 'verladen' vs. 'einladen'), often dictates the precise nuance of the action and its completion or direction.",
            "usage_notes": "When communicating instructions, the imperative mood is frequently used (e.g., 'Lagern Sie ein!', 'Verpacken Sie!'). In reports, passive voice (e.g., 'Die Waren werden eingelagert.') is also very common to emphasize the action rather than the actor. Many of these verbs require an accusative object, specifying what is being acted upon (e.g., 'Wir verladen die Paletten' - 'Paletten' is accusative)."
          }
        },
        "contrastive_analysis": {
          "description": "German prefixes can be tricky for English speakers, as English often uses prepositions or different verbs to convey similar meanings. Misunderstanding these prefixes can lead to incorrect verb usage and confusion about the direction or completion of an action. Also, distinguishing between similar-sounding verbs is crucial.",
          "common_pitfalls": [
            {
              "incorrect": "Wir laden die Pakete.",
              "correct": "Wir **verladen** die Pakete. / Wir **laden** die Pakete **auf**.",
              "explanation": "Simply 'laden' (to load) without a prefix is often incomplete in meaning in a warehouse context. 'Verladen' implies loading for transport (often onto a vehicle), while 'aufladen' means to load something onto something specific. The simple 'laden' could mean 'to invite' in other contexts."
            }
          ]
        },
        "morphology_focus": {
          "description": "Let's examine the structure of some key verbs, paying close attention to their prefixes and how they contribute to the overall meaning. This will help you understand how new verbs can be formed and what their implications are.",
          "examples": [
            {
              "word": "einlagern",
              "translation": "to store (in)",
              "morphology": [
                { "segment": "ein", "gloss": "in, into", "type": "prefix" },
                { "segment": "lagern", "gloss": "to store, to lie", "type": "root" }
              ]
            }
          ]
        }
      },
      "practice": {
        "scaffolded_exercises": [
          {
            "type": "multiple_choice",
            "question": "Welches Verb passt am besten, wenn man Waren aus dem Lager holt?",
            "options": ["einlagern", "verladen", "auslagern", "entladen"],
            "correct_answer": "auslagern",
            "hint": "Think about the direction: 'out' of the warehouse."
          }
        ]
      }
    }
  ],
  "vocabulary": [
    {
      "word": "einlagern",
      "translation": "to store (in)",
      "exampleSentence": "Wir müssen die neuen Produkte schnell einlagern.",
      "grammarTip": "Separable verb. The prefix 'ein-' moves to the end in present tense: 'Ich lagere die Produkte ein.'",
      "morphology": [
        { "segment": "ein", "gloss": "in", "type": "prefix" },
        { "segment": "lagern", "gloss": "to store", "type": "root" }
      ]
    }
  ],
  "flashcards": [
    { "front": "einlagern", "back": "to store (in)" }
  ],
  "exercises": {
    "fillInBlanks": [
      { "id": "fib-1", "question": "Die neuen Waren müssen schnell ____ werden.", "answer": "eingelagert" }
    ],
    "multipleChoice": [
      { "id": "mc-1", "question": "Was bedeutet 'auslagern'?", "answer": "To retrieve from storage", "options": ["To store in", "To unload", "To retrieve from storage", "To pack"] }
    ]
  }
}
`;

interface AIGeneratorProps {
    onSuccess: () => void;
}

interface Model {
    name: string;
    displayName: string;
    description: string;
}

const AIGenerator: React.FC<AIGeneratorProps> = ({ onSuccess }) => {
    const [provider, setProvider] = useState<'gemini' | 'groq'>('gemini');
    const [apiKey, setApiKey] = useState('');
    const [groqKey, setGroqKey] = useState('');
    const [topic, setTopic] = useState('');
    const [targetLanguage, setTargetLanguage] = useState('German');
    const [difficulty, setDifficulty] = useState('Beginner');
    const [mode, setMode] = useState<'vocab' | 'reading' | 'grammar'>('vocab');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedJson, setGeneratedJson] = useState<string | null>(null);
    const [showHelp, setShowHelp] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);

    // Advanced Options State
    const [vocabCount, setVocabCount] = useState(15);
    const [readingLength, setReadingLength] = useState(12);
    const [grammarExamples, setGrammarExamples] = useState(5);
    const [scenarioType, setScenarioType] = useState('General');
    const [tone, setTone] = useState('Neutral');

    // Model selection state
    const [models, setModels] = useState<Model[]>([]);
    const [selectedModel, setSelectedModel] = useState<string>('');
    const [selectedGroqModel, setSelectedGroqModel] = useState(GROQ_MODELS[0].id);
    const [isLoadingModels, setIsLoadingModels] = useState(false);

    // Load API Key from local storage
    useEffect(() => {
        const storedKey = localStorage.getItem('gemini_api_key');
        const storedGroqKey = localStorage.getItem('groq_api_key');
        if (storedKey) {
            setApiKey(storedKey);
            fetchModels(storedKey);
        }
        if (storedGroqKey) {
            setGroqKey(storedGroqKey);
        }
    }, []);

    const handleSaveKey = () => {
        if (apiKey) localStorage.setItem('gemini_api_key', apiKey);
        if (groqKey) localStorage.setItem('groq_api_key', groqKey);
    };

    const fetchModels = async (key: string) => {
        if (!key) return;
        setIsLoadingModels(true);
        setError(null);
        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
            if (!response.ok) {
                console.warn("Failed to fetch models");
                return;
            }
            const data = await response.json();
            const availableModels = data.models?.filter((m: any) =>
                m.supportedGenerationMethods?.includes('generateContent')
            ) || [];

            setModels(availableModels);

            const preferred = availableModels.find((m: any) => m.name.includes('flash')) ||
                availableModels.find((m: any) => m.name.includes('pro')) ||
                availableModels[0];

            if (preferred) setSelectedModel(preferred.name);

        } catch (err) {
            console.error("Error fetching models:", err);
        } finally {
            setIsLoadingModels(false);
        }
    };

    // handleKeyChange and handleKeyBlur removed as they are now inline

    const handleGenerate = async () => {
        const activeKey = provider === 'gemini' ? apiKey : groqKey;
        if (!activeKey) {
            setError(`Please enter a valid ${provider === 'gemini' ? 'Gemini' : 'Groq'} API Key.`);
            return;
        }
        if (!topic) {
            setError("Please enter a topic.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedJson(null);
        handleSaveKey();

        try {
            let systemPrompt = mode === 'vocab' ? SYSTEM_PROMPT_VOCAB :
                mode === 'reading' ? SYSTEM_PROMPT_READING : SYSTEM_PROMPT_GRAMMAR;

            // Inject advanced constraints into system prompt
            if (mode === 'vocab') {
                systemPrompt = systemPrompt.replace(/Generate \d+-\d+ vocab items/, `Generate ${vocabCount} vocab items`);
            } else if (mode === 'reading') {
                systemPrompt += `\nGenerate a story with approximately ${readingLength} sentences.`;
            } else if (mode === 'grammar') {
                systemPrompt += `\nInclude exactly ${grammarExamples} examples in the inductive discovery section.`;
            }

            const userPrompt = `
            Topic: ${topic}
            Target Language: ${targetLanguage}
            Difficulty: ${difficulty}
            Mode: ${mode === 'vocab' ? 'Vocabulary & Exercises' : mode === 'reading' ? 'Reading Comprehension / Story' : 'Grammar Lesson'}
            Tone: ${tone}
            Scenario Context: ${scenarioType}
            `;

            let text = '';

            if (provider === 'gemini') {
                const modelToUse = selectedModel || 'models/gemini-1.5-flash';
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${modelToUse}:generateContent?key=${activeKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [
                                { text: systemPrompt },
                                { text: userPrompt }
                            ]
                        }],
                        generationConfig: { responseMimeType: "application/json" }
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error?.message || "Failed to generate content");
                }

                const data = await response.json();
                text = data.candidates?.[0]?.content?.parts?.[0]?.text;

            } else {
                // Groq API
                const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${activeKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        messages: [
                            { role: 'system', content: systemPrompt },
                            { role: 'user', content: userPrompt }
                        ],
                        model: selectedGroqModel,
                        response_format: { type: "json_object" }
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error?.message || "Groq API Error");
                }

                const data = await response.json();
                text = data.choices?.[0]?.message?.content;
            }

            if (!text) throw new Error("No content generated");

            const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/);
            const jsonString = jsonMatch ? jsonMatch[1] : text;

            const parsed = JSON.parse(jsonString);
            if (!parsed.title) {
                throw new Error("Generated JSON is missing required fields");
            }

            // Inject difficulty if missing
            if (!parsed.difficulty) parsed.difficulty = difficulty;

            setGeneratedJson(JSON.stringify(parsed, null, 2));

        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleImport = () => {
        if (!generatedJson) return;

        try {
            const parsed = JSON.parse(generatedJson);
            const newSet: StudySet = {
                ...parsed,
                id: uuidv4(),
                createdAt: new Date().toISOString(),
                vocabulary: parsed.vocabulary || [],
                flashcards: parsed.flashcards || [],
                exercises: parsed.exercises || { fillInBlanks: [], multipleChoice: [] },
                readingSections: parsed.readingSections || [],
                grammarLessons: parsed.grammarLessons || [],
                difficulty: parsed.difficulty || difficulty
            };

            addStudySet(newSet);
            onSuccess();
            setTopic('');
            setGeneratedJson(null);
        } catch (err) {
            setError("Failed to import: " + (err as Error).message);
        }
    };

    return (
        <div className="h-full flex flex-col gap-6">

            {/* Promo Tile */}
            <div className="glass-card p-8 rounded-3xl relative overflow-hidden border border-purple-500/30">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 to-black/60 z-0" />
                <div className="absolute top-0 right-0 p-8 opacity-20">
                    <Sparkles size={120} className="text-purple-400" />
                </div>

                <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase tracking-wider mb-4">
                        <Sparkles size={12} />
                        Powered by Gemini
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4">
                        Generate Unlimited Study Sets <span className="text-purple-400">For Free</span>
                    </h2>
                    <p className="text-slate-300 mb-6 max-w-lg">
                        Use your own Gemini API key to create custom vocabulary lists, stories, and grammar lessons instantly. No subscription required.
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Gemini API has Free Tier
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Context-Aware Definitions
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Smart Example Sentences
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Grammar Tips Included
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Instant Generation
                        </div>
                    </div>
                </div>
            </div>

            {/* Help Guide */}
            <div className="glass-panel rounded-xl border border-white/10 overflow-hidden">
                <button
                    onClick={() => setShowHelp(!showHelp)}
                    className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
                >
                    <div className="flex items-center gap-2 text-emerald-400">
                        <HelpCircle size={18} />
                        <span className="font-medium text-sm">How to use AI Generator</span>
                    </div>
                    {showHelp ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                </button>

                {showHelp && (
                    <div className="p-4 pt-0 text-sm text-slate-400 border-t border-white/5 bg-black/20">
                        <ol className="list-decimal list-inside space-y-2">
                            <li><strong>Get a Key:</strong> Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-emerald-400 hover:underline">Google AI Studio</a> and create a free API key.</li>
                            <li><strong>Paste Key:</strong> Paste it below. It's stored locally on your device.</li>
                            <li><strong>Select Mode:</strong> Choose "Vocabulary" for words/flashcards or "Reading" for stories.</li>
                            <li><strong>Enter Topic:</strong> Be specific! e.g., "Ordering at a French Bakery" or "Business Email Etiquette".</li>
                            <li><strong>Generate:</strong> Click generate and wait for the magic. Review and import!</li>
                        </ol>
                    </div>
                )}
            </div>

            {/* API Key Section */}
            <div className="glass-panel p-4 rounded-xl border border-white/10 flex flex-col gap-4">
                {/* Provider Toggle */}
                <div className="flex bg-white/5 p-1 rounded-lg border border-white/10 self-start">
                    <button
                        onClick={() => setProvider('gemini')}
                        className={clsx(
                            "px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2",
                            provider === 'gemini' ? "bg-blue-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                        )}
                    >
                        <Cpu size={14} /> Gemini
                    </button>
                    <button
                        onClick={() => setProvider('groq')}
                        className={clsx(
                            "px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2",
                            provider === 'groq' ? "bg-orange-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                        )}
                    >
                        <Zap size={14} /> Groq
                    </button>
                </div>

                <div className="flex items-center gap-4">
                    <div className={clsx("p-2 rounded-lg", provider === 'gemini' ? "bg-emerald-500/20 text-emerald-400" : "bg-orange-500/20 text-orange-400")}>
                        <Key size={20} />
                    </div>
                    <div className="flex-1">
                        <label className="text-xs text-slate-400 block mb-1">
                            {provider === 'gemini' ? 'Gemini API Key' : 'Groq API Key'}
                        </label>
                        <input
                            type="password"
                            value={provider === 'gemini' ? apiKey : groqKey}
                            onChange={(e) => {
                                if (provider === 'gemini') setApiKey(e.target.value);
                                else setGroqKey(e.target.value);
                            }}
                            onBlur={() => {
                                handleSaveKey();
                                if (provider === 'gemini' && apiKey && models.length === 0) fetchModels(apiKey);
                            }}
                            placeholder={provider === 'gemini' ? "Paste your Google Gemini API Key here" : "Paste your Groq API Key here"}
                            className="w-full bg-transparent border-none p-0 text-white focus:ring-0 placeholder:text-slate-600 font-mono text-sm"
                        />
                    </div>
                    {provider === 'gemini' && !apiKey && (
                        <a
                            href="https://aistudio.google.com/app/apikey"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg text-xs font-medium transition-colors border border-emerald-500/30 whitespace-nowrap"
                        >
                            Get API Key
                        </a>
                    )}
                    {provider === 'groq' && !groqKey && (
                        <a
                            href="https://console.groq.com/keys"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 rounded-lg text-xs font-medium transition-colors border border-orange-500/30 whitespace-nowrap"
                        >
                            Get Groq Key
                        </a>
                    )}
                </div>

                {(provider === 'gemini' ? apiKey : groqKey) && (
                    <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                        <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                            {provider === 'gemini' ? <Cpu size={20} /> : <Zap size={20} />}
                        </div>
                        <div className="flex-1">
                            <label className="text-xs text-slate-400 block mb-1">AI Model</label>
                            {provider === 'gemini' ? (
                                isLoadingModels ? (
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Loader2 size={12} className="animate-spin" />
                                        Fetching available models...
                                    </div>
                                ) : models.length > 0 ? (
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="w-full bg-transparent border-none p-0 text-white focus:ring-0 font-mono text-sm cursor-pointer"
                                    >
                                        {models.map(m => (
                                            <option key={m.name} value={m.name} className="bg-[#0a0c14]">
                                                {m.displayName || m.name.replace('models/', '')}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-slate-500">Default: gemini-1.5-flash</span>
                                        <button
                                            onClick={() => fetchModels(apiKey)}
                                            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                                        >
                                            <RefreshCw size={10} /> Check Models
                                        </button>
                                    </div>
                                )
                            ) : (
                                <select
                                    value={selectedGroqModel}
                                    onChange={(e) => setSelectedGroqModel(e.target.value)}
                                    className="w-full bg-transparent border-none p-0 text-white focus:ring-0 font-mono text-sm cursor-pointer"
                                >
                                    {GROQ_MODELS.map(m => (
                                        <option key={m.id} value={m.id} className="bg-[#0a0c14]">
                                            {m.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
                {/* Controls */}
                <div className="glass-panel rounded-2xl p-6 flex flex-col gap-6">
                    {/* Mode Toggle */}
                    <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                        <button
                            onClick={() => setMode('vocab')}
                            className={clsx(
                                "flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                                mode === 'vocab' ? "bg-emerald-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                            )}
                        >
                            <List size={16} /> Vocabulary
                        </button>
                        <button
                            onClick={() => setMode('reading')}
                            className={clsx(
                                "flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                                mode === 'reading' ? "bg-emerald-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                            )}
                        >
                            <BookOpen size={16} /> Reading
                        </button>
                        <button
                            onClick={() => setMode('grammar')}
                            className={clsx(
                                "flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                                mode === 'grammar' ? "bg-emerald-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
                            )}
                        >
                            <Pilcrow size={16} /> Grammar
                        </button>
                    </div>

                    <div>
                        <label className="text-sm text-slate-400 block mb-2">Topic</label>
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder={mode === 'vocab' ? "e.g., Ordering Coffee" : mode === 'reading' ? "e.g., A Mystery Story" : "e.g., The Subjunctive Mood"}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-slate-400 block mb-2">Target Language</label>
                            <div className="relative">
                                <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                <select
                                    value={targetLanguage}
                                    onChange={(e) => setTargetLanguage(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 appearance-none"
                                >
                                    <option value="German" className="bg-slate-900">German</option>
                                    <option value="Spanish" className="bg-slate-900">Spanish</option>
                                    <option value="French" className="bg-slate-900">French</option>
                                    <option value="Italian" className="bg-slate-900">Italian</option>
                                    <option value="Japanese" className="bg-slate-900">Japanese</option>
                                    <option value="Chinese" className="bg-slate-900">Chinese</option>
                                    <option value="Korean" className="bg-slate-900">Korean</option>
                                    <option value="Russian" className="bg-slate-900">Russian</option>
                                    <option value="Portuguese" className="bg-slate-900">Portuguese</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="text-sm text-slate-400 block mb-2">Difficulty</label>
                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 appearance-none"
                            >
                                <option value="Beginner" className="bg-slate-900">Beginner (A1-A2)</option>
                                <option value="Intermediate" className="bg-slate-900">Intermediate (B1-B2)</option>
                                <option value="Advanced" className="bg-slate-900">Advanced (C1-C2)</option>
                            </select>
                        </div>
                    </div>

                    {/* Advanced Options Toggle */}
                    <div className="border-t border-white/5 pt-4">
                        <button
                            onClick={() => setShowAdvanced(!showAdvanced)}
                            className="flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition-colors font-medium"
                        >
                            {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            Advanced Options
                        </button>

                        {showAdvanced && (
                            <div className="mt-4 space-y-4 animate-in slide-in-from-top-2">
                                {/* Tone Selection */}
                                <div>
                                    <label className="text-xs text-slate-400 block mb-2">Tone / Style</label>
                                    <div className="flex gap-2">
                                        {['Neutral', 'Formal', 'Informal', 'Humorous'].map((t) => (
                                            <button
                                                key={t}
                                                onClick={() => setTone(t)}
                                                className={clsx(
                                                    "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                                                    tone === t
                                                        ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                                                        : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"
                                                )}
                                            >
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Mode Specific Options */}
                                {mode === 'vocab' && (
                                    <div>
                                        <div className="flex justify-between text-xs text-slate-400 mb-2">
                                            <span>Vocabulary Count</span>
                                            <span className="text-emerald-400">{vocabCount} items</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="50"
                                            step="5"
                                            value={vocabCount}
                                            onChange={(e) => setVocabCount(parseInt(e.target.value))}
                                            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                        />
                                    </div>
                                )}

                                {mode === 'reading' && (
                                    <div>
                                        <div className="flex justify-between text-xs text-slate-400 mb-2">
                                            <span>Story Length</span>
                                            <span className="text-emerald-400">{readingLength} sentences</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="40"
                                            value={readingLength}
                                            onChange={(e) => setReadingLength(parseInt(e.target.value))}
                                            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                        />
                                    </div>
                                )}

                                {mode === 'grammar' && (
                                    <div className="space-y-4">
                                        <div>
                                            <div className="flex justify-between text-xs text-slate-400 mb-2">
                                                <span>Example Sentences</span>
                                                <span className="text-emerald-400">{grammarExamples} examples</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="3"
                                                max="10"
                                                value={grammarExamples}
                                                onChange={(e) => setGrammarExamples(parseInt(e.target.value))}
                                                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-400 block mb-2">Scenario Context</label>
                                            <select
                                                value={scenarioType}
                                                onChange={(e) => setScenarioType(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                                            >
                                                <option value="General" className="bg-slate-900">General</option>
                                                <option value="Business" className="bg-slate-900">Business / Professional</option>
                                                <option value="Travel" className="bg-slate-900">Travel / Tourism</option>
                                                <option value="Academic" className="bg-slate-900">Academic</option>
                                                <option value="Casual" className="bg-slate-900">Casual Conversation</option>
                                                <option value="Medical" className="bg-slate-900">Medical</option>
                                            </select>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="mt-auto flex flex-col gap-3">
                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
                                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                                <p>{error}</p>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={handleGenerate}
                                disabled={isLoading || !topic || !apiKey}
                                className={clsx(
                                    "flex-1 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg",
                                    isLoading || !topic || !apiKey
                                        ? "bg-white/5 text-slate-500 cursor-not-allowed"
                                        : "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20 hover:scale-[1.02]"
                                )}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 size={24} className="animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        {generatedJson ? <RefreshCw size={20} /> : <Sparkles size={24} />}
                                        {generatedJson ? 'Regenerate' : `Generate ${mode === 'vocab' ? 'Vocab' : mode === 'reading' ? 'Story' : 'Lesson'}`}
                                    </>
                                )}
                            </button>

                            {generatedJson && !isLoading && (
                                <button
                                    onClick={handleImport}
                                    className="flex-1 py-4 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg border border-white/10 hover:border-white/20"
                                >
                                    <Save size={24} />
                                    Import Set
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Preview */}
                <div className="glass-panel rounded-2xl p-6 flex flex-col relative overflow-hidden">
                    {generatedJson ? (
                        <>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-white font-bold flex items-center gap-2">
                                    <Check size={18} className="text-emerald-400" />
                                    Content Generated!
                                </h3>
                                <button
                                    onClick={() => setShowPreview(!showPreview)}
                                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                                >
                                    {showPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                    {showPreview ? 'Hide JSON' : 'Show JSON Syntax'}
                                </button>
                            </div>

                            {!showPreview && (
                                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-emerald-500/5 rounded-xl border border-emerald-500/10 mb-4 animate-in fade-in duration-300">
                                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4 text-emerald-400">
                                        <Check size={32} />
                                    </div>
                                    <h4 className="text-xl font-bold text-white mb-2">Ready to Import</h4>
                                    <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">
                                        Your {mode === 'vocab' ? 'vocabulary list' : mode === 'reading' ? 'story' : 'grammar lesson'} is ready.
                                        Click "Import Set" to add it to your library.
                                    </p>
                                </div>
                            )}

                            {showPreview && (
                                <div className="flex-1 bg-[#02040a] rounded-xl p-4 overflow-y-auto mb-4 border border-white/10 animate-in slide-in-from-top-2">
                                    <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap">
                                        {generatedJson}
                                    </pre>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-center p-8">
                            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                                <Sparkles size={40} className="opacity-20" />
                            </div>
                            <h3 className="text-lg font-medium text-white mb-2">AI Generator</h3>
                            <p className="max-w-xs mx-auto">
                                Enter a topic and let Gemini create a custom study set for you in seconds.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIGenerator;
