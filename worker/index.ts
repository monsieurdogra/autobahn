import * as guard from "./api/admin/guard";
import * as password from "./api/admin/password";
import * as photo from "./api/admin/photo";
import * as publish from "./api/admin/publish";
import * as records from "./api/admin/records";
import * as settings from "./api/admin/settings";
import * as staff from "./api/admin/staff";
import * as state from "./api/admin/state";
import * as upload from "./api/admin/upload";
import * as chat from "./api/chat";
import * as content from "./api/content";
import * as leadPhoto from "./api/lead-photo";
import * as leads from "./api/leads";
import * as login from "./api/login";
import * as logout from "./api/logout";
import * as media from "./media";
import { type Ctx, type Env, json } from "./_lib/env";

/*
 * The Worker. The site itself is the static export in out/ (the ASSETS binding, see wrangler.toml); only /api/* and
 * /media/* reach this code first. Each route's module exports onRequestGet / onRequestPost / … handlers; every
 * /api/admin/* route runs behind the staff check in guard.ts.
 */
type Handler = (ctx: Ctx<string>) => Response | Promise<Response>;
type Module = Partial<Record<"onRequest" | "onRequestGet" | "onRequestPost" | "onRequestPut" | "onRequestPatch" | "onRequestDelete", Handler>>;

const ROUTES: { path: RegExp; mod: Module; params?: string[]; staff?: boolean }[] = [
  { path: /^\/api\/admin\/state\/?$/, mod: state, staff: true },
  { path: /^\/api\/admin\/records\/([^/]+)\/([^/]+)\/?$/, mod: records, params: ["kind", "id"], staff: true },
  { path: /^\/api\/admin\/settings\/([^/]+)\/?$/, mod: settings, params: ["key"], staff: true },
  { path: /^\/api\/admin\/upload\/?$/, mod: upload, staff: true },
  { path: /^\/api\/admin\/photo\/?$/, mod: photo, staff: true },
  { path: /^\/api\/admin\/publish\/?$/, mod: publish, staff: true },
  { path: /^\/api\/admin\/staff\/?$/, mod: staff, staff: true },
  { path: /^\/api\/admin\/password\/?$/, mod: password, staff: true },
  { path: /^\/api\/login\/?$/, mod: login },
  { path: /^\/api\/logout\/?$/, mod: logout },
  { path: /^\/api\/leads\/?$/, mod: leads },
  { path: /^\/api\/leads\/photo\/?$/, mod: leadPhoto },
  { path: /^\/api\/content\/?$/, mod: content },
  { path: /^\/api\/chat\/?$/, mod: chat as Module },
  { path: /^\/media\/(.+)$/, mod: media, params: ["path"] },
];

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    for (const r of ROUTES) {
      const m = pathname.match(r.path);
      if (!m) continue;
      const verb = request.method.charAt(0) + request.method.slice(1).toLowerCase();
      const handler = r.mod[`onRequest${verb}` as keyof Module] ?? r.mod.onRequest;
      if (!handler) return json({ error: "Method not allowed" }, 405);
      const params: Record<string, string | string[]> = {};
      (r.params ?? []).forEach((name, i) => {
        const v = decodeURIComponent(m[i + 1]);
        params[name] = name === "path" ? v.split("/") : v;
      });
      const ctx: Ctx<string> = { request, env, params, data: {}, next: async () => handler(ctx) };
      return r.staff ? guard.onRequest(ctx) : handler(ctx);
    }
    if (pathname.startsWith("/api/")) return json({ error: "Not found" }, 404);
    return env.ASSETS.fetch(request);
  },
};

export default worker;
