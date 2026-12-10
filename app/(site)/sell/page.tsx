import { SellValuation } from "@/components/shared/sell-valuation";
import { PAGES, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ ...PAGES.sell, path: "/sell/" });

/** Copy and fields follow the live site's Sell Your Car page. */
export default function SellPage() {
  return (
    <main className="wrap max-w-[920px] pb-24 pt-24 md:pt-32">
      <h1 className="font-display text-[34px] leading-[1.05] md:text-[52px]">Get a fair valuation.</h1>
      <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-muted">Share details and photos of your vehicle. We&apos;ll get in touch with a transparent, no-pressure offer.</p>
      <div className="surface mt-10 p-5 md:p-10">
        <SellValuation />
      </div>
    </main>
  );
}
