import { HeroThree } from "@/components/site/hero-three";
import { Brands3, Compare3, Finance3, Finder3, Reviews3, Sell3, Why3 } from "@/components/site/home3";
import { heroCars } from "@/lib/cars";

export const metadata = { title: "Home 3 · Showroom" };

/** The order the trending cars come up in. */
const ORDER = ["evoque", "3-series", "countryman", "meridian", "thar", "a-class", "carnival", "e-class"];

/**
 * Sketch 3 (one big trending car at a time, details, a next arrow, Explore), built as the current
 * autobahncars.in home modernised into a dark D2C storefront.
 */
export default function HomeThree() {
  const rank = (slug: string) => { const i = ORDER.findIndex((k) => slug.includes(k)); return i < 0 ? 99 : i; };
  const list = [...heroCars()].sort((a, b) => rank(a.slug) - rank(b.slug));
  return (
    <main>
      <HeroThree list={list} />
      <Finder3 />
      <Brands3 />
      <Compare3 />
      <Why3 />
      <Sell3 />
      <Reviews3 />
      <Finance3 />
    </main>
  );
}
