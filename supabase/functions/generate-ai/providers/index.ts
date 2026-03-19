// Provider factory — creates the right LLM provider based on config
// To add/remove a provider: add/delete its file + one case here.

import type { LLMProvider } from "./types.ts";
import { GeminiProvider } from "./gemini.ts";
import { OpenAIProvider } from "./openai.ts";
import { MiniMaxProvider } from "./minimax.ts";
import { QwenProvider } from "./qwen.ts";

/**
 * Creates an LLM provider instance.
 * @param providerName - "gemini" | "openai" | "minimax" | "qwen"
 * @param modelName - The specific model to use (e.g., "gemini-2.5-flash-lite", "gpt-4o-mini")
 */
export function createProvider(providerName: string, modelName: string): LLMProvider {
  switch (providerName) {
    case "gemini":
      return new GeminiProvider(modelName);
    case "openai":
      return new OpenAIProvider(modelName);
    case "minimax":
      return new MiniMaxProvider(modelName);
    case "qwen":
      return new QwenProvider(modelName);
    default:
      console.warn(`Unknown provider "${providerName}", falling back to Gemini.`);
      return new GeminiProvider(modelName || "gemini-2.5-flash-lite");
  }
}

export type { LLMProvider } from "./types.ts";
export type { ProviderConfig } from "./types.ts";
