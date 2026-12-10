import { clearCookie } from "../_lib/auth";

/** POST /api/logout: signs this browser out. */
export const onRequestPost = async () =>
  new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "cache-control": "no-store", "set-cookie": clearCookie } });
