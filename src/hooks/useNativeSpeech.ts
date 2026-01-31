import { useState, useEffect } from 'react';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { Capacitor } from '@capacitor/core';
import { useAudioRecorder } from './useAudioRecorder'; // Fallback for web

interface UseNativeSpeechResult {
    isRecording: boolean;
    startRecording: () => Promise<void>;
    stopRecording: () => Promise<string | Blob | null>;
    text: string;
    isNative: boolean;
    hasPermission: boolean;
}

export const useNativeSpeech = (language: string = 'en-US'): UseNativeSpeechResult => {
    const [isRecording, setIsRecording] = useState(false);
    const [text, setText] = useState('');
    const [hasPermission, setHasPermission] = useState(false);

    // Fallback for Web
    const webRecorder = useAudioRecorder();
    const isNative = Capacitor.isNativePlatform();

    useEffect(() => {
        if (isNative) {
            SpeechRecognition.checkPermissions().then(result => {
                setHasPermission(result.speechRecognition === 'granted');
            });
        }
    }, [isNative]);

    const startRecording = async () => {
        setText('');
        if (isNative) {
            try {
                // Check/Request Permissions
                if (!hasPermission) {
                    const status = await SpeechRecognition.requestPermissions();
                    if (status.speechRecognition !== 'granted') return;
                    setHasPermission(true);
                }

                setIsRecording(true);

                await SpeechRecognition.start({
                    language: language,
                    maxResults: 1,
                    prompt: "Speak now...",
                    partialResults: true,
                    popup: false,
                });

                // Listeners
                SpeechRecognition.addListener('partialResults', (data: any) => {
                    if (data.matches && data.matches.length > 0) {
                        setText(data.matches[0]);
                    }
                });

            } catch (e) {
                console.error("Native Speech Error:", e);
                setIsRecording(false);
            }
        } else {
            // Web Fallback
            await webRecorder.startRecording();
            setIsRecording(true);
        }
    };

    const stopRecording = async (): Promise<string | Blob | null> => {
        setIsRecording(false);
        if (isNative) {
            try {
                await SpeechRecognition.stop();
                await SpeechRecognition.removeAllListeners();
                return text; // Return text directly for native
            } catch (e) {
                console.error("Stop Native Speech Error:", e);
                return null;
            }
        } else {
            // Web Fallback
            const blob = await webRecorder.stopRecording();
            return blob; // Return blob for web (requires Whisper)
        }
    };

    return {
        isRecording: isNative ? isRecording : webRecorder.isRecording,
        startRecording,
        stopRecording,
        text,
        isNative,
        hasPermission
    };
};
