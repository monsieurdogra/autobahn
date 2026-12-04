import { askModel, type ChatMsg } from "@/lib/assistant";

/** Vercel only: the static export leaves it out (see next.config.ts). Without CHAT_API_KEY it answers 503 and the chat uses its built-in replies. */
export async function POST(req: Request) {
  const { messages } = (await req.json().catch(() => ({}))) as { messages?: ChatMsg[] };
  if (!Array.isArray(messages) || !messages.length) return Response.json({ error: "no messages" }, { status: 400 });
  const a = await askModel(messages, { key: process.env.CHAT_API_KEY, base: process.env.CHAT_API_BASE, model: process.env.CHAT_MODEL }).catch(() => null);
  return a ? Response.json(a) : Response.json({ error: "unavailable" }, { status: 503 });
}
