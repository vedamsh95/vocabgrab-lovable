import React, { useEffect, useRef } from 'react';
import { BRAND_COLORS } from '../../../lib/brandColors';
import type { WaveformAnalysis, PauseEvent, SpeakingPace } from './types';
import { Clock, Pause, Zap, ArrowUpRight } from 'lucide-react';

interface WaveformComparisonProps {
    referenceBuffer: AudioBuffer | null;
    userBuffer: AudioBuffer | null;
    analysis?: WaveformAnalysis;
    targetPace: SpeakingPace;
}

const WaveformComparison: React.FC<WaveformComparisonProps> = ({ referenceBuffer, userBuffer, analysis, targetPace }) => {
    const refCanvasRef = useRef<HTMLCanvasElement>(null);
    const userCanvasRef = useRef<HTMLCanvasElement>(null);

    const drawWaveform = (buffer: AudioBuffer, canvas: HTMLCanvasElement, color: string, pauses: PauseEvent[] = []) => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // High DPI fix
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = rect.height;

        const data = buffer.getChannelData(0);
        const barCount = 100;
        const step = Math.floor(data.length / barCount);
        const barWidth = width / barCount - 2;

        ctx.clearRect(0, 0, width, height);

        // Draw background line
        ctx.beginPath();
        ctx.strokeStyle = BRAND_COLORS.slate; // slate-700
        ctx.lineWidth = 1;
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();

        // Draw Pauses Highlight (Background)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        pauses.forEach(p => {
            const startX = (p.start / buffer.duration) * width;
            const w = (p.duration / buffer.duration) * width;
            ctx.fillRect(startX, 0, w, height);
        });

        ctx.fillStyle = color;

        // Normalize logic
        let maxVal = 0;
        for (let i = 0; i < data.length; i++) if (Math.abs(data[i]) > maxVal) maxVal = Math.abs(data[i]);
        const normalizeScale = maxVal > 0 ? 1 / maxVal : 1;

        for (let i = 0; i < barCount; i++) {
            let chunkSum = 0;
            for (let j = 0; j < step; j++) {
                const idx = i * step + j;
                if (idx < data.length) chunkSum += Math.abs(data[idx]);
            }
            const avg = (chunkSum / step) * normalizeScale;
            const barHeight = Math.max(2, avg * height * 1.5);
            const y = (height - barHeight) / 2;

            ctx.beginPath();
            ctx.roundRect(i * (width / barCount), y, Math.max(1, barWidth), barHeight, 4);
            ctx.fill();
        }
    };

    useEffect(() => {
        if (refCanvasRef.current && referenceBuffer) {
            drawWaveform(referenceBuffer, refCanvasRef.current, BRAND_COLORS.primary, analysis?.refPauses);
        }
        if (userCanvasRef.current && userBuffer) {
            drawWaveform(userBuffer, userCanvasRef.current, BRAND_COLORS.error, analysis?.userPauses);
        }
    }, [referenceBuffer, userBuffer, analysis]);

    const getSpeedInsights = (ratio: number, pace: SpeakingPace) => {
        // ratio = userDuration / refDuration
        // < 1.0 = User is faster (shorter duration)
        // > 1.0 = User is slower (longer duration)

        if (ratio >= 0.85 && ratio <= 1.15) {
            return {
                status: 'Perfect Sync',
                color: 'text-emerald-400',
                msg: `You matched the ${pace} pace perfectly.`
            };
        }

        if (ratio < 0.85) {
            // User is faster
            if (pace === 'Slow') {
                return { status: 'Faster than Target', color: 'text-blue-400', msg: 'Great! You might be ready for Moderate speed.' };
            }
            if (pace === 'Moderate') {
                return { status: 'Faster than Target', color: 'text-blue-400', msg: 'Excellent flow! Try Fast/Native speed.' };
            }
            return { status: 'Very Fast', color: 'text-yellow-400', msg: 'Fast is good, but ensure clear articulation.' };
        }

        // User is slower
        return { status: 'Slower than Target', color: 'text-yellow-400', msg: 'Keep practicing to increase fluidity.' };
    };

    const getIntonationInsights = (score: number) => {
        if (score >= 85) return "Excellent! Your voice carries the same energy dynamics as the native speaker.";
        if (score >= 70) return "Good job. Focus on emphasizing the important words (nouns/verbs) slightly more.";
        if (score >= 55) return "Your pitch range seems compressed. Try to speak more expressively.";
        return "Detected flat intonation. Try to mimic the 'music' of the sentence, rising and falling.";
    };

    const speedData = analysis ? getSpeedInsights(analysis.speedRatio, targetPace) : null;
    const intonationMsg = analysis ? getIntonationInsights(analysis.amplitudeMatchScore) : "";

    return (
        <div className="flex flex-col gap-6 w-full">

            {/* Visual Canvas Section */}
            <div className="flex flex-col gap-2">
                <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800">
                    <div className="flex justify-between items-end mb-3">
                        <span className="text-xs text-emerald-500 font-bold uppercase tracking-wider flex items-center gap-1">Ghost Trace ({targetPace})</span>
                        <span className="text-xs text-slate-500 font-mono">{referenceBuffer?.duration.toFixed(2)}s</span>
                    </div>
                    <canvas ref={refCanvasRef} className="w-full h-24 rounded-lg" style={{ width: '100%', height: '96px' }} />
                    {analysis && analysis.refPauses.length > 0 && (
                        <div className="mt-2 text-[10px] text-slate-600 flex gap-2">
                            <span>Target Pauses:</span>
                            {analysis.refPauses.map((p, i) => <span key={i} className="text-emerald-900 bg-emerald-500/10 px-1 rounded">{p.start.toFixed(1)}s</span>)}
                        </div>
                    )}
                </div>

                <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800">
                    <div className="flex justify-between items-end mb-3">
                        <span className="text-xs text-red-500 font-bold uppercase tracking-wider">Your Trace</span>
                        <span className="text-xs text-slate-500 font-mono">{userBuffer?.duration.toFixed(2)}s</span>
                    </div>
                    <canvas ref={userCanvasRef} className="w-full h-24 rounded-lg" style={{ width: '100%', height: '96px' }} />
                    {analysis && analysis.userPauses.length > 0 && (
                        <div className="mt-2 text-[10px] text-slate-600 flex gap-2">
                            <span>Your Pauses:</span>
                            {analysis.userPauses.map((p, i) => <span key={i} className="text-red-900 bg-red-500/10 px-1 rounded">{p.start.toFixed(1)}s</span>)}
                        </div>
                    )}
                </div>
            </div>

            {/* Analysis Report Section */}
            {analysis && speedData && (
                <div className="bg-slate-900 rounded-xl border border-slate-800 p-5">
                    <h4 className="text-sm font-semibold text-slate-300 mb-4 border-b border-slate-800 pb-2">Waveform Analysis Report</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                        <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/50 flex flex-col gap-1 relative overflow-hidden">
                            <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider z-10">
                                <Clock className="w-3 h-3" /> Pace & Speed
                            </div>
                            <div className={`text-lg font-medium z-10 ${speedData.color}`}>
                                {speedData.status}
                            </div>
                            <div className="text-xs text-slate-500 z-10">{speedData.msg}</div>
                            {/* Visual hint for upgrade */}
                            {speedData.status.includes('Faster') && (
                                <ArrowUpRight className="absolute top-2 right-2 text-slate-800 w-12 h-12 -mr-3 -mt-3" />
                            )}
                        </div>

                        <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/50 flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider">
                                <Pause className="w-3 h-3" /> Pause Analysis
                            </div>
                            <div className="text-lg font-medium text-slate-200">
                                {analysis.pauseCountDiff === 0 ? 'Matched Rhythm' : Math.abs(analysis.pauseCountDiff) + (analysis.pauseCountDiff > 0 ? ' extra pauses' : ' fewer pauses')}
                            </div>
                            <div className="text-xs text-slate-500">
                                You paused {analysis.userPauses.length}x (Target: {analysis.refPauses.length}x)
                            </div>
                        </div>

                        <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/50 flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider">
                                <Zap className="w-3 h-3" /> Intonation Match
                            </div>
                            <div className={`text-lg font-medium ${analysis.amplitudeMatchScore > 85 ? 'text-emerald-400' : analysis.amplitudeMatchScore > 70 ? 'text-cyan-400' : analysis.amplitudeMatchScore > 55 ? 'text-yellow-400' : 'text-red-400'}`}>
                                {analysis.amplitudeMatchScore}% Match
                            </div>
                            <div className="text-xs text-slate-500 leading-tight">{intonationMsg}</div>
                        </div>

                    </div>

                    <div className="mt-4 text-xs text-slate-500 bg-slate-800/30 p-2 rounded border border-slate-800/50 italic">
                        * Note: Light shaded areas on the waveforms indicate detected pauses/silence.
                    </div>
                </div>
            )}
        </div>
    );
};

export default WaveformComparison;
