// @ts-nocheck
/// <reference lib="deno.ns" />
// OpenAI provider — uses OpenAI Chat Completions API
import type { LLMProvider, GenerateOptions } from "./types.ts";

const OPENAI_BASE_URL = "https://api.openai.com/v1/chat/completions";

export class OpenAIProvider implements LLMProvider {
  private apiKey: string;
  private modelName: string;

  constructor(modelName: string) {
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) throw new Error("Missing OPENAI_API_KEY. Add it as a Supabase Edge Function secret.");
    this.apiKey = apiKey;
    this.modelName = modelName;
  }

  async generate(
    systemPrompt: string,
    userPrompt: string,
    options?: GenerateOptions
  ): Promise<string> {
    const messages: any[] = [
      { role: "system", content: systemPrompt },
    ];

    // Add conversation history
    if (options?.history && options.history.length > 0) {
      for (const turn of options.history) {
        messages.push({
          role: turn.role === "model" ? "assistant" : turn.role,
          content: turn.parts?.map((p: any) => p.text).join("\n") || "",
        });
      }
    }

    // Build user content array to support multimodal (images)
    let finalContent: any = userPrompt;

    if (options?.contentParts && options.contentParts.length > 0) {
      finalContent = [];
      for (const part of options.contentParts) {
        if (part.inlineData) {
          finalContent.push({
            type: "image_url",
            image_url: { url: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}` }
          });
        }
      }
      finalContent.push({ type: "text", text: userPrompt });
    }

    // Add user message
    messages.push({ role: "user", content: finalContent });

    const response = await fetch(OPENAI_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.modelName,
        messages,
        response_format: { type: "json_object" },
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${err}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "{}";
  }
}
