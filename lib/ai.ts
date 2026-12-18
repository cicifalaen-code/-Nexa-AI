import type { ChatMessage } from "./store";

export async function askAI(history: ChatMessage[], prompt: string): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY belum diatur.");
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.APP_URL ?? "https://vercel.com",
      "X-Title": "Nexa AI",
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL || "openrouter/free",
      messages: [
        { role: "system", content: "You are Nexa AI, a helpful, professional, concise assistant. Reply in the user's language." },
        ...history,
        { role: "user", content: prompt },
      ],
    }),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload?.error?.message || `OpenRouter error: ${response.status}`);
  return payload?.choices?.[0]?.message?.content?.trim() || "Maaf, belum ada jawaban yang bisa diberikan.";
}
