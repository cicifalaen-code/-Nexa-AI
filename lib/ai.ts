import type { ChatMessage } from "./store";

export async function askAI(history: ChatMessage[], prompt: string): Promise<string> {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) throw new Error("AI_API_KEY belum diatur di Vercel.");

  const baseUrl = (process.env.AI_BASE_URL || "https://bansos.gratis/v1").replace(/\/+$/, "");
  const model = process.env.AI_MODEL || "gpt-6.2-astra";

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "X-Title": "Nexa AI",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "You are Nexa AI, a helpful, professional, concise assistant. Reply in the user's language.",
          },
          ...history,
          { role: "user", content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(45000),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown network error";
    throw new Error(`Tidak dapat menghubungi penyedia AI: ${message}`);
  }

  const raw = await response.text();
  let payload: any;
  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    throw new Error(`Penyedia AI mengirim respons yang tidak valid (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const detail =
      payload?.error?.message ||
      payload?.message ||
      `HTTP ${response.status}`;
    throw new Error(`Penyedia AI: ${detail}`);
  }

  const answer = payload?.choices?.[0]?.message?.content;
  if (typeof answer === "string" && answer.trim()) return answer.trim();

  throw new Error("Penyedia AI tidak mengembalikan jawaban teks.");
}
