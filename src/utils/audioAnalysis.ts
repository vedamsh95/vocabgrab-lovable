import type { WaveformAnalysis, PauseEvent } from "../components/Practice/ProsodyLab/types";

/**
 * Normalizes an audio buffer so the peak amplitude is 1.0.
 * Useful for visual consistency between two different recordings.
 */
const getNormalizedData = (buffer: AudioBuffer): Float32Array => {
    const raw = buffer.getChannelData(0);
    // Find max amplitude
    let max = 0;
    for (let i = 0; i < raw.length; i++) {
        if (Math.abs(raw[i]) > max) max = Math.abs(raw[i]);
    }

    // Normalize if signal is not silent
    const normalized = new Float32Array(raw.length);
    if (max > 0) {
        const scale = 1 / max;
        for (let i = 0; i < raw.length; i++) {
            normalized[i] = raw[i] * scale;
        }
    }
    return normalized;
};

/**
 * Detects pauses (silence) in the audio buffer.
 * Returns an array of PauseEvents { start, end, duration }.
 */
const detectPauses = (data: Float32Array, sampleRate: number): PauseEvent[] => {
    const threshold = 0.02; // relative amplitude threshold for "silence"
    const minPauseDuration = 0.2; // seconds

    const pauses: PauseEvent[] = [];
    let isPaused = false;
    let pauseStart = 0;

    for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const amp = Math.abs(data[i]);

        if (amp < threshold) {
            if (!isPaused) {
                isPaused = true;
                pauseStart = t;
            }
        } else {
            if (isPaused) {
                const duration = t - pauseStart;
                if (duration >= minPauseDuration) {
                    pauses.push({ start: pauseStart, end: t, duration });
                }
                isPaused = false;
            }
        }
    }

    // Check if ended in pause
    if (isPaused) {
        const duration = (data.length / sampleRate) - pauseStart;
        if (duration >= minPauseDuration) {
            pauses.push({ start: pauseStart, end: data.length / sampleRate, duration });
        }
    }

    return pauses;
};

/**
 * Calculates a rough match score (0-100) between two amplitude envelopes.
 */
const compareEnvelopes = (refData: Float32Array, userData: Float32Array): number => {
    // Determine the shorter length to compare overlapping parts
    const len = Math.min(refData.length, userData.length);
    const step = 1000; // Compare every 1000th sample for performance

    let diffSum = 0;
    let count = 0;

    for (let i = 0; i < len; i += step) {
        diffSum += Math.abs(refData[i] - userData[i]);
        count++;
    }

    if (count === 0) return 0;

    const avgDiff = diffSum / count;
    // avgDiff is between 0 and 1 (since data is normalized). 
    // If avgDiff is 0, match is perfect (100). If avgDiff is 1, match is 0.
    // Realistically, avgDiff > 0.5 is poor.

    const score = Math.max(0, 100 * (1 - avgDiff));
    return parseFloat(score.toFixed(1));
};

/**
 * Main comparison logic.
 */
export const compareAudioBuffers = (refBuffer: AudioBuffer, userBuffer: AudioBuffer): WaveformAnalysis => {
    // 1. Calculate Duration Difference
    const durationDiff = userBuffer.duration - refBuffer.duration;

    // 2. Calculate Speed Ratio
    // If user takes 5s and ref takes 4s, ratio = 1.25 (User is slower)
    const speedRatio = userBuffer.duration / refBuffer.duration;

    // 3. Pause Analysis
    const refData = getNormalizedData(refBuffer);
    const userData = getNormalizedData(userBuffer);

    const refPauses = detectPauses(refData, refBuffer.sampleRate);
    const userPauses = detectPauses(userData, userBuffer.sampleRate);
    const pauseCountDiff = userPauses.length - refPauses.length;

    // 4. Intonation/Envelope Match
    // We normalize strictly for shape comparison (ignoring volume differences)
    const amplitudeMatchScore = compareEnvelopes(refData, userData);

    return {
        speedRatio,
        pauseCountDiff,
        userPauses,
        refPauses,
        amplitudeMatchScore,
        durationDiff
    };
};
