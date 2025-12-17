import { KokoroTTS } from 'kokoro-js';

// Define available voices mapping based on what Kokoro usually supports
// We map our app's target languages to specific internal voice IDs
// Current ONNX model 'onnx-community/Kokoro-82M-v1.0-ONNX' seems to strictly support English (American/British)
// Available: af_heart, af_bella, af_sky, am_michael, am_adam, bf_emma, bm_lewis, etc.
const VOICE_MAP: Record<string, string> = {
    'English': 'af_bella',
    // Other languages are not supported by the current 82M v1.0 ONNX model distribution
    // They will fallback gracefully to browser TTS via the check in useTTS
    'default': 'af_bella'
};

class KokoroService {
    private static instance: KokoroService;
    private tts: any = null;
    private isLoading = false;
    private isReady = false;
    private loadError: string | null = null;

    private constructor() { }

    public static getInstance(): KokoroService {
        if (!KokoroService.instance) {
            KokoroService.instance = new KokoroService();
        }
        return KokoroService.instance;
    }

    public async loadModel(): Promise<void> {
        if (this.isReady || this.isLoading) return;

        this.isLoading = true;
        this.loadError = null;

        try {
            console.log("KokoroTTS: Loading model...");
            // Load the model (quantized q8 by default for browser speed/size balance)
            this.tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
                dtype: "q8",
                device: "wasm" // Explicitly use WASM for broader compatibility
            });

            this.isReady = true;
            console.log("KokoroTTS: Model loaded successfully.");
        } catch (error: any) {
            console.error("KokoroTTS: Failed to load model", error);
            this.loadError = error.message || "Failed to load Kokoro model";
            this.isReady = false;
        } finally {
            this.isLoading = false;
        }
    }

    public getStatus() {
        return {
            isReady: this.isReady,
            isLoading: this.isLoading,
            error: this.loadError
        };
    }

    public async speak(text: string, language: string = 'English', variant: 'male' | 'female' | 'neutral' = 'neutral'): Promise<Blob | null> {
        if (!this.isReady) {
            await this.loadModel();
            if (!this.isReady) throw new Error("Model failed to load");
        }

        // Determine voice based on language and variant
        // Current ONNX model 'onnx-community/Kokoro-82M-v1.0-ONNX' usually supports:
        // af_bella, af_sarah, am_adam, am_michael, etc.
        let voiceClicked = 'af_bella'; // Default (English Female)

        if (language === 'English') {
            if (variant === 'male') {
                voiceClicked = 'am_michael';
            } else {
                voiceClicked = 'af_bella';
            }
        } else {
            // Future support for other languages if model updates
            voiceClicked = VOICE_MAP[language] || 'af_bella';
        }

        try {
            // Generate audio
            const result = await this.tts.generate(text, {
                voice: voiceClicked
            });

            // result is { audio: Float32Array, sampling_rate: number }
            if (result && result.audio) {
                return this.encodeWAV(result.audio, result.sampling_rate);
            }
            return null;
        } catch (e) {
            console.error("KokoroTTS: Generation failed", e);
            return null;
        }
    }

    private encodeWAV(samples: Float32Array, sampleRate: number): Blob {
        const buffer = new ArrayBuffer(44 + samples.length * 2);
        const view = new DataView(buffer);

        // RIFF chunk descriptor
        this.writeString(view, 0, 'RIFF');
        view.setUint32(4, 36 + samples.length * 2, true);
        this.writeString(view, 8, 'WAVE');

        // fmt sub-chunk
        this.writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true); // PCM
        view.setUint16(22, 1, true); // Mono
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true); // Block align
        view.setUint16(34, 16, true); // Bits per sample

        // data sub-chunk
        this.writeString(view, 36, 'data');
        view.setUint32(40, samples.length * 2, true);

        // Write samples
        this.floatTo16BitPCM(view, 44, samples);

        return new Blob([view], { type: 'audio/wav' });
    }

    private writeString(view: DataView, offset: number, string: string) {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    }

    private floatTo16BitPCM(output: DataView, offset: number, input: Float32Array) {
        for (let i = 0; i < input.length; i++, offset += 2) {
            const s = Math.max(-1, Math.min(1, input[i]));
            output.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        }
    }
}

export const kokoroService = KokoroService.getInstance();
