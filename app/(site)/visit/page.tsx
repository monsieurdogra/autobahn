import { ArrowUpRight, ClockIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/shared/icons";
import { PAGES, pageMeta } from "@/lib/seo";
import { SITE, tel, waVisit } from "@/lib/site";

export const metadata = pageMeta({ ...PAGES.visit, path: "/visit/" });

/** Address, hours, phone and the map. No showroom photo until we have the showroom's own. */
export default function VisitPage() {
  const row = "surface flex items-start gap-4 p-5 md:p-6";
  const icon = "grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent";
  return (
    <main className="wrap pb-20 pt-24 md:pb-28 md:pt-32">
      <h1 className="font-display text-[44px] leading-[0.98] md:text-[72px]">Visit us</h1>
      <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-muted md:text-[18px]">Book a private test drive at the showroom and get to know the car properly.</p>
      <div className="mt-10 grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-6">
        <div className="grid content-start gap-3 md:gap-4">
          <div className={row}>
            <span className={icon}><PinIcon size={20} /></span>
            <div>
              <p className="text-[17px] font-bold">Autobahn Cars showroom</p>
              <p className="mt-1 text-[15px] leading-relaxed text-muted">{SITE.address}</p>
              <a href={SITE.maps} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent hover:underline">Get directions <ArrowUpRight size={15} /></a>
            </div>
          </div>
          <div className={row}>
            <span className={icon}><ClockIcon size={20} /></span>
            <div><p className="text-[17px] font-bold">Open every day</p><p className="mt-1 text-[15px] text-muted">{SITE.hours}</p></div>
          </div>
          <div className={row}>
            <span className={icon}><PhoneIcon size={20} /></span>
            <div><p className="text-[17px] font-bold">Call or WhatsApp</p><a href={tel} className="mt-1 block text-[15px] text-muted hover:text-fg">{SITE.phone}</a></div>
          </div>
          <div className="mt-2 flex flex-wrap gap-3">
            <a href={waVisit()} target="_blank" rel="noopener" className="inline-flex h-12 items-center gap-2 rounded-full bg-wa px-6 text-[15px] font-semibold text-white transition hover:brightness-110"><WhatsAppIcon size={18} /> Plan a visit</a>
            <a href={tel} className="ghost-btn h-12"><PhoneIcon size={16} /> Call</a>
          </div>
        </div>
        <iframe title="Map to the Autobahn Cars showroom" src={SITE.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          className="h-[360px] w-full rounded-[var(--radius)] border border-line lg:h-full lg:min-h-[480px]" />
      </div>
    </main>
  );
}
