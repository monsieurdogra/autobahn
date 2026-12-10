import { Suspense } from "react";
import { BuyList } from "@/components/site/buy-list";
import { PAGES, pageMeta } from "@/lib/seo";

// Filters live in the query string; every filtered view points search engines at the one list.
export const metadata = pageMeta({ ...PAGES.buy, path: "/buy/" });

export default function Buy() {
  return <Suspense><BuyList /></Suspense>;
}
