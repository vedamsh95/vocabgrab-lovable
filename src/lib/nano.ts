import { EventEmitter } from 'eventemitter3';

// Augment window interface for experimental AI API
declare global {
    interface Window {
        ai?: {
            languageModel: {
                capabilities(): Promise<{ available: 'readily' | 'after-download' | 'no' }>;
                create(options?: {
                    systemPrompt?: string;
                    temperature?: number;
                    topK?: number;
                }): Promise<AILanguageModelSession>;
            };
        };
    }
}

interface AILanguageModelSession {
    prompt(input: string): Promise<string>;
    promptStreaming(input: string): ReadableStream;
    destroy(): void;
}

type NanoStatus = 'ready' | 'downloading' | 'unavailable' | 'checking';

class NanoClient extends EventEmitter {
    private static instance: NanoClient;
    private session: AILanguageModelSession | null = null;
    public status: NanoStatus = 'checking';

    private constructor() {
        super();
        this.checkAvailability();
    }

    public static getInstance(): NanoClient {
        if (!NanoClient.instance) {
            NanoClient.instance = new NanoClient();
        }
        return NanoClient.instance;
    }

    public async checkAvailability(): Promise<NanoStatus> {
        this.status = 'checking';
        this.emit('status', this.status);

        if (!window.ai || !window.ai.languageModel) {
            this.status = 'unavailable';
            this.emit('status', this.status);
            return 'unavailable';
        }

        try {
            const capabilities = await window.ai.languageModel.capabilities();
            if (capabilities.available === 'no') {
                this.status = 'unavailable';
            } else if (capabilities.available === 'after-download') {
                this.status = 'downloading'; // In reality, we might need to trigger create() to start download
            } else {
                this.status = 'ready';
            }
        } catch (err) {
            console.error('Nano check failed:', err);
            this.status = 'unavailable';
        }

        this.emit('status', this.status);
        return this.status;
    }

    public async createSession(systemPrompt?: string): Promise<boolean> {
        if (this.status === 'unavailable') return false;

        try {
            if (this.session) {
                this.session.destroy();
            }

            // @ts-ignore - experimental API
            this.session = await window.ai.languageModel.create({
                systemPrompt,
            });
            return true;
        } catch (err) {
            console.error('Failed to create Nano session:', err);
            return false;
        }
    }

    public async generate(prompt: string): Promise<string> {
        if (!this.session) {
            // Try to create a default session if none exists
            const success = await this.createSession();
            if (!success) throw new Error('Nano session not available');
        }

        try {
            return await this.session!.prompt(prompt);
        } catch (err) {
            console.error('Nano generation failed:', err);
            throw err;
        }
    }

    // Specialized Method: Grammar Check
    public async checkGrammar(text: string): Promise<string> {
        const systemPrompt = "You are a helpful grammar assistant. You simply correct the grammar of the user's text. Do not explain. If the text is correct, return it as is.";

        // Create a specialized session if needed, or use prompt engineering with existing
        // For speed, let's try prompt engineering on the current session first to avoid recreation overhead
        // But for best results, systemPrompt in create() is better.

        // Let's destroy and recreate for specific task to be safe (Nano sessions are cheap-ish)
        await this.createSession(systemPrompt);
        return this.generate(`Correct this text: "${text}"`);
    }

    // Specialized Method: Smart Replies
    public async generateReplies(context: string): Promise<string[]> {
        const systemPrompt = "You are a helpful conversation assistant. Generate 3 short, natural, and distinct replies to the given message. Output them as a comma-separated list. logic: 'Yes', 'No', 'Maybe'.";
        await this.createSession(systemPrompt);

        const result = await this.generate(`Message: "${context}"`);
        return result.split(',').map(s => s.trim());
    }
}

export const nano = NanoClient.getInstance();
