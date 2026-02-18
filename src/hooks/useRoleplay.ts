import { useState, useCallback } from 'react';
import { logAIGeneration } from '../lib/analyticsStorage';
import { calculateCost } from '../lib/pricingUtils';
import { aiService } from '../lib/aiService'; // Import aiService
import {
    SYSTEM_PROMPT_ROLEPLAY_STRESS,
    SYSTEM_PROMPT_ROLEPLAY_ANALYSIS,
    SYSTEM_PROMPT_SOCIAL_SIMULATOR,
    SYSTEM_PROMPT_BEHAVIORAL_FORENSICS
} from '../lib/prompts';
import type { MissionReport } from '../types/mission_report';
import type {
    AlterEgo,
    TurnAnalysis,
    BehavioralForensicReport,
    SocialSimDifficulty,
    NextTurnHint,
    BetterResponseOption
} from '../types/behavioral_forensics';

export interface Feedback {
    // Standard Mode
    grammar_correction?: string | null;
    explanation?: string;
    better_ways_to_say?: string[];
    pragmatic_analysis?: string;

    // Stress Mode
    sentiment_score?: number;
    director_feedback?: string;

    // Social Simulator Mode (NEW)
    turn_analysis?: TurnAnalysis;

    // Unified AI Guidance (NEW)
    better_response?: BetterResponseOption[]; // For Stress Mode (Top Level)
    user_message_corrections?: BetterResponseOption[]; // Renamed for clarity
    next_turn_hint?: NextTurnHint;

    // Internal Monologue (Shared across modes)
    internal_monologue?: {
        emotional_state: string;
        patience_level: number;
        logic_trigger: string;
        persona_evaluation: string;
        tipping_point_probability: string;
    };
}

export interface Message {
    id: string;
    role: 'user' | 'model';
    text: string;
    timestamp: number;
    feedback?: Feedback;
}

export type AIProvider = 'gemini' | 'groq';

interface UseRoleplayProps {
    apiKey: string;
    model?: string;
    provider?: AIProvider;
}

export const useRoleplay = ({ apiKey, model, provider = 'gemini' }: UseRoleplayProps) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [completedObjectives, setCompletedObjectives] = useState<number[]>([]); // Track completed objectives indices

    const sendMessage = useCallback(async (
        text: string,
        scenario: string | any, // Allow object for objectives extraction
        registerLevel: number,
        targetLanguage: string,
        nativeLanguage: string,
        interruptMode: boolean = false,
        mode: 'standard' | 'stress' | 'social_sim' = 'standard',
        stressContext?: any, // Optional extra data for stress mode (persona, etc)
        userPersona?: AlterEgo, // NEW: User's selected alter-ego for social_sim mode
        difficulty: SocialSimDifficulty = 'Intermediate' // NEW: Adaptive Difficulty
    ) => {
        // Enforce API Key only for Groq, or if explicitly desired.
        // For Gemini, we fallback to backend if apiKey is missing.
        if (!apiKey && provider === 'groq') {
            setError("Groq API Key is missing");
            return;
        }

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            text,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);
        setError(null);

        try {
            let aiText = '';
            let feedback: Feedback | undefined;

            // BACKEND FALLBACK (Gemini only)
            if (!apiKey && provider === 'gemini') {
                // Prepare history for backend
                // The backend `roleplay_chat` expects `history` as `{ role: 'user' | 'model', parts: [{ text: ...}] } `.
                const historyForBackend = messages.map(m => ({
                    role: m.role,
                    parts: [{ text: m.text }]
                }));

                const result = await aiService.roleplayChat({
                    targetLanguage,
                    nativeLanguage,
                    mode,
                    history: historyForBackend,
                    userMessage: text,
                    scenario,
                    registerLevel,
                    stressContext,
                    userPersona,
                    socialDifficulty: difficulty,
                    interruptMode
                });

                // Result is already parsed JSON from backend
                const parsed = result;

                if (mode === 'stress') {
                    aiText = parsed.ai_response;
                    feedback = {
                        sentiment_score: parsed.sentiment_score,
                        director_feedback: parsed.director_feedback,
                        internal_monologue: parsed.internal_monologue,
                        // NEW: Map Stress Mode Options
                        better_response: parsed.user_message_corrections || parsed.better_response,
                        user_message_corrections: parsed.user_message_corrections || parsed.better_response,
                        turn_analysis: {
                            turn_number: 0, // Placeholder
                            ai_aggression_intensity: 0,
                            user_message: text,
                            ai_response: parsed.ai_response,
                            internal_monologue: parsed.internal_monologue,
                            persona_sync_score: 100,
                            detected_user_archetype: 'N/A',
                            persona_failure_type: undefined,
                            persona_failure_reason: undefined,
                            suggested_correction: undefined,
                            cheat_code_used: undefined,
                            influence_delta: 0,
                            completed_objectives: [],
                            next_turn_hint: parsed.next_turn_hint
                        }
                    };
                } else if (mode === 'social_sim') {
                    aiText = parsed.ai_response;
                    feedback = {
                        sentiment_score: parsed.turn_analysis?.ai_aggression_intensity,
                        director_feedback: parsed.director_feedback,
                        turn_analysis: {
                            ...parsed.turn_analysis,
                            // NEW: Map Social Sim Options
                            better_response: parsed.turn_analysis?.user_message_corrections || parsed.turn_analysis?.better_response,
                            user_message_corrections: parsed.turn_analysis?.user_message_corrections || parsed.turn_analysis?.better_response,
                            next_turn_hint: parsed.next_turn_hint
                        }
                    };
                    if (parsed.turn_analysis?.completed_objectives && Array.isArray(parsed.turn_analysis.completed_objectives)) {
                        const newIndices = parsed.turn_analysis.completed_objectives;
                        setCompletedObjectives(prev => Array.from(new Set([...prev, ...newIndices])));
                    }
                } else {
                    aiText = parsed.roleplay_response;
                    feedback = {
                        ...parsed.feedback,
                        // NEW: Map Standard Mode Options
                        better_ways_to_say: parsed.feedback?.user_message_corrections || parsed.feedback?.better_ways_to_say
                    };
                }

            } else {
                // CLIENT-SIDE LOGIC (Original)
                let systemInstruction = '';

                // Generate Difficulty Instruction (Global)
                const getDifficultyInstruction = (level: SocialSimDifficulty): string => {
                    switch (level) {
                        case 'Beginner':
                            return `DIFFICULTY: BEGINNER.
CRITICAL INSTRUCTION: You are a helpful, patient training partner.
- Speak slowly and clearly.
- Use simple vocabulary and high-frequency phrases.
- If the user makes a mistake, gently correct them or ignore it if the meaning is clear.
- Your goal is to build the user's confidence.
    - Be slightly more polite than the persona usually would be.`;
                        case 'Intermediate':
                            return `DIFFICULTY: INTERMEDIATE.
CRITICAL INSTRUCTION: You are a realistic conversation partner.
- Speak at a normal conversational speed.
- Use standard vocabulary and some common idioms.
- React naturally to social errors but do not be overly punitive.
- Maintain the persona's baseline politeness and patience.
    - Do not offer unsolicited help unless the user is stuck.`;
                        case 'Advanced':
                            return `DIFFICULTY: ADVANCED.
CRITICAL INSTRUCTION: You are a strict, demanding native speaker.
- Speak primarily in the target language with no simplifications.
- Use complex grammar, slang, and rapid-fire speech.
- Be impatient with hesitation or social errors.
- If the user violates a cultural norm, react negatively immediately.
- Your goal is to stress-test the user's fluency.`;
                        case 'Elite':
                            return `DIFFICULTY: ELITE (NIGHTMARE MODE).
CRITICAL INSTRUCTION: You are an actively hostile or obtuse antagonist.
- You WANT the user to fail. Look for any excuse to be offended or misunderstood.
- Use thick dialect, obscure slang, or mumbling (represented by text style).
- Interrupt the user. Twist their words. Be uncooperative.
- Only a PERFECT social maneuver will win your respect.
- Influence penalties are doubled. recover from low influence is nearly impossible.`;
                        default:
                            return `DIFFICULTY: INTERMEDIATE. Balance realism and playability.`;
                    }
                };

                const difficultyInstruction = getDifficultyInstruction(difficulty);

                if (mode === 'stress') {
                    // Stress Mode: Inject Persona from stressContext or Scenario string
                    const persona = stressContext?.ai_persona || { name: "Agent", disposition: "Neutral" };

                    systemInstruction = SYSTEM_PROMPT_ROLEPLAY_STRESS
                        .replace(/\${persona_name}/g, persona.name)
                        .replace(/\${persona_disposition}/g, persona.disposition)
                        .replace(/\${scenario_context}/g, typeof scenario === 'string' ? scenario : JSON.stringify(scenario))
                        .replace(/\${target_language}/g, targetLanguage)
                        .replace(/\${native_language}/g, nativeLanguage)
                        .replace(/\${target_language}/g, targetLanguage)
                        .replace(/\${native_language}/g, nativeLanguage)
                        .replace(/\${difficulty_instruction}/g, difficultyInstruction)
                        .replace(/\${last_user_message}/g, text); // Injected
                } else if (mode === 'social_sim') {
                    // Social Simulator Mode: User has a persona, AI tracks behavior
                    const aiPersona = stressContext?.ai_persona || { name: "Agent", disposition: "Neutral" };
                    const userEgo = userPersona || { name: "Unknown", description: "No persona selected" };
                    const nativeHackExample = stressContext?.native_hacks?.[0] || "Use local slang";

                    // Extract objectives for prompt
                    let objectivesList = "[]";
                    if (typeof scenario === 'object' && 'objectives' in scenario) {
                        objectivesList = JSON.stringify(scenario.objectives);
                    }

                    systemInstruction = SYSTEM_PROMPT_SOCIAL_SIMULATOR
                        .replace(/\${persona_name}/g, aiPersona.name)
                        .replace(/\${persona_disposition}/g, aiPersona.disposition)
                        .replace(/\${scenario_context}/g, typeof scenario === 'string' ? scenario : JSON.stringify(scenario))
                        .replace(/\${user_persona_name}/g, userEgo.name)
                        .replace(/\${user_persona_desc}/g, userEgo.description)
                        .replace(/\${target_language}/g, targetLanguage)
                        .replace(/\${native_language}/g, nativeLanguage)
                        .replace(/\${native_hack_example}/g, nativeHackExample)
                        .replace(/\${difficulty_instruction}/g, difficultyInstruction)
                        .replace(/\${native_hack_example}/g, nativeHackExample)
                        .replace(/\${difficulty_instruction}/g, difficultyInstruction)
                        .replace(/\${objectives_list}/g, objectivesList)
                        .replace(/\${last_user_message}/g, text);
                } else {
                    // Standard Mode
                    const registerDesc = registerLevel < 30 ? "Very Casual/Intimate" :
                        registerLevel < 70 ? "Neutral/Polite" : "Very Formal/Honorific";

                    const interruptInstruction = interruptMode
                        ? `CRITICAL INSTRUCTION: If the user makes a grammar mistake or uses unnatural phrasing, you MUST interrupt the roleplay.
                       1. Break character briefly.
                       2. START your response with "⚠️ [Correction in ${targetLanguage}]" to fix the error.
                       3. Then resume the roleplay naturally.`
                        : `Do NOT interrupt the flow for minor errors during the roleplay response. Provide feedback strictly in the JSON 'feedback' field.`;

                    systemInstruction = `
                You are a roleplay partner in a language learning app.

                SCENARIO: ${typeof scenario === 'string' ? scenario : JSON.stringify(scenario)}
                TARGET LANGUAGE: ${targetLanguage}
                CURRENT REGISTER LEVEL: ${registerLevel}/100 (${registerDesc})

                ${interruptInstruction}

                INSTRUCTIONS:
                1. Roleplay the scenario naturally in ${targetLanguage}.
                2. Adapt your tone and vocabulary strictly to the Register Level.
                3. Analyze the user's latest message (the one provided in the prompt) for grammar and pragmatics.
                4. Provide your response AND feedback in the following JSON format:
                {
                    "roleplay_response": "Your character's reply in ${targetLanguage}",
                    "feedback": {
                        "grammar_correction": "Corrected sentence in ${targetLanguage} or null if perfect",
                        "explanation": "Brief explanation of the error or suggestion in ${nativeLanguage}",
                        "user_message_corrections": ["Alternative 1", "Alternative 2"],
                        "pragmatic_analysis": "Brief comment on tone/appropriateness in ${nativeLanguage}"
                    }
                }
                5. Do NOT act as an AI assistant in the 'roleplay_response'.
                6. Ensure the output is valid JSON.
                `;
                }

                if (provider === 'gemini') {
                    const history = messages.map(m => ({
                        role: m.role,
                        parts: [{ text: m.text }]
                    }));

                    const finalModel = model || 'models/gemini-1.5-flash';
                    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${finalModel}:generateContent?key=${apiKey}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            contents: [
                                ...history,
                                { role: 'user', parts: [{ text: `[System: Register=${registerLevel}/100] ${text}` }] }
                            ],
                            systemInstruction: {
                                parts: [{ text: systemInstruction }]
                            },
                            generationConfig: {
                                responseMimeType: "application/json"
                            }
                        })
                    });

                    if (!response.ok) {
                        const errData = await response.json();
                        throw new Error(errData.error?.message || "Gemini API Error");
                    }

                    const data = await response.json();
                    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (!rawText) throw new Error("No content generated");

                    try {
                        const parsed = JSON.parse(rawText);
                        if (mode === 'stress') {
                            aiText = parsed.ai_response;
                            feedback = {
                                sentiment_score: parsed.sentiment_score,
                                director_feedback: parsed.director_feedback,
                                internal_monologue: parsed.turn_analysis?.internal_monologue || parsed.internal_monologue,
                                user_message_corrections: parsed.turn_analysis?.user_message_corrections || parsed.user_message_corrections || parsed.better_response,
                                turn_analysis: {
                                    turn_number: 0, // Placeholder
                                    ai_aggression_intensity: 0,
                                    user_message: text,
                                    ai_response: parsed.ai_response,
                                    internal_monologue: parsed.turn_analysis?.internal_monologue || parsed.internal_monologue,
                                    persona_sync_score: 100,
                                    detected_user_archetype: 'N/A',
                                    persona_failure_type: undefined,
                                    persona_failure_reason: undefined,
                                    suggested_correction: undefined,
                                    cheat_code_used: undefined,
                                    influence_delta: 0,
                                    completed_objectives: parsed.turn_analysis?.completed_objectives || parsed.completed_objectives || [],
                                    next_turn_hint: parsed.turn_analysis?.next_turn_hint || parsed.next_turn_hint
                                }
                            };
                        } else if (mode === 'social_sim') {
                            aiText = parsed.ai_response;
                            feedback = {
                                sentiment_score: parsed.turn_analysis?.ai_aggression_intensity,
                                director_feedback: parsed.director_feedback,
                                turn_analysis: parsed.turn_analysis
                            };

                            // Capture objectives from social sim too
                            const socialObjectives = parsed.turn_analysis?.completed_objectives || [];
                            if (socialObjectives && socialObjectives.length > 0) {
                                setCompletedObjectives(prev => {
                                    const newSet = new Set(prev);
                                    socialObjectives.forEach((idx: number) => newSet.add(idx));
                                    return Array.from(newSet);
                                });
                            }
                        } else {
                            aiText = parsed.roleplay_response;
                            feedback = parsed.feedback;
                        }
                    } catch (e) {
                        console.error("Failed to parse JSON", e);
                        aiText = rawText;
                    }

                    // Log token usage for analytics
                    const usageMetadata = data.usageMetadata;
                    if (usageMetadata) {
                        const promptTokens = usageMetadata.promptTokenCount || 0;
                        const candidatesTokens = usageMetadata.candidatesTokenCount || 0;
                        const totalTokens = usageMetadata.totalTokenCount || 0;
                        const cost = calculateCost(finalModel, promptTokens, candidatesTokens);

                        logAIGeneration({
                            module: 'roleplay_arena',
                            action: 'roleplay_chat',
                            model: finalModel,
                            promptTokens,
                            candidatesTokens,
                            totalTokens,
                            estimatedCostUSD: cost
                        });
                    }

                } else if (provider === 'groq') {
                    // (Keep existing Groq logic)
                    const history = messages.map(m => ({
                        role: m.role === 'model' ? 'assistant' : 'user',
                        content: m.text
                    }));

                    const finalModel = model || 'llama3-8b-8192';

                    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${apiKey}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            messages: [
                                { role: 'system', content: systemInstruction },
                                ...history,
                                { role: 'user', content: `[System: Register=${registerLevel}/100] ${text}` }
                            ],
                            model: finalModel,
                            response_format: { type: "json_object" }
                        })
                    });

                    if (!response.ok) {
                        const errData = await response.json();
                        throw new Error(errData.error?.message || "Groq API Error");
                    }

                    const data = await response.json();
                    const rawText = data.choices?.[0]?.message?.content;

                    try {
                        const parsed = JSON.parse(rawText);
                        // ... (same parsing logic)
                        if (mode === 'stress') {
                            aiText = parsed.ai_response;
                            feedback = {
                                sentiment_score: parsed.sentiment_score,
                                director_feedback: parsed.director_feedback,
                                internal_monologue: parsed.internal_monologue,
                                better_response: parsed.better_response,
                                turn_analysis: {
                                    turn_number: 0, // Placeholder
                                    ai_aggression_intensity: 0,
                                    user_message: text,
                                    ai_response: parsed.ai_response,
                                    internal_monologue: parsed.internal_monologue,
                                    persona_sync_score: 100,
                                    detected_user_archetype: 'N/A',
                                    persona_failure_type: undefined,
                                    persona_failure_reason: undefined,
                                    suggested_correction: undefined,
                                    cheat_code_used: undefined,
                                    influence_delta: 0,
                                    completed_objectives: [],
                                    next_turn_hint: parsed.next_turn_hint
                                }
                            };
                        } else if (mode === 'social_sim') {
                            // Social Simulator Mode
                            aiText = parsed.ai_response;
                            feedback = {
                                sentiment_score: parsed.turn_analysis?.ai_aggression_intensity,
                                director_feedback: parsed.director_feedback,
                                turn_analysis: {
                                    ...parsed.turn_analysis,
                                    next_turn_hint: parsed.next_turn_hint
                                }
                            };

                            // Update completed objectives state
                            if (parsed.turn_analysis?.completed_objectives && Array.isArray(parsed.turn_analysis.completed_objectives)) {
                                const newIndices = parsed.turn_analysis.completed_objectives;
                                setCompletedObjectives(prev => Array.from(new Set([...prev, ...newIndices])));
                            }
                        } else {
                            aiText = parsed.roleplay_response;
                            feedback = parsed.feedback;
                        }
                    } catch (e) {
                        console.error("Failed to parse JSON", e);
                        aiText = rawText;
                    }

                    // Log token usage for analytics (Groq)
                    const groqUsage = data.usage;
                    if (groqUsage) {
                        const promptTokens = groqUsage.prompt_tokens || 0;
                        const candidatesTokens = groqUsage.completion_tokens || 0;
                        const totalTokens = groqUsage.total_tokens || 0;
                        const cost = calculateCost(finalModel, promptTokens, candidatesTokens);

                        logAIGeneration({
                            module: 'roleplay_arena',
                            action: mode === 'social_sim' ? 'social_sim_chat' : mode === 'stress' ? 'stress_chat' : 'roleplay_chat',
                            model: finalModel,
                            promptTokens,
                            candidatesTokens,
                            totalTokens,
                            estimatedCostUSD: cost
                        });
                    }
                }
            }

            if (!aiText) throw new Error("No content generated");

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                text: aiText,
                timestamp: Date.now(),
                feedback
            };

            setMessages(prev => [...prev, aiMessage]);

        } catch (err: any) {
            console.error("Roleplay Error:", err);
            setError(err.message || "AI Service encountered an error.");
        } finally {
            setIsLoading(false);
        }
    }, [apiKey, model, provider, messages]);

    const clearChat = useCallback(() => {
        setMessages([]);
        setError(null);
        setCompletedObjectives([]);
    }, []);

    const analyzeMission = useCallback(async (
        missionContext: any,
        targetLanguage: string,
        nativeLanguage: string
    ): Promise<MissionReport | null> => {
        // Fallback for mission analysis
        if (!apiKey && provider === 'gemini') {
            try {
                const history = messages.map(m => ({
                    role: m.role,
                    content: m.text,
                    feedback: m.feedback
                }));
                return await aiService.analyzeRoleplay({
                    targetLanguage,
                    nativeLanguage,
                    history,
                    missionContext
                }) as MissionReport;
            } catch (e) {
                console.error("Backend Analysis Error", e);
                setError("Failed to generate mission report via backend.");
                return null;
            }
        }

        if (!apiKey) return null;

        setIsLoading(true);
        try {
            const history = messages.map(m => ({
                role: m.role,
                content: m.text,
                feedback: m.feedback
            }));

            const prompt = `
            CONTEXT:
            ${JSON.stringify(missionContext)}

            HISTORY:
            ${JSON.stringify(history)}
            `;

            const systemInstruction = SYSTEM_PROMPT_ROLEPLAY_ANALYSIS
                .replace(/\${target_language}/g, targetLanguage)
                .replace(/\${native_language}/g, nativeLanguage);

            let analysisJson: MissionReport | null = null;

            // ... (Existing logic for direct calls)
            if (provider === 'gemini') {
                const finalModel = model || 'models/gemini-1.5-flash';
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${finalModel}:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ role: 'user', parts: [{ text: prompt }] }],
                        systemInstruction: { parts: [{ text: systemInstruction }] },
                        generationConfig: { responseMimeType: "application/json" }
                    })
                });

                if (!response.ok) throw new Error("Analysis failed");
                const data = await response.json();
                const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) analysisJson = JSON.parse(text);

            } else if (provider === 'groq') {
                // ... (Existing Groq logic)
                const finalModel = model || 'llama3-8b-8192';
                const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        messages: [
                            { role: 'system', content: systemInstruction },
                            { role: 'user', content: prompt }
                        ],
                        model: finalModel,
                        response_format: { type: "json_object" }
                    })
                });

                if (!response.ok) throw new Error("Analysis failed");
                const data = await response.json();
                const text = data.choices?.[0]?.message?.content;
                if (text) analysisJson = JSON.parse(text);
            }

            return analysisJson;

        } catch (e) {
            console.error("Analysis Error", e);
            setError("Failed to generate mission report.");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [apiKey, model, provider, messages]);

    // NEW: Generate Behavioral Forensic Report for Social Simulator mode
    const generateForensicReport = useCallback(async (
        missionContext: any,
        selectedPersona: AlterEgo,
        targetLanguage: string,
        nativeLanguage: string
    ): Promise<BehavioralForensicReport | null> => {
        // Fallback for forensics
        if (!apiKey && provider === 'gemini') {
            try {
                const history = messages.map((m, idx) => ({
                    turn: Math.floor(idx / 2) + 1,
                    role: m.role,
                    content: m.text,
                    turn_analysis: m.feedback?.turn_analysis
                }));
                return await aiService.generateForensics({
                    targetLanguage,
                    nativeLanguage,
                    history,
                    missionContext,
                    userPersona: selectedPersona
                }) as BehavioralForensicReport;
            } catch (e) {
                console.error("Backend Forensics Error", e);
                setError("Failed to generate forensic report via backend.");
                return null;
            }
        }

        if (!apiKey) return null;

        setIsLoading(true);
        try {
            const history = messages.map((m, idx) => ({
                turn: Math.floor(idx / 2) + 1,
                role: m.role,
                content: m.text,
                turn_analysis: m.feedback?.turn_analysis
            }));

            const prompt = `
            MISSION CONTEXT:
            ${JSON.stringify(missionContext)}

            USER'S SELECTED ALTER-EGO:
            ${JSON.stringify(selectedPersona)}

            CONVERSATION HISTORY WITH TURN ANALYSIS:
            ${JSON.stringify(history)}
            `;

            const systemInstruction = SYSTEM_PROMPT_BEHAVIORAL_FORENSICS
                .replace(/\${target_language}/g, targetLanguage)
                .replace(/\${native_language}/g, nativeLanguage);

            let forensicReport: BehavioralForensicReport | null = null;

            // ... (Existing logic for direct calls)
            if (provider === 'gemini') {
                // ...
                const finalModel = model || 'models/gemini-1.5-flash';
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${finalModel}:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ role: 'user', parts: [{ text: prompt }] }],
                        systemInstruction: { parts: [{ text: systemInstruction }] },
                        generationConfig: { responseMimeType: "application/json" }
                    })
                });

                if (!response.ok) throw new Error("Forensic analysis failed");
                const data = await response.json();
                const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) forensicReport = JSON.parse(text);

                // Log token usage for analytics (Gemini Forensic Report)
                const usageMetadata = data.usageMetadata;
                if (usageMetadata) {
                    const promptTokens = usageMetadata.promptTokenCount || 0;
                    const candidatesTokens = usageMetadata.candidatesTokenCount || 0;
                    const totalTokens = usageMetadata.totalTokenCount || 0;
                    const cost = calculateCost(finalModel, promptTokens, candidatesTokens);

                    logAIGeneration({
                        module: 'roleplay_arena',
                        action: 'forensic_report',
                        model: finalModel,
                        promptTokens,
                        candidatesTokens,
                        totalTokens,
                        estimatedCostUSD: cost
                    });
                }

            } else if (provider === 'groq') {
                // ...
                const finalModel = model || 'llama3-8b-8192';
                const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        messages: [
                            { role: 'system', content: systemInstruction },
                            { role: 'user', content: prompt }
                        ],
                        model: finalModel,
                        response_format: { type: "json_object" }
                    })
                });

                if (!response.ok) throw new Error("Forensic analysis failed");
                const data = await response.json();
                const text = data.choices?.[0]?.message?.content;
                if (text) forensicReport = JSON.parse(text);

                // Log token usage for analytics (Groq Forensic Report)
                const groqUsage = data.usage;
                if (groqUsage) {
                    const promptTokens = groqUsage.prompt_tokens || 0;
                    const candidatesTokens = groqUsage.completion_tokens || 0;
                    const totalTokens = groqUsage.total_tokens || 0;
                    const cost = calculateCost(finalModel, promptTokens, candidatesTokens);

                    logAIGeneration({
                        module: 'roleplay_arena',
                        action: 'forensic_report',
                        model: finalModel,
                        promptTokens,
                        candidatesTokens,
                        totalTokens,
                        estimatedCostUSD: cost
                    });
                }
            }

            return forensicReport;

        } catch (e) {
            console.error("Forensic Report Error", e);
            setError("Failed to generate behavioral forensic report.");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [apiKey, model, provider, messages]);

    return {
        messages,
        sendMessage,
        isLoading,
        error,
        clearChat,
        analyzeMission,
        generateForensicReport,
        completedObjectives,
        setCompletedObjectives
    };
};
