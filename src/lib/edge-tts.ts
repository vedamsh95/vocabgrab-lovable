import { v4 as uuidv4 } from 'uuid';

// Voice Mapping for Edge-TTS
// These are standard neural voices available via the Edge API
const EDGE_VOICE_MAP: Record<string, string> = {
    'English': 'en-US-AriaNeural', // Fallback if Kokoro fails
    'Spanish': 'es-ES-AlvaroNeural',
    'French': 'fr-FR-DeniseNeural',
    'German': 'de-DE-KatjaNeural',
    'Japanese': 'ja-JP-NanamiNeural',
    'Chinese': 'zh-CN-XiaoxiaoNeural',
    'Italian': 'it-IT-ElsaNeural',
    'Portuguese': 'pt-BR-FranciscaNeural',
    'Russian': 'ru-RU-SvetlanaNeural',
    'Korean': 'ko-KR-SunHiNeural',
    // Fallback
    'default': 'en-US-AriaNeural'
};

class EdgeTTSService {
    private static instance: EdgeTTSService;
    private readonly TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4"; // Standard static token for Edge TTS
    private readonly URL = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${this.TRUSTED_CLIENT_TOKEN}`;

    private constructor() { }

    public static getInstance(): EdgeTTSService {
        if (!EdgeTTSService.instance) {
            EdgeTTSService.instance = new EdgeTTSService();
        }
        return EdgeTTSService.instance;
    }

    /**
     * Connects to the WebSocket if not already connected.
     * Implementing a discrete connection per request is safer for stability, 
     * but keeping it open is faster. We'll try a per-request approach first for robustness 
     * or handle reconnection.
     * 
     * Actually, for a clean implementation allow one-off connection per speak logic 
     * or reuse if valid.
     */
    private connect(): Promise<WebSocket> {
        return new Promise((resolve, reject) => {
            const ws = new WebSocket(this.URL);
            ws.onopen = () => {
                // Send Speech Config
                const configMsg = this.buildMessage("speech.config", JSON.stringify({
                    context: {
                        synthesis: {
                            audio: {
                                metadataoptions: { sentenceBoundaryEnabled: "false", wordBoundaryEnabled: "false" },
                                outputFormat: "audio-24khz-48kbitrate-mono-mp3" // Standard high quality
                            }
                        }
                    }
                }), "application/json; charset=utf-8");
                ws.send(configMsg);
                resolve(ws);
            };
            ws.onerror = (e) => reject(e);
        });
    }

    public async speak(text: string, language: string): Promise<Blob | null> {
        const voice = EDGE_VOICE_MAP[language] || EDGE_VOICE_MAP['default'];
        const requestId = uuidv4().replace(/-/g, '');

        try {
            const ws = await this.connect();
            const audioChunks: Blob[] = [];

            return new Promise((resolve, reject) => {
                ws.onmessage = async (event) => {
                    if (event.data instanceof Blob) {
                        // Binary message handling
                        // Format: 2 bytes (header len) + headers + data
                        const arrayBuffer = await event.data.arrayBuffer();
                        const view = new DataView(arrayBuffer);
                        const headerLength = view.getUint16(0, false); // Big Endian

                        // Check if we have audio data after headers
                        if (arrayBuffer.byteLength > headerLength + 2) {
                            const audioData = arrayBuffer.slice(2 + headerLength);
                            audioChunks.push(new Blob([audioData]));
                        }
                    } else if (typeof event.data === 'string') {
                        // Text metadata
                        if (event.data.includes("Path:turn.end")) {
                            // Turn ended, assemble blob
                            const finalBlob = new Blob(audioChunks, { type: 'audio/mp3' });
                            ws.close();
                            resolve(finalBlob);
                        }
                    }
                };

                ws.onerror = (e) => {
                    console.error("EdgeTTS WebSocket Error", e);
                    ws.close();
                    reject(e);
                };

                ws.onclose = () => {
                    if (audioChunks.length > 0) {
                        resolve(new Blob(audioChunks, { type: 'audio/mp3' }));
                    } else {
                        resolve(null);
                    }
                };

                // Send SSML
                const ssml = `
                    <speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>
                        <voice name='${voice}'>
                            <prosody rate='0%' pitch='0%'>
                                ${text}
                            </prosody>
                        </voice>
                    </speak>
                `.trim();

                const ssmlMsg = this.buildMessage("ssml", ssml, "application/ssml+xml", requestId);
                ws.send(ssmlMsg);
            });

        } catch (e) {
            console.error("EdgeTTS: Speak failed", e);
            return null;
        }
    }

    private buildMessage(path: string, content: string, contentType: string, requestId?: string): string {
        const timestamp = new Date().toString();
        const reqId = requestId || uuidv4().replace(/-/g, '');
        return `X-Timestamp:${timestamp}\r\nContent-Type:${contentType}\r\nPath:${path}\r\nX-RequestId:${reqId}\r\n\r\n${content}`;
    }
}

export const edgeService = EdgeTTSService.getInstance();
