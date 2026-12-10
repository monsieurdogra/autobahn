import type { MetadataRoute } from "next";
import { cars, photo } from "@/lib/cars";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

/** Every public page of the launch site, and each car with its first photo. Built with the site, so it follows the inventory. */
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE.url}${p}`;
  return [
    { url: u("/"), changeFrequency: "daily", priority: 1 },
    { url: u("/buy/"), changeFrequency: "daily", priority: 0.9 },
    { url: u("/sell/"), changeFrequency: "monthly", priority: 0.7 },
    { url: u("/compare/"), changeFrequency: "weekly", priority: 0.5 },
    { url: u("/finance/"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/finance/eligibility/"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/inspection/"), changeFrequency: "yearly", priority: 0.6 },
    { url: u("/about/"), changeFrequency: "yearly", priority: 0.5 },
    { url: u("/visit/"), changeFrequency: "yearly", priority: 0.6 },
    ...cars.map((c) => ({ url: u(`/buy/${c.slug}/`), changeFrequency: "weekly" as const, priority: 0.8, images: [u(photo(c, 0))] })),
  ];
}
