import { Suspense } from "react";
import { ComparePage } from "@/components/site/compare-page";
import { PAGES, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ ...PAGES.compare, path: "/compare/" });

export default function Compare() {
  return <Suspense><ComparePage /></Suspense>;
}
