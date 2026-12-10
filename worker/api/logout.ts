import { endSession } from "../_lib/auth";
import type { Ctx } from "../_lib/env";

/** POST /api/logout: ends this browser's session. */
export const onRequestPost = async ({ request, env }: Ctx) =>
  new Response(JSON.stringify({ ok: true }), {
    headers: { "content-type": "application/json", "cache-control": "no-store", "set-cookie": await endSession(request, env.DB) },
  });
