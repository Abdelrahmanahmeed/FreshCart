import type { AssistantResponse } from "./types";

const POLISH_TIMEOUT_MS = 2500;

/**
 * Optionally polish the assistant reply with OpenAI when OPENAI_API_KEY is set.
 * Product cards and suggestions from the local brain are always preserved.
 * Fails open quickly so chat never waits on OpenAI.
 */
export async function maybePolishReply(
  base: AssistantResponse,
  userMessage: string
): Promise<AssistantResponse> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return base;

  // Disable polish unless explicitly enabled (keeps chat snappy by default)
  if (process.env.ASSISTANT_OPENAI_POLISH !== "1") return base;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.4,
        max_tokens: 220,
        messages: [
          {
            role: "system",
            content:
              "You are FreshCart's shopping assistant. Rewrite the draft reply to be warm, concise, and helpful. Keep any factual prices, ratings, and product names. Do not invent products. Plain text only.",
          },
          {
            role: "user",
            content: `Customer said: ${userMessage}\n\nDraft reply:\n${base.reply}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(POLISH_TIMEOUT_MS),
    });

    if (!response.ok) return base;

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const polished = data.choices?.[0]?.message?.content?.trim();
    if (!polished) return base;

    return {
      ...base,
      reply: polished,
    };
  } catch {
    return base;
  }
}
