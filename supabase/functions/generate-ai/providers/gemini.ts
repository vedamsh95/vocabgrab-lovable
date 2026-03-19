// @ts-nocheck
/// <reference lib="deno.ns" />
// Gemini provider — wraps Google's GenerativeAI SDK
import { GoogleGenerativeAI } from "npm:@google/generative-ai";
import type { LLMProvider, GenerateOptions } from "./types.ts";

export class GeminiProvider implements LLMProvider {
  private model: any;

  constructor(modelName: string) {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY");

    const genAI = new GoogleGenerativeAI(apiKey);
    this.model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: { responseMimeType: "application/json" },
    });
  }

  async generate(
    systemPrompt: string,
    userPrompt: string,
    options?: GenerateOptions
  ): Promise<string> {
    // Build content parts
    const contentParts: any[] = [];

    // Add multimodal parts first (images, audio)
    if (options?.contentParts) {
      contentParts.push(...options.contentParts);
    }

    // Add text prompt
    contentParts.push({ text: userPrompt });

    // Build contents array
    let contents: any[] = [{ role: "user", parts: contentParts }];

    // Prepend conversation history if provided
    if (options?.history && options.history.length > 0) {
      const validHistory = options.history.filter((h: any) => h.role && h.parts);
      contents = [...validHistory, ...contents];
    }

    const result = await this.model.generateContent({
      contents,
      systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
    });

    return result.response.text();
  }
}
