import { useState, useRef, useCallback, useEffect } from 'react';

interface UseAudioRecorderReturn {
    isRecording: boolean;
    startRecording: () => Promise<void>;
    stopRecording: () => Promise<Blob | null>;
    audioData: Uint8Array;
    duration: number;
}

export const useAudioRecorder = (): UseAudioRecorderReturn => {
    const [isRecording, setIsRecording] = useState(false);
    const [duration, setDuration] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const startTimeRef = useRef<number>(0);
    const timerRef = useRef<number | null>(null);

    // Web Audio API for visualization
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const requestRef = useRef<number | null>(null);
    const [audioData, setAudioData] = useState<Uint8Array>(new Uint8Array(0));

    const startRecording = useCallback(async () => {
        try {
            // Disable default processing to get raw audio (fixes gating/suppression)
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });

            // Setup Visualizer
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            }
            const audioContext = audioContextRef.current;

            // CRITICAL: Ensure context is running (browsers suspend it by default)
            if (audioContext.state === 'suspended') {
                await audioContext.resume();
            }

            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 2048; // Larger buffer for smoother waveform
            const source = audioContext.createMediaStreamSource(stream);
            source.connect(analyser);

            analyserRef.current = analyser;
            sourceRef.current = source;

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const updateVisualizer = () => {
                if (!analyserRef.current) return;
                // Use TimeDomainData for waveform (oscilloscope style)
                analyserRef.current.getByteTimeDomainData(dataArray);
                setAudioData(new Uint8Array(dataArray)); // Copy to trigger re-render
                requestRef.current = requestAnimationFrame(updateVisualizer);
            };
            updateVisualizer();

            // Setup Recorder
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.start(200); // Collect chunks every 200ms
            startTimeRef.current = Date.now();
            setIsRecording(true);

            timerRef.current = window.setInterval(() => {
                setDuration((Date.now() - startTimeRef.current) / 1000);
            }, 100);

        } catch (error) {
            console.error("Error accessing microphone:", error);
        }
    }, []);

    const stopRecording = useCallback(async (): Promise<Blob | null> => {
        return new Promise((resolve) => {
            if (!mediaRecorderRef.current) {
                resolve(null);
                return;
            }

            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                console.log("Recording stopped. Blob size:", audioBlob.size, "Type:", audioBlob.type);

                // Cleanup
                if (timerRef.current) clearInterval(timerRef.current);
                if (requestRef.current) cancelAnimationFrame(requestRef.current);

                // Stop tracks
                mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());

                // Disconnect audio nodes
                sourceRef.current?.disconnect();
                // Don't close context, reuse it

                setIsRecording(false);
                setDuration(0);
                setAudioData(new Uint8Array(0));

                resolve(audioBlob);
            };

            mediaRecorderRef.current.stop();
        });
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            if (audioContextRef.current?.state !== 'closed') {
                audioContextRef.current?.close();
            }
        };
    }, []);

    return {
        isRecording,
        startRecording,
        stopRecording,
        audioData,
        duration
    };
};
