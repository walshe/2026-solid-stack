// Wraps OpenRouter's chat completions API. OPENROUTER_API_KEY lives only in
// this server process's env — never expose it to apps/web or apps/mobile.
import { Injectable } from "@nestjs/common";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

@Injectable()
export class OpenRouterService {
  private readonly apiKey = process.env.OPENROUTER_API_KEY;

  async complete(messages: ChatMessage[], model = "openai/gpt-4o-mini"): Promise<string> {
    if (!this.apiKey) {
      throw new Error("OPENROUTER_API_KEY is not set (see .env.example)");
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model, messages }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter request failed: ${response.status} ${await response.text()}`);
    }

    const data = (await response.json()) as {
      choices: { message: { content: string } }[];
    };
    return data.choices[0]?.message.content ?? "";
  }
}
