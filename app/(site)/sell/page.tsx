import { SellValuation } from "@/components/shared/sell-valuation";
import { PhotoHeader } from "@/components/site/photo-band";
import { PAGES, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ ...PAGES.sell, path: "/sell/" });

/** Copy and fields follow the live site's Sell Your Car page. */
export default function SellPage() {
  return (
    <main>
      <PhotoHeader name="bmw5" title="Get a fair valuation."
        sub="Share details and photos of your vehicle. We'll get in touch with a transparent, no-pressure offer." />
      <div className="wrap max-w-[920px] pb-24 pt-10 md:pt-14">
        <div className="surface p-5 md:p-10">
          <SellValuation />
        </div>
      </div>
    </main>
  );
}
