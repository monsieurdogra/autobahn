/*
 * The few Cloudflare types the Worker uses, declared here so the project needs no extra type package.
 * Bindings come from wrangler.toml (DB, MEDIA, ASSETS); secrets from the Worker's settings (or .dev.vars locally).
 */
export type D1Result<T> = { results: T[] };
export type D1Stmt = {
  bind: (...v: unknown[]) => D1Stmt;
  all: <T = Record<string, unknown>>() => Promise<D1Result<T>>;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  run: () => Promise<unknown>;
};
export type D1 = { prepare: (sql: string) => D1Stmt; batch: (s: D1Stmt[]) => Promise<unknown> };
export type R2Object = { body: ReadableStream; httpEtag: string; httpMetadata?: { contentType?: string } };
export type R2 = {
  get: (key: string) => Promise<R2Object | null>;
  put: (key: string, body: ArrayBuffer | ReadableStream, opts?: { httpMetadata?: { contentType?: string } }) => Promise<unknown>;
  delete: (key: string) => Promise<unknown>;
};

export type Env = {
  DB: D1;
  MEDIA: R2;
  /** The static site in out/. */
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  /** Cloudflare Access: the team name (<team>.cloudflareaccess.com) and the dashboard application's AUD tag. */
  ACCESS_TEAM?: string;
  ACCESS_AUD?: string;
  /** Workers Builds deploy hook: rebuilds the public site from the dashboard's data. */
  DEPLOY_HOOK_URL?: string;
  /** Local development only (.dev.vars): skips the Access check and signs in as this address. */
  DEV_ADMIN_EMAIL?: string;
  CHAT_API_KEY?: string;
  CHAT_API_BASE?: string;
  CHAT_MODEL?: string;
};

export type Ctx<P extends string = string> = {
  request: Request;
  env: Env;
  params: Record<P, string | string[]>;
  data: { email?: string };
  next: () => Promise<Response>;
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export const now = () => new Date().toISOString();

/** Record kinds the dashboard keeps, and which of them feed the public site (a change there needs a Publish). */
export const KINDS = ["vehicle", "drive", "sell", "enquiry", "review", "faq"] as const;
export type Kind = (typeof KINDS)[number];
export const SITE_KINDS: Kind[] = ["vehicle", "review", "faq"];
export const SETTING_KEYS = ["settings", "assistant"] as const;
