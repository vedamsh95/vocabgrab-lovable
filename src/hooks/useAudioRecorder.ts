import { useState, useRef, useCallback, useEffect } from 'react';

interface UseAudioRecorderReturn {
    isRecording: boolean;
    startRecording: (deviceId?: string) => Promise<void>;
    stopRecording: () => Promise<Blob | null>;
    audioData: Uint8Array;
    duration: number;
    devices: MediaDeviceInfo[];
}

export const useAudioRecorder = (): UseAudioRecorderReturn => {
    const [isRecording, setIsRecording] = useState(false);
    const [duration, setDuration] = useState(0);
    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const startTimeRef = useRef<number>(0);
    const timerRef = useRef<number | null>(null);
    const mimeTypeRef = useRef<string>('');

    // Web Audio API for visualization
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const requestRef = useRef<number | null>(null);
    const [audioData, setAudioData] = useState<Uint8Array>(new Uint8Array(0));

    // Fetch devices on mount
    useEffect(() => {
        const getDevices = async () => {
            try {
                // Request permission first to get labels
                await navigator.mediaDevices.getUserMedia({ audio: true });
                const devs = await navigator.mediaDevices.enumerateDevices();
                const audioInputs = devs.filter(d => d.kind === 'audioinput');
                setDevices(audioInputs);
                console.log("Available Audio Devices:", audioInputs);
            } catch (err) {
                console.error("Error fetching devices:", err);
            }
        };
        getDevices();
    }, []);

    const startRecording = useCallback(async (deviceId?: string) => {
        try {
            const constraints: MediaStreamConstraints = {
                audio: {
                    deviceId: deviceId ? { exact: deviceId } : undefined,
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            };

            console.log("Starting recording with constraints:", constraints);
            const stream = await navigator.mediaDevices.getUserMedia(constraints);

            // Determine supported MIME type
            const mimeTypes = [
                'audio/webm;codecs=opus',
                'audio/webm',
                'audio/mp4',
                'audio/ogg;codecs=opus'
            ];

            let selectedMimeType = '';
            for (const type of mimeTypes) {
                if (MediaRecorder.isTypeSupported(type)) {
                    selectedMimeType = type;
                    break;
                }
            }

            console.log("Selected MIME Type:", selectedMimeType);
            mimeTypeRef.current = selectedMimeType;

            // Setup Visualizer
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            }
            const audioContext = audioContextRef.current;

            // CRITICAL: Ensure context is running
            if (audioContext.state === 'suspended') {
                await audioContext.resume();
            }

            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 2048;
            const source = audioContext.createMediaStreamSource(stream);
            source.connect(analyser);

            analyserRef.current = analyser;
            sourceRef.current = source;

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const updateVisualizer = () => {
                if (!analyserRef.current) return;
                analyserRef.current.getByteTimeDomainData(dataArray);
                setAudioData(new Uint8Array(dataArray));
                requestRef.current = requestAnimationFrame(updateVisualizer);
            };
            updateVisualizer();

            // Setup Recorder
            const options = selectedMimeType ? { mimeType: selectedMimeType } : undefined;
            const mediaRecorder = new MediaRecorder(stream, options);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.start(200);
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
                const mimeType = mimeTypeRef.current || 'audio/webm';
                const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
                console.log("Recording stopped. Blob size:", audioBlob.size, "Type:", audioBlob.type);

                // Cleanup
                if (timerRef.current) clearInterval(timerRef.current);
                if (requestRef.current) cancelAnimationFrame(requestRef.current);

                // Stop tracks
                mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());

                // Disconnect audio nodes
                sourceRef.current?.disconnect();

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
        duration,
        devices
    };
};
