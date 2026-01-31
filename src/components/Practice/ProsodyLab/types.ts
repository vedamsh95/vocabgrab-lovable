
export type Language = 'English' | 'Spanish' | 'French' | 'German' | 'Hindi' | 'Japanese';
export type Difficulty = 'Rookie' | 'Intermediate' | 'Advanced' | 'Native';
export type Topic = 'General' | 'Business' | 'Travel' | 'Tongue Twister' | 'Custom';
export type SpeakingPace = 'Slow' | 'Moderate' | 'Fast';
export type AIProvider = 'Gemini' | 'Groq';

export interface AppSettings {
    provider: AIProvider;
    geminiKey: string;
    groqKey: string;
}


export interface PauseEvent {
    start: number;
    end: number;
    duration: number;
}

export interface WaveformAnalysis {
    speedRatio: number; // 1.0 is perfect match, >1.0 is slower, <1.0 is faster
    pauseCountDiff: number;
    userPauses: PauseEvent[]; // Changed to array of events
    refPauses: PauseEvent[]; // Changed to array of events
    amplitudeMatchScore: number; // 0-100 score of how well volume "shapes" matched after normalization
    durationDiff: number; // in seconds
}

export interface WordMetric {
    word: string;
    score: number; // 0-100
    status: 'correct' | 'distorted' | 'omitted' | 'inserted';
    ipa: string; // IPA of user pronunciation
    targetIpa: string; // IPA of expected pronunciation
    spokenWord?: string; // The closest text representation of what the user actually said (for TTS)
    suggestion?: string; // Specific tip for this word
}

export interface FeedbackResult {
    score: number;
    transcription: string;
    feedback: string;
    phoneticComparison?: string; // Global phonetic comparison
    matched: boolean;
    wordBreakdown?: WordMetric[]; // New: Granular analysis
    waveformAnalysis?: WaveformAnalysis;
}

export const AudioStatus = {
    IDLE: 'IDLE',
    GENERATING_TTS: 'GENERATING_TTS',
    PLAYING_TTS: 'PLAYING_TTS',
    RECORDING: 'RECORDING',
    ANALYZING: 'ANALYZING',
    ERROR: 'ERROR',
} as const;

export type AudioStatus = typeof AudioStatus[keyof typeof AudioStatus];

export interface PracticePhrase {
    text: string;
    translation?: string;
    difficulty: Difficulty;
    category: Topic;
    language?: Language;
}
