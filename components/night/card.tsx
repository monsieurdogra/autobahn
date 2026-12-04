import { CardSlides } from "@/components/shared/card-slides";
import { type Car, formatKm, formatPrice } from "@/lib/cars";

/**
 * A plain <a> (full page load, not client routing) on purpose: it lets the browser run a
 * cross-document view transition, so the photo grows into the car page's gallery.
 */
export function BCard({ car, className = "", size = "md", vt = true }: { car: Car; className?: string; size?: "md" | "lg"; vt?: boolean }) {
  return (
    <a href={`/night/cars/${car.slug}/`} className={`group block ${className}`}>
      <div className="relative overflow-hidden rounded-ui bg-card">
        <CardSlides car={car} dots="top" className="aspect-[4/3] w-full" style={vt ? { viewTransitionName: `car-${car.slug}` } : undefined}
          sizes={size === "lg" ? "(min-width: 768px) 40vw, 85vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex translate-y-full items-center justify-between bg-accent px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-accent-fg transition duration-300 group-hover:translate-y-0">
          <span>{formatKm(car.km)} · {car.owners === 1 ? "1st" : car.owners === 2 ? "2nd" : "3rd"} owner</span><span>View →</span>
        </div>
        {car.status === "reserved" && <span className="absolute left-3 top-6 z-20 rounded-ui bg-fg px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-bg">Reserved</span>}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">{car.year} · {car.fuel} · {car.transmission}</p>
          <h3 className={`mt-1.5 truncate font-display leading-none ${size === "lg" ? "text-2xl" : "text-xl"}`}>{car.name}</h3>
          <p className="mt-1.5 truncate text-sm text-muted">{car.variant}</p>
        </div>
        <p className="shrink-0 wide text-lg font-bold text-accent tnum">{formatPrice(car.price)}</p>
      </div>
    </a>
  );
}
