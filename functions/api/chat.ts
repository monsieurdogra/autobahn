import { askModel, type ChatMsg } from "../../lib/assistant";

/**
 * Cloudflare Pages Function for the live site: POST /api/chat.
 * Set CHAT_API_KEY (and optionally CHAT_API_BASE, CHAT_MODEL) in the Pages project's settings.
 */
type Env = { CHAT_API_KEY?: string; CHAT_API_BASE?: string; CHAT_MODEL?: string };

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const { messages } = (await request.json().catch(() => ({}))) as { messages?: ChatMsg[] };
  if (!Array.isArray(messages) || !messages.length) return Response.json({ error: "no messages" }, { status: 400 });
  const a = await askModel(messages, { key: env.CHAT_API_KEY, base: env.CHAT_API_BASE, model: env.CHAT_MODEL }).catch(() => null);
  return a ? Response.json(a) : Response.json({ error: "unavailable" }, { status: 503 });
};
