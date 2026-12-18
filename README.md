# Nexa AI

Telegram-only AI assistant built with Next.js, grammY, an OpenAI-compatible AI provider, and optional Supabase session storage. Designed for a free-first Vercel deployment.

## Current scope

- Telegram bot commands: `/start`, `/help`, `/id`, and `/new`.
- AI replies through a configurable OpenAI-compatible Chat Completions API.
- Default provider endpoint: `https://bansos.gratis/v1`.
- Default model ID: `gpt-6.2-astra` (change it to an exact model ID enabled for your provider account).
- Professional assistant personality.
- Session memory only: up to 12 recent messages, with a 24-hour retention window when Supabase is configured.
- Optional Telegram user-ID allowlist.
- Webhook secret validation.

This is a starter foundation, not yet a fully autonomous agent. Web research, image/file understanding, tool execution, and long-running agent workflows are not included yet.

## Stack

- Next.js 15 / TypeScript
- grammY
- OpenAI-compatible Chat Completions API
- Supabase (optional, recommended for reliable memory on serverless hosting)
- Vercel

## Run locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Install dependencies and start the development server:

```bash
npm install
npm run dev
```

The webhook endpoint is `/api/telegram`.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `TELEGRAM_BOT_TOKEN` | Yes | Token from BotFather. Keep private. |
| `TELEGRAM_WEBHOOK_SECRET` | Yes | Random secret used to validate Telegram webhook requests. |
| `AI_API_KEY` | Yes | API key from the selected OpenAI-compatible provider. Keep private. |
| `AI_BASE_URL` | No | API root; defaults to `https://bansos.gratis/v1`. Do not append `/chat/completions`. |
| `AI_MODEL` | No | Exact model ID enabled by the provider; defaults to `gpt-6.2-astra`. |
| `SUPABASE_URL` | No | Supabase project URL. |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Server-only Supabase service-role key. Never expose it in client code. |
| `ALLOWED_TELEGRAM_USER_IDS` | No | Comma-separated numeric Telegram user IDs. Empty means no allowlist restriction. |

The AI integration sends requests to `POST {AI_BASE_URL}/chat/completions` with a Bearer API key and an OpenAI-compatible Chat Completions request body.

## Supabase session memory

Create a Supabase project, open its SQL Editor, and run [supabase/schema.sql](supabase/schema.sql). Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the Vercel project environment variables.

Without Supabase, the bot still answers but does not retain conversation history. Do not rely on in-memory state for session continuity on Vercel serverless functions.

## Deploy to Vercel

1. Import this GitHub repository into Vercel.
2. Add the environment variables above in Project Settings → Environment Variables.
3. Deploy the project.
4. Set the Telegram webhook to:

```text
https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook?url=https://<YOUR_VERCEL_DOMAIN>/api/telegram&secret_token=<YOUR_WEBHOOK_SECRET>
```

Replace the placeholders locally. Do not paste a real bot token or secret into public chats, source files, screenshots, or Git commits. Telegram's `secret_token` must match `TELEGRAM_WEBHOOK_SECRET`.

You can check the endpoint by opening `https://<YOUR_VERCEL_DOMAIN>/api/telegram`; it should return a small readiness response.

## Security notes

- Never commit `.env.local`, API keys, bot tokens, or Supabase service-role keys.
- Treat third-party API gateways as intermediaries: prompts and conversation content are sent to that provider and may be routed to upstream model providers. Do not send passwords, private keys, or sensitive personal information.
- Set `ALLOWED_TELEGRAM_USER_IDS` to your own Telegram numeric ID for private access.
- Keep Supabase service-role credentials only in server-side Vercel environment variables.
- Rotate any secret immediately if it is accidentally exposed.

## Roadmap

1. Verify webhook and deployment.
2. Add safe web search and source citations.
3. Add document and image understanding.
4. Add permissioned tools and confirmation before external actions.
5. Add usage limits and basic observability.

## License

No license has been selected yet. Add a license before allowing reuse or redistribution.
