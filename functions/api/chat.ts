import { askModel, type ChatMsg } from "../../lib/assistant";
import { getSetting } from "../_lib/db";
import type { Env } from "../_lib/env";

/**
 * Cloudflare Pages Function for the live site: POST /api/chat.
 * Set CHAT_API_KEY (and optionally CHAT_API_BASE, CHAT_MODEL) in the Pages project's settings.
 * Turning the assistant off in the dashboard (AI assistant) leaves only the built-in replies and the WhatsApp hand-over.
 */
export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const { messages } = (await request.json().catch(() => ({}))) as { messages?: ChatMsg[] };
  if (!Array.isArray(messages) || !messages.length) return Response.json({ error: "no messages" }, { status: 400 });
  const settings = env.DB ? await getSetting<{ enabled?: boolean }>(env.DB, "assistant").catch(() => null) : null;
  if (settings?.enabled === false) return Response.json({ error: "off" }, { status: 503 });
  const a = await askModel(messages, { key: env.CHAT_API_KEY, base: env.CHAT_API_BASE, model: env.CHAT_MODEL }).catch(() => null);
  return a ? Response.json(a) : Response.json({ error: "unavailable" }, { status: 503 });
};
