import { createClient } from "@supabase/supabase-js";

export type ChatMessage = { role: "user" | "assistant"; content: string };
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
const TTL_MS = 24 * 60 * 60 * 1000;

export async function getHistory(chatId: number): Promise<ChatMessage[]> {
  if (!supabase) return [];
  const cutoff = new Date(Date.now() - TTL_MS).toISOString();
  const { data, error } = await supabase.from("session_messages")
    .select("role,content").eq("chat_id", chatId).gte("created_at", cutoff)
    .order("created_at", { ascending: false }).limit(12);
  if (error) throw error;
  return (data ?? []).reverse().map((row) => ({ role: row.role as ChatMessage["role"], content: row.content }));
}

export async function saveTurn(chatId: number, user: string, assistant: string) {
  if (!supabase) return;
  const { error } = await supabase.from("session_messages").insert([
    { chat_id: chatId, role: "user", content: user },
    { chat_id: chatId, role: "assistant", content: assistant },
  ]);
  if (error) throw error;
  const cutoff = new Date(Date.now() - TTL_MS).toISOString();
  await supabase.from("session_messages").delete().eq("chat_id", chatId).lt("created_at", cutoff);
}
export async function clearHistory(chatId: number) {
  if (!supabase) return;
  const { error } = await supabase.from("session_messages").delete().eq("chat_id", chatId);
  if (error) throw error;
}
