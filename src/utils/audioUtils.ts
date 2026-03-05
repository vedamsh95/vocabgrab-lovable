export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        // Remove the Data-URL declaration (e.g., "data:audio/webm;base64,")
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('Failed to convert blob to base64'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const decodeAudioData = async (
  base64Data: string,
  audioContext: AudioContext,
  sampleRate: number = 24000,
): Promise<AudioBuffer> => {
  // Decode Base64
  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // Gemini returns Raw PCM (16-bit signed integer)
  // We cannot use audioContext.decodeAudioData because that expects a container format (WAV/MP3).
  // We must manually convert the Int16 raw data to Float32 AudioBuffer.

  // Ensure we have an even number of bytes for Int16Array
  if (bytes.byteLength % 2 !== 0) {
    throw new Error('Received odd number of bytes for 16-bit PCM audio');
  }

  const dataInt16 = new Int16Array(bytes.buffer);
  const numChannels = 1; // Mono
  const frameCount = dataInt16.length;

  const buffer = audioContext.createBuffer(numChannels, frameCount, sampleRate);
  const channelData = buffer.getChannelData(0);

  for (let i = 0; i < frameCount; i++) {
    // Normalize 16-bit integer (-32768 to 32767) to Float32 (-1.0 to 1.0)
    channelData[i] = dataInt16[i] / 32768.0;
  }

  return buffer;
};

export const decodeAudioDataWithFallback = async (
  base64Data: string,
  audioContext: AudioContext,
  sampleRate: number = 24000,
): Promise<AudioBuffer> => {
  try {
    return await decodeAudioData(base64Data, audioContext, sampleRate);
  } catch {
    const binaryString = atob(base64Data);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const copied = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    return await audioContext.decodeAudioData(copied);
  }
};

// New Helper: Convert recorded Blob to AudioBuffer for visualization
export const blobToAudioBuffer = async (
  blob: Blob,
  audioContext: AudioContext,
): Promise<AudioBuffer> => {
  const arrayBuffer = await blob.arrayBuffer();
  return await audioContext.decodeAudioData(arrayBuffer);
};
