import Link from "next/link";
import { ArrowRight, PinIcon, ShieldCheckIcon } from "@/components/shared/icons";
import { ReviewsSection, WhySection } from "@/components/site/home";
import { VisitBand } from "@/components/site/inner";
import { PhotoHeader, StockImg, type StockName } from "@/components/site/photo-band";
import { PAGES, pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({ ...PAGES.about, path: "/about/" });

/** Word for word from the current site's About page (autobahncars.in/about). */
const STORY: { title: string; body: string; photo: StockName }[] = [
  { title: "Our story", photo: "wheel", body: "Autobahn Cars was born from a simple idea — buying a pre-owned car should feel as considered and refined as buying a new one. We built a modern showroom to make that a reality." },
  { title: "Our philosophy", photo: "seats", body: "We believe great cars deserve great presentation. We take time with each vehicle — inspecting, detailing and documenting — so that when you meet it, you meet it at its best." },
  { title: "Our approach", photo: "tan", body: "Curated inventory. Transparent conversations. Finance and exchange handled in-house. A single advisor from enquiry to delivery. That is Autobahn Cars." },
];

const NEXT = [
  { href: "/inspection/", title: "Inspection process", body: "The checks every car passes before it's listed.", icon: ShieldCheckIcon },
  { href: "/visit/", title: "Visit us", body: `${SITE.addressShort} · ${SITE.hours}`, icon: PinIcon },
];

export default function AboutPage() {
  return (
    <main>
      <PhotoHeader name="amg" title="About us" sub="Adding luxury to life — one carefully selected vehicle at a time." />
      <section className="wrap grid gap-16 py-16 md:gap-24 md:py-24">
        {STORY.map((s, i) => (
          <div key={s.title} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
            <div className={`overflow-hidden rounded-[28px] border border-line ${i % 2 ? "md:order-2" : ""}`}>
              <div className="aspect-[4/3]"><StockImg name={s.photo} sizes="(min-width: 768px) 45vw, 100vw" /></div>
            </div>
            <div>
              <h2 className="font-display text-[32px] leading-[1.05] md:text-[48px]">{s.title}</h2>
              <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-muted md:text-[19px]">{s.body}</p>
            </div>
          </div>
        ))}
      </section>
      <WhySection />
      <ReviewsSection />
      <section className="wrap grid gap-3 pb-16 md:grid-cols-2 md:gap-4 md:pb-24">
        {NEXT.map((n) => {
          const I = n.icon;
          return (
            <Link key={n.href} href={n.href} className="surface group flex items-center gap-5 p-6 transition hover:-translate-y-0.5 md:p-8">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent"><I size={26} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[20px] font-bold">{n.title}</span>
                <span className="mt-1 block text-[14px] text-muted">{n.body}</span>
              </span>
              <ArrowRight size={20} className="shrink-0 transition group-hover:translate-x-1" />
            </Link>
          );
        })}
      </section>
      <VisitBand />
    </main>
  );
}
