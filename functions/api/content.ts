import { allOf, getSetting } from "../_lib/db";
import type { Ctx } from "../_lib/env";

type V = { status: string };
type Review = { published: boolean };

/**
 * GET /api/content: what the public site is built from (scripts/pull-content.mjs reads it on every build).
 * Only public things: cars on sale or reserved, published reviews, FAQs, and the showroom's contact details.
 */
export const onRequestGet = async ({ env }: Ctx) => {
  const [vehicles, reviews, faqs, settings] = await Promise.all([
    allOf<V>(env.DB, "vehicle"), allOf<Review>(env.DB, "review"), allOf(env.DB, "faq"), getSetting<Record<string, unknown>>(env.DB, "settings"),
  ]);
  const pick = (o: Record<string, unknown> | null, k: string[]) => Object.fromEntries(k.filter((x) => o?.[x]).map((x) => [x, o![x]]));
  return new Response(JSON.stringify({
    vehicles: vehicles.filter((v) => v.status === "Available" || v.status === "Reserved"),
    reviews: reviews.filter((r) => r.published),
    faqs,
    settings: pick(settings, ["phone", "hours", "maps"]),
  }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
};
