// Provider interface — shared contract for all LLM backends
export interface LLMProvider {
  /**
   * Generate a JSON response from the LLM.
   * @param systemPrompt - The system instruction
   * @param userPrompt - The user's prompt text
   * @param options - Optional: conversation history, inline content parts (images/audio)
   * @returns Raw response text (should be JSON)
   */
  generate(
    systemPrompt: string,
    userPrompt: string,
    options?: GenerateOptions
  ): Promise<string>;
}

export interface GenerateOptions {
  /** Conversation history for multi-turn (roleplay_chat) */
  history?: Array<{ role: string; parts: any[] }>;
  /** Inline content parts (images, audio) for multimodal */
  contentParts?: any[];
}

/** Provider configuration from app_config */
export interface ProviderConfig {
  active_provider: string;
  scope: 'global' | 'admin_only';
  providers: Record<string, { model: string }>;
}
