import { Bot } from "grammy";
import { askAI } from "@/lib/ai";
import { clearHistory, getHistory, saveTurn } from "@/lib/store";

export const runtime = "nodejs";
export const maxDuration = 60;

const allowedIds = (process.env.ALLOWED_TELEGRAM_USER_IDS || "").split(",").map((x) => x.trim()).filter(Boolean);
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const token = process.env.TELEGRAM_BOT_TOKEN;

export async function POST(request: Request) {
  if (!token || !secret) return Response.json({ error: "Bot belum dikonfigurasi." }, { status: 500 });
  if (request.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const update = await request.json();
  const bot = new Bot(token);
  bot.command("start", async (ctx) => ctx.reply("Halo! Saya Nexa AI. Kirim pesan untuk mulai ngobrol.\n\n/new — hapus memori sesi\n/help — bantuan\n/id — lihat Telegram ID kamu"));
  bot.command("help", async (ctx) => ctx.reply("Nexa AI adalah asisten AI pribadi melalui Telegram. Kirim pertanyaan atau instruksi dalam chat ini. Memori sesi tersimpan maksimal 24 jam jika Supabase sudah dihubungkan."));
  bot.command("id", async (ctx) => ctx.reply(`Telegram ID kamu: ${ctx.from?.id ?? "tidak tersedia"}`));
  bot.command("new", async (ctx) => {
    const senderId = String(ctx.from?.id ?? "");
    if (allowedIds.length && !allowedIds.includes(senderId)) {
      await ctx.reply("Bot ini dibatasi untuk pengguna yang diizinkan.");
      return;
    }
    await clearHistory(ctx.chat.id);
    await ctx.reply("Memori sesi berhasil direset.");
  });
  bot.on("message:text", async (ctx) => {
    const senderId = String(ctx.from.id);
    if (allowedIds.length && !allowedIds.includes(senderId)) return;
    const prompt = ctx.message.text.trim();
    if (!prompt || prompt.startsWith("/")) return;
    await ctx.replyWithChatAction("typing");
    try {
      const history = await getHistory(ctx.chat.id);
      const answer = await askAI(history, prompt);
      await saveTurn(ctx.chat.id, prompt, answer);
      await ctx.reply(answer.slice(0, 4000));
    } catch (error) {
      console.error("Nexa AI error:", error);
      await ctx.reply("Maaf, sedang ada kendala saat memproses pesan. Coba lagi sebentar.");
    }
  });
  await bot.handleUpdate(update);
  return Response.json({ ok: true });
}

export async function GET() {
  return Response.json({ service: "Nexa AI Telegram webhook", status: "ready" });
}
