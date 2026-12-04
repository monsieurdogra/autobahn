import Link from "next/link";
import { BrandLogo, hasLogo } from "@/components/site/logos";
import { brandHref, brandStats } from "@/lib/brands";

/** Logos only, on dark tiles; a thin gold outline on hover, like the other homes. */
export function BBrands() {
  const list = brandStats().filter((b) => hasLogo(b.brand)).slice(0, 12);
  return (
    <div className="grid grid-cols-3 gap-px overflow-hidden rounded-ui bg-line sm:grid-cols-4 lg:grid-cols-6">
      {list.map((b) => (
        <Link key={b.brand} href={brandHref("/night", b.brand)} aria-label={b.brand}
          className="brand-tile group grid aspect-[3/2] place-items-center bg-bg p-5 hover:bg-card">
          <BrandLogo brand={b.brand} className="h-9 w-auto max-w-[70%] text-fg opacity-70 transition duration-300 group-hover:scale-110 group-hover:opacity-100 md:h-11" />
        </Link>
      ))}
    </div>
  );
}
