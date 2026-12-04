import Link from "next/link";
import { brandHref, brandStats } from "@/lib/brands";

/** Makes as big pills, sized by how many cars we have. */
export function MakePills() {
  return (
    <div className="flex flex-wrap gap-2 md:gap-3">
      {brandStats().map((b) => (
        <Link key={b.brand} href={brandHref("/garage", b.brand)}
          className={`group inline-flex items-center gap-2 rounded-full border border-line bg-card font-display transition hover:border-fg hover:bg-fg hover:text-bg ${
            b.count >= 6 ? "px-6 py-3.5 text-[22px] md:text-[28px]" : b.count >= 3 ? "px-5 py-3 text-[18px] md:text-[22px]" : "px-4 py-2.5 text-[16px] md:text-[18px]"}`}>
          {b.brand}
          <span className="font-body text-[12px] font-semibold text-muted group-hover:text-bg/70 tnum">{b.count}</span>
        </Link>
      ))}
    </div>
  );
}
