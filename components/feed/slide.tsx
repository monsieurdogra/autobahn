"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { HeartIcon, InfoIcon, ShareIcon, ShuffleIcon, WhatsAppIcon } from "@/components/shared/icons";
import { type Car, formatKm, formatPrice, fullTitle, ownerLabel, photo } from "@/lib/cars";
import { formatMonthly } from "@/lib/finance";
import { waCar } from "@/lib/site";

type Props = {
  car: Car; index: number; pos: number; total: number; active: boolean; near: boolean; saved: boolean;
  onSave: (on: boolean) => void; onDetails: () => void; onSimilar: () => void;
};

const MAX = 8;

/** One car, full screen. Tap the sides for photos (they also advance by themselves), double-tap to save, hold to pause. */
export function Slide({ car, index, pos, total, active, near, saved, onSave, onDetails, onSimilar }: Props) {
  const reduce = useReducedMotion();
  const n = Math.min(car.photos, MAX);
  const [p, setP] = useState(0);
  const [paused, setPaused] = useState(false);
  const [burst, setBurst] = useState<{ x: number; y: number; k: number } | null>(null);
  const lastTap = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const path = `/feed/cars/${car.slug}/`;

  useEffect(() => { if (!active) setP(0); }, [active]);
  useEffect(() => () => clearTimeout(tapTimer.current), []);
  useEffect(() => {
    if (!active) return;
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowRight" || e.key === "l") setP((v) => Math.min(n - 1, v + 1));
      if (e.key === "ArrowLeft" || e.key === "h") setP((v) => Math.max(0, v - 1));
      if (e.key === "s") onSave(!saved);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [active, n, saved, onSave]);

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const now = Date.now();
    if (now - lastTap.current < 280) {
      clearTimeout(tapTimer.current);
      lastTap.current = 0;
      if (!saved) onSave(true);
      setBurst({ x, y, k: now });
      return;
    }
    lastTap.current = now;
    tapTimer.current = setTimeout(() => {
      if (x < r.width * 0.33) setP((v) => Math.max(0, v - 1));
      else if (x > r.width * 0.66) setP((v) => (v + 1) % n);
    }, 280);
  };

  const share = async () => {
    const url = location.origin + path;
    if (navigator.share) { try { await navigator.share({ title: fullTitle(car), url }); } catch {} }
    else { await navigator.clipboard.writeText(url); alert("Link copied"); }
  };

  return (
    <section data-index={index} aria-label={`${fullTitle(car)}, ${formatPrice(car.price)}`} className="feed-item relative h-full w-full snap-start snap-always overflow-hidden bg-black">
      {near && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo(car, p, "sm")} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-2xl brightness-50" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo(car, p)} srcSet={`${photo(car, p, "sm")} 480w, ${photo(car, p)} 800w`} sizes="(min-width: 1024px) 460px, 100vw"
            alt={p === 0 ? fullTitle(car) : `${car.name}, photo ${p + 1}`} fetchPriority={active ? "high" : "low"}
            className="absolute inset-x-0 top-[15%] aspect-[4/3] w-full object-cover shadow-2xl sm:top-[13%]" />
          {active && p + 1 < n && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo(car, p + 1)} alt="" aria-hidden className="hidden" />
          )}
        </>
      )}

      {/* photo progress */}
      <div className="absolute inset-x-3 top-[calc(env(safe-area-inset-top)+58px)] z-20 flex gap-1 lg:top-[62px]">
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
            {i < p && <div className="h-full w-full bg-white" />}
            {i === p && (active && !reduce && n > 1 ? (
              <div key={`${p}-${index}`} className={`seg h-full w-full bg-white ${paused ? "paused" : ""}`} onAnimationEnd={() => setP((v) => (v + 1) % n)} />
            ) : <div className="h-full w-full bg-white" />)}
          </div>
        ))}
      </div>

      {/* tap / hold layer */}
      <div className="absolute inset-0 z-10" onClick={onTap}
        onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)} onPointerCancel={() => setPaused(false)} />
      {burst && (
        <span key={burst.k} className="heart-pop pointer-events-none absolute z-30 text-accent" style={{ left: burst.x, top: burst.y }} onAnimationEnd={() => setBurst(null)}>
          <HeartIcon filled size={96} />
        </span>
      )}

      {/* info */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/75 to-transparent px-4 pb-[calc(env(safe-area-inset-bottom)+84px)] pr-20 pt-28 lg:pb-6">
        <p className="mono text-[11px] uppercase tracking-[0.12em] text-white/70">{car.brand} · {car.year} · {car.body}{car.status === "reserved" ? " · Reserved" : ""}</p>
        <h2 className="mt-1.5 font-display text-[30px] leading-[1.02]">{car.model}</h2>
        <p className="truncate text-[14px] text-white/70">{car.variant}</p>
        <p className="mt-3 font-display text-[30px] leading-none text-accent tnum">{formatPrice(car.price)}<span className="ml-2 font-body text-[13px] font-normal text-white/60">or {formatMonthly(car.price)}/mo</span></p>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[12px]">
          {[formatKm(car.km), car.fuel, car.transmission, ownerLabel(car.owners), `${car.seats} seats`].map((t) => (
            <span key={t} className="rounded-full bg-white/12 px-2.5 py-1 backdrop-blur">{t}</span>
          ))}
        </div>
        <div className="pointer-events-auto mt-4 flex gap-2">
          <a href={waCar(car, path)} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-full bg-wa px-4 text-[14px] font-semibold text-white">
            <WhatsAppIcon size={17} /> Is it available?
          </a>
          <button onClick={onDetails} className="inline-flex h-11 items-center rounded-full bg-white/12 px-4 text-[14px] font-semibold backdrop-blur xl:hidden">Details</button>
        </div>
      </div>

      {/* action rail */}
      <div className="absolute bottom-[calc(env(safe-area-inset-bottom)+230px)] right-2.5 z-30 flex flex-col items-center gap-4 text-[11px] font-medium lg:bottom-[190px]">
        <button onClick={() => onSave(!saved)} aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save this car"} className="flex flex-col items-center gap-1">
          <span className={`grid h-12 w-12 place-items-center rounded-full backdrop-blur transition active:scale-90 ${saved ? "bg-accent text-accent-fg" : "bg-white/15"}`}><HeartIcon filled={saved} size={22} /></span>
          {saved ? "Saved" : "Save"}
        </button>
        <button onClick={share} aria-label="Share this car" className="flex flex-col items-center gap-1">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white/15 backdrop-blur"><ShareIcon size={20} /></span>Share
        </button>
        <button onClick={onSimilar} aria-label="Show cars like this" className="flex flex-col items-center gap-1">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white/15 backdrop-blur"><ShuffleIcon size={20} /></span>Similar
        </button>
        <button onClick={onDetails} aria-label="Full details" className="flex flex-col items-center gap-1 xl:hidden">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white/15 backdrop-blur"><InfoIcon size={20} /></span>Details
        </button>
        <span className="mono mt-1 text-[10px] text-white/60 tnum">{pos}/{total}</span>
      </div>
    </section>
  );
}
