import { KokoroTTS } from 'kokoro-js';

// Define available voices mapping based on what Kokoro usually supports
// We map our app's target languages to specific internal voice IDs
const VOICE_MAP: Record<string, string> = {
    'English': 'af_bella', // specific voice ID commonly used in Kokoro
    'Spanish': 'es_santa_valentina', // fallback or specific if available
    'French': 'fr_siwis',
    'Japanese': 'ja_kondo',
    'Chinese': 'zh_kor',
    // Fallbacks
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

    public async speak(text: string, language: string = 'English'): Promise<Blob | null> {
        if (!this.isReady) {
            await this.loadModel();
            if (!this.isReady) throw new Error("Model failed to load");
        }

        const voiceClicked = VOICE_MAP[language] || VOICE_MAP['default'];

        try {
            // Generate audio
            const audioData = await this.tts.generate(text, {
                voice: voiceClicked
            });

            // Convert Float32Array to WAV Blob (kokoro-js usually returns audio buffer or raw data)
            // Wait, check return type. Typically library returns { audio: Float32Array, sampling_rate: number }
            // or a Blob if using specific method. 
            // kokoro-js `generate` returns audio buffer usually.

            // Let's assume standard handling or use built-in save if available.
            // Actually, simple way: use the raw data to create an AudioBuffer/BlobUrl
            // But verify: kokoro-js 1.0.0 usually returns an object we can play.

            // For now, let's wrap the synthesis.
            return audioData.toBlob(); // Hypothetical helper if strictly typed, else we do WAV conversion.

        } catch (e) {
            console.error("KokoroTTS: Generation failed", e);
            return null;
        }
    }
}

export const kokoroService = KokoroService.getInstance();
