import React, { useEffect, useRef } from 'react';
import { BRAND_COLORS } from '../../../lib/brandColors';

interface VisualizerProps {
    analyserRef: React.MutableRefObject<AnalyserNode | null>;
    isRecording: boolean;
    isPlaying: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ analyserRef, isRecording, isPlaying }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const renderFrame = () => {
            animationRef.current = requestAnimationFrame(renderFrame);

            // Handle resizing
            if (canvas.width !== canvas.offsetWidth || canvas.height !== canvas.offsetHeight) {
                canvas.width = canvas.offsetWidth;
                canvas.height = canvas.offsetHeight;
            }

            const width = canvas.width;
            const height = canvas.height;

            // Clear with a fade effect for trailing
            ctx.fillStyle = 'rgba(15, 23, 42, 0.2)'; // Dark background with transparency
            ctx.fillRect(0, 0, width, height);

            // Draw Grid Lines (Retro aesthetics)
            ctx.strokeStyle = BRAND_COLORS.slateDark;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            ctx.lineTo(width, height / 2);
            ctx.stroke();

            if (!analyserRef.current) return;

            const analyser = analyserRef.current;
            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            analyser.getByteTimeDomainData(dataArray);

            ctx.lineWidth = 3;

            // Dynamic Color based on state
            if (isRecording) {
                ctx.strokeStyle = BRAND_COLORS.error; // Red for user recording
                ctx.shadowColor = BRAND_COLORS.error;
            } else if (isPlaying) {
                ctx.strokeStyle = BRAND_COLORS.green; // Green for ghost/reference
                ctx.shadowColor = BRAND_COLORS.green;
            } else {
                ctx.strokeStyle = BRAND_COLORS.slateLight; // Idle
                ctx.shadowColor = 'transparent';
            }

            ctx.shadowBlur = 10;
            ctx.beginPath();

            const sliceWidth = width * 1.0 / bufferLength;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * height / 2;

                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }

                x += sliceWidth;
            }

            ctx.lineTo(canvas.width, canvas.height / 2);
            ctx.stroke();
        };

        renderFrame();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [analyserRef, isRecording, isPlaying]);

    return (
        <canvas
            ref={canvasRef}
            className="w-full h-48 rounded-xl border border-border-default bg-bg-elevated shadow-inner"
        />
    );
};

export default Visualizer;
