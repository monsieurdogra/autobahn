import { type D1, type Kind, now } from "./env";

type Row = { kind: Kind; id: string; data: string; updated_at: string };

export async function allOf<T>(db: D1, kind: Kind): Promise<T[]> {
  const { results } = await db.prepare("SELECT data FROM records WHERE kind = ? ORDER BY updated_at DESC").bind(kind).all<Pick<Row, "data">>();
  return results.map((r) => JSON.parse(r.data) as T);
}

export async function everything(db: D1) {
  const { results } = await db.prepare("SELECT kind, data FROM records").all<Pick<Row, "kind" | "data">>();
  const out: Record<string, unknown[]> = {};
  for (const r of results) (out[r.kind] ??= []).push(JSON.parse(r.data));
  return out;
}

export const putRecord = (db: D1, kind: Kind, id: string, data: unknown) =>
  db.prepare("INSERT INTO records (kind, id, data, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (kind, id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at")
    .bind(kind, id, JSON.stringify(data), now()).run();

export const deleteRecord = (db: D1, kind: Kind, id: string) => db.prepare("DELETE FROM records WHERE kind = ? AND id = ?").bind(kind, id).run();

export async function getSetting<T>(db: D1, key: string): Promise<T | null> {
  const r = await db.prepare("SELECT data FROM settings WHERE key = ?").bind(key).first<{ data: string }>();
  return r ? (JSON.parse(r.data) as T) : null;
}

export const putSetting = (db: D1, key: string, data: unknown) =>
  db.prepare("INSERT INTO settings (key, data, updated_at) VALUES (?, ?, ?) ON CONFLICT (key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at")
    .bind(key, JSON.stringify(data), now()).run();

/** When the public site was last rebuilt, and whether anything it shows has changed since. */
export async function publishState(db: D1) {
  const pub = await getSetting<{ at: string; by: string }>(db, "published");
  const last = await db.prepare("SELECT MAX(updated_at) AS at FROM records WHERE kind IN ('vehicle','review','faq')").first<{ at: string | null }>();
  const del = await getSetting<{ at: string }>(db, "site-deleted");
  const settings = await db.prepare("SELECT updated_at AS at FROM settings WHERE key = 'settings'").first<{ at: string }>();
  const changed = [last?.at, del?.at, settings?.at].filter(Boolean).sort().pop() ?? null;
  return { publishedAt: pub?.at ?? null, publishedBy: pub?.by ?? null, pending: !!changed && (!pub || changed > pub.at) };
}
