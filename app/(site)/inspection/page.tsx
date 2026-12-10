import { PhotoHeader, StockImg } from "@/components/site/photo-band";
import { VisitBand } from "@/components/site/inner";
import { INSPECTION, INSPECTION_INTRO } from "@/lib/inspection";
import { PAGES, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ ...PAGES.inspection, path: "/inspection/" });

/** The showroom's own checks, in order, joined by a red line. No step numbers (house style); the order carries it. */
export default function InspectionPage() {
  return (
    <main>
      <PhotoHeader name="cabin" title="Inspection process" sub={INSPECTION_INTRO} />
      <section className="wrap grid gap-12 py-16 md:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="hidden lg:block">
          <div className="sticky top-28 overflow-hidden rounded-[28px] border border-line">
            <div className="aspect-[4/5]"><StockImg name="gear" sizes="40vw" /></div>
          </div>
        </div>
        <ol className="relative grid gap-3 md:gap-4">
          <span aria-hidden className="absolute bottom-10 left-[27px] top-10 w-px bg-[linear-gradient(var(--accent),color-mix(in_oklab,var(--accent)_20%,transparent))] md:left-[31px]" />
          {INSPECTION.map((s) => {
            const I = s.icon;
            return (
              <li key={s.id} className="relative flex gap-4 md:gap-6">
                <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line bg-card text-accent md:h-16 md:w-16"><I size={24} /></span>
                <div className="surface flex-1 p-5 md:p-6">
                  <h2 className="text-[18px] font-bold md:text-[20px]">{s.title}</h2>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
      <VisitBand />
    </main>
  );
}
