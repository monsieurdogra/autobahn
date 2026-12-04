"use client";

import { useRef, useState } from "react";
import { type Car, photo, photos } from "@/lib/cars";

/**
 * Swipeable photo gallery (scroll-snap, works with touch, trackpad and the thumbnails).
 * `vtName` gives the first photo a view-transition-name so a card can morph into it (direction B).
 */
export function Gallery({
  car, className = "", aspect = "aspect-[4/3]", thumbs = true, vtName, rounded = "",
}: { car: Car; className?: string; aspect?: string; thumbs?: boolean; vtName?: string; rounded?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const list = photos(car);
  const go = (n: number) => {
    const el = track.current;
    if (!el) return;
    const t = Math.max(0, Math.min(list.length - 1, n));
    el.scrollTo({ left: t * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className={className}>
      <div className={`relative overflow-hidden ${rounded}`}>
        <div
          ref={track}
          onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          tabIndex={0}
          aria-label={`${car.name} photos`}
          onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}
        >
          {list.map((n) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={n}
              src={photo(car, n)}
              srcSet={`${photo(car, n, "sm")} 480w, ${photo(car, n)} 800w`}
              sizes="(min-width: 1024px) 60vw, 100vw"
              alt={n === 0 ? `${car.year} ${car.name} ${car.variant}` : `${car.name}, photo ${n + 1}`}
              loading={n === 0 ? "eager" : "lazy"}
              fetchPriority={n === 0 ? "high" : "low"}
              className={`${aspect} w-full shrink-0 snap-center object-cover`}
              style={n === 0 && vtName ? { viewTransitionName: vtName } : undefined}
            />
          ))}
        </div>
        {list.length > 1 && (
          <>
            <button onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous photo"
              className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition disabled:opacity-0 md:grid">‹</button>
            <button onClick={() => go(i + 1)} disabled={i === list.length - 1} aria-label="Next photo"
              className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition disabled:opacity-0 md:grid">›</button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs text-white tnum">
              {i + 1} / {list.length}
            </span>
          </>
        )}
      </div>
      {thumbs && list.length > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {list.map((n) => (
            <button key={n} onClick={() => go(n)} aria-label={`Show photo ${n + 1}`}
              className={`shrink-0 overflow-hidden transition ${rounded} ${n === i ? "opacity-100 ring-2 ring-accent ring-offset-2 ring-offset-bg" : "opacity-60 hover:opacity-100"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo(car, n, "sm")} alt="" loading="lazy" className="h-14 w-20 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
