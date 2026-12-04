"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CompassIcon, HeartIcon, HomeIcon, SearchIcon, WhatsAppIcon, XIcon } from "@/components/shared/icons";
import { type Car, cars, getCar, similar } from "@/lib/cars";
import { useFilters, useShortlist } from "@/lib/hooks";
import { type Filters, countActive, filterCars, summary } from "@/lib/query";
import { SITE, waGeneral, waLooking } from "@/lib/site";
import { DetailsBody, ExploreBody, SavedBody, Sheet } from "./sheets";
import { Slide } from "./slide";
import { BrandStories } from "./stories";

const TABS: { label: string; f: Filters }[] = [
  { label: "For you", f: {} },
  { label: "Under ₹10 L", f: { max: 10e5 } },
  { label: "SUVs", f: { bodies: ["SUV"] } },
  { label: "Luxury", f: { luxury: true } },
  { label: "Family", f: { seats: 6 } },
  { label: "Automatic", f: { trans: "Automatic" } },
  { label: "Electric", f: { fuels: ["Electric"] } },
];
const same = (a: Filters, b: Filters) => { const { sort: _a, ...x } = a; const { sort: _b, ...y } = b; void _a; void _b; return JSON.stringify(x) === JSON.stringify(y); };

/** The whole app: one car per screen, swipe up for the next. `start` opens on a given car (links shared on WhatsApp). */
export function FeedApp({ start }: { start?: string }) {
  const { filters, setFilters } = useFilters();
  const { has, toggle, slugs } = useShortlist();
  const startCar = start ? getCar(start) : undefined;
  const list: Car[] = useMemo(() => {
    if (startCar && !countActive(filters)) {
      const near = similar(startCar, 20);
      const rest = cars.filter((c) => c.slug !== startCar.slug && !near.includes(c));
      return [startCar, ...near, ...rest];
    }
    return filterCars(filters);
  }, [filters, startCar]);
  const intro = !startCar && !countActive(filters);
  const offset = intro ? 1 : 0;
  const [active, setActive] = useState(0);
  const [sheet, setSheet] = useState<null | "details" | "explore" | "saved">(null);
  const scroller = useRef<HTMLDivElement>(null);
  const current = list[active - offset];
  const tab = TABS.find((t) => same(t.f, filters));

  // Which screen is in view
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
    }, { root, threshold: 0.6 });
    root.querySelectorAll(".feed-item").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [list, intro]);

  // New filters: back to the top
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); setActive(0); }, [filters]);

  const go = useCallback((i: number) => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: i * el.clientHeight, behavior: "smooth" });
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (sheet || (e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowDown" || e.key === "j") { e.preventDefault(); go(active + 1); }
      if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); go(Math.max(0, active - 1)); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [active, go, sheet]);

  const save = (c: Car) => (on: boolean) => { if (on !== has(c.slug)) toggle(c.slug); };
  const apply = (f: Filters) => setFilters(f, { path: "/feed/" });
  const jump = (slug: string) => {
    setSheet(null);
    const i = list.findIndex((c) => c.slug === slug);
    if (i >= 0) go(i + offset);
    else window.location.href = `/feed/cars/${slug}/`;
  };

  return (
    <div className="fixed inset-0 flex bg-black text-fg">
      {/* Left rail (wide screens) */}
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-line p-5 lg:flex">
        <Link href="/feed/" onClick={() => setFilters({}, { path: "/feed/" })} className="font-display text-[30px] leading-none">autobahn<span className="text-accent">.</span></Link>
        <nav className="mt-8 grid gap-1 text-[15px] font-medium">
          <button onClick={() => apply({})} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/5"><HomeIcon size={20} /> Feed</button>
          <button onClick={() => setSheet("explore")} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/5"><CompassIcon size={20} /> Explore</button>
          <button onClick={() => setSheet("saved")} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/5">
            <HeartIcon size={20} /> Saved {slugs.length > 0 && <span className="ml-auto rounded-full bg-accent px-2 text-[12px] text-accent-fg tnum">{slugs.length}</span>}
          </button>
          <Link href="/feed/sell/" className="rounded-xl px-3 py-2.5 pl-[44px] hover:bg-white/5">Sell your car</Link>
          <Link href="/feed/visit/" className="rounded-xl px-3 py-2.5 pl-[44px] hover:bg-white/5">Visit us</Link>
        </nav>
        <p className="mt-8 px-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">Makes</p>
        <div className="no-scrollbar mt-2 flex-1 overflow-y-auto">
          <BrandStories layout="list" active={filters.brands?.length === 1 ? filters.brands[0] : undefined} onPick={(b) => apply({ brands: [b] })} />
        </div>
        <a href={waGeneral()} target="_blank" rel="noopener" className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full bg-wa text-sm font-semibold text-white"><WhatsAppIcon size={17} /> Chat with us</a>
        <p className="mt-3 text-[12px] text-muted">{SITE.addressShort} · open daily</p>
      </aside>

      {/* Feed */}
      <main className="relative flex min-w-0 flex-1 justify-center lg:py-4">
        <div className="relative h-full w-full overflow-hidden lg:max-w-[min(470px,calc((100svh-2rem)*0.56))] lg:rounded-[28px] lg:border lg:border-line">
          <header className="absolute inset-x-0 top-0 z-40 bg-gradient-to-b from-black/80 to-transparent pb-6 pt-[calc(env(safe-area-inset-top)+10px)]">
            <div className="flex items-center gap-2 px-3">
              <Link href="/feed/" className="font-display text-[20px] leading-none lg:hidden" onClick={() => setFilters({}, { path: "/feed/" })}>autobahn<span className="text-accent">.</span></Link>
              <div className="no-scrollbar flex flex-1 gap-1 overflow-x-auto px-1" role="tablist" aria-label="Feeds">
                {!tab && (
                  <button onClick={() => apply({})} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-[13px] font-semibold text-accent-fg">
                    {startCar && !countActive(filters) ? "Shared with you" : summary(filters).slice(0, 26)} <XIcon size={12} />
                  </button>
                )}
                {TABS.map((t) => (
                  <button key={t.label} role="tab" aria-selected={tab === t} onClick={() => apply(t.f)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-semibold transition ${tab === t ? "bg-white text-black" : "text-white/75 hover:text-white"}`}>{t.label}</button>
                ))}
              </div>
              <button onClick={() => setSheet("explore")} aria-label="Search and filters" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur"><SearchIcon size={17} /></button>
            </div>
          </header>

          <div ref={scroller} className="no-scrollbar h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain">
            {intro && (
              <section data-index={0} className="feed-item relative flex h-full snap-start snap-always flex-col justify-end overflow-hidden px-5 pb-[calc(env(safe-area-inset-bottom)+96px)] pt-24 lg:pb-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/cars/2022-land-rover-range-rover-evoque-se-r-dynamic-diesel/hero-0-md.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
                <div className="relative">
                  <p className="mono text-[12px] uppercase tracking-[0.14em] text-accent">Autobahn Cars · BTM Layout</p>
                  <h1 className="mt-3 font-display text-[48px] leading-[0.95]">{cars.length} cars.<br />One swipe<br />at a time.</h1>
                  <p className="mt-4 max-w-xs text-[15px] text-white/75">Swipe up for the next car. Tap the sides for more photos. Double-tap to save one.</p>
                  <p className="mt-8 text-[13px] font-semibold text-white/70">Jump to a make</p>
                  <div className="mt-3"><BrandStories onPick={(b) => apply({ brands: [b] })} /></div>
                  <button onClick={() => go(1)} className="nudge mx-auto mt-8 flex flex-col items-center text-[13px] font-semibold text-white/80">
                    <span className="text-2xl leading-none">↑</span> Swipe up to start
                  </button>
                </div>
              </section>
            )}
            {list.map((c, i) => (
              <Slide key={c.slug} car={c} index={i + offset} pos={i + 1} total={list.length} active={active === i + offset} near={Math.abs(active - (i + offset)) <= 1}
                saved={has(c.slug)} onSave={save(c)} onDetails={() => setSheet("details")}
                onSimilar={() => apply({ bodies: [c.body], min: Math.round(c.price * 0.65 / 1e5) * 1e5, max: Math.round(c.price * 1.4 / 1e5) * 1e5 })} />
            ))}
            <section data-index={list.length + offset} className="feed-item flex h-full snap-start flex-col items-center justify-center px-8 text-center">
              <p className="font-display text-[36px] leading-tight">{list.length ? `That's all ${list.length}.` : "Nothing here yet."}</p>
              <p className="mt-3 text-white/70">Not seen the one? Tell us what you want and we&apos;ll message you when it comes in.</p>
              <a href={waLooking(filters)} target="_blank" rel="noopener" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-wa px-5 font-semibold text-white"><WhatsAppIcon size={18} /> Tell us on WhatsApp</a>
              <button onClick={() => setSheet("explore")} className="mt-3 h-12 rounded-full bg-white/10 px-5 font-semibold">Search again</button>
            </section>
          </div>

          {/* Bottom bar (phones) */}
          <nav className="absolute inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/10 bg-black/85 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="App">
            <button onClick={() => apply({})} className="flex flex-col items-center gap-1 py-2.5 text-[11px]"><HomeIcon size={22} />Feed</button>
            <button onClick={() => setSheet("explore")} className="flex flex-col items-center gap-1 py-2.5 text-[11px]"><CompassIcon size={22} />Explore</button>
            <button onClick={() => setSheet("saved")} className="relative flex flex-col items-center gap-1 py-2.5 text-[11px]">
              <HeartIcon size={22} filled={slugs.length > 0} className={slugs.length ? "text-accent" : ""} />Saved
              {slugs.length > 0 && <span className="absolute left-1/2 top-1.5 ml-2 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] text-accent-fg tnum">{slugs.length}</span>}
            </button>
            <a href={waGeneral()} target="_blank" rel="noopener" className="flex flex-col items-center gap-1 py-2.5 text-[11px] text-[#4ade80]"><WhatsAppIcon size={22} />Chat</a>
          </nav>
        </div>
      </main>

      {/* Right panel (wide screens): details of the car on screen */}
      <aside className="hidden w-[400px] shrink-0 overflow-y-auto border-l border-line p-6 xl:block" aria-live="polite">
        {current ? <DetailsBody car={current} /> : (
          <div className="text-muted">
            <p className="font-display text-[26px] text-fg">Scroll, or use ↑ ↓</p>
            <p className="mt-2 text-sm">← → for photos, S to save. The details of the car on screen show up here.</p>
          </div>
        )}
      </aside>

      <Sheet open={sheet === "details" && !!current} onClose={() => setSheet(null)} title="Details">{current && <DetailsBody car={current} />}</Sheet>
      <Sheet open={sheet === "explore"} onClose={() => setSheet(null)} title="Explore" bare>
        <ExploreBody initial={filters} onApply={apply} onClose={() => setSheet(null)} />
      </Sheet>
      <Sheet open={sheet === "saved"} onClose={() => setSheet(null)} title={`Saved${slugs.length ? ` · ${slugs.length}` : ""}`}><SavedBody onJump={jump} /></Sheet>
    </div>
  );
}
