import "dotenv/config";
import { Bot } from "grammy";
import { askAI } from "./lib/ai";
import { clearHistory, getHistory, saveTurn } from "./lib/store";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) throw new Error("TELEGRAM_BOT_TOKEN belum diatur.");

const allowedIds = (process.env.ALLOWED_TELEGRAM_USER_IDS || "")
  .split(",").map((value) => value.trim()).filter(Boolean);

const bot = new Bot(token);

bot.command("start", async (ctx) => {
  await ctx.reply("Halo! Saya Nexa AI. Kirim pesan untuk mulai ngobrol.\n\n/new — reset memori sesi\n/help — bantuan\n/id — lihat Telegram ID kamu");
});

bot.command("help", async (ctx) => {
  await ctx.reply("Nexa AI berjalan melalui VPS dengan koneksi polling. Kirim pesan teks untuk mulai.");
});

bot.command("id", async (ctx) => {
  await ctx.reply(`Telegram ID kamu: ${ctx.from?.id ?? "tidak tersedia"}`);
});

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
    await ctx.reply("Maaf, ada kendala saat memproses pesan. Coba lagi sebentar.");
  }
});

bot.catch((error) => console.error("Telegram polling error:", error));

async function main() {
  await bot.api.deleteWebhook({ drop_pending_updates: false });
  console.log("Nexa AI polling aktif.");
  await bot.start({
    onStart: (info) => console.log(`Bot @${info.username} aktif.`),
  });
}

main().catch((error) => {
  console.error("Gagal menjalankan Nexa AI:", error);
  process.exit(1);
});
