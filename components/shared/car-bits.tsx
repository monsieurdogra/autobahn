import { type Car, formatKm, ownerLabel, photo } from "@/lib/cars";

/** Responsive car photo: 480w + 800w webp, lazy by default. */
export function CarImage({
  car, i = 0, className = "", sizes = "(min-width: 1024px) 33vw, 100vw", eager, style, alt,
}: { car: Car; i?: number; className?: string; sizes?: string; eager?: boolean; style?: React.CSSProperties; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo(car, i)}
      srcSet={`${photo(car, i, "sm")} 480w, ${photo(car, i)} 800w`}
      sizes={sizes}
      alt={alt ?? (i === 0 ? `${car.year} ${car.name} ${car.variant}` : "")}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={`object-cover ${className}`}
      style={style}
    />
  );
}

export const factList = (c: Car) => [
  { label: "Year", value: String(c.year) },
  { label: "Kilometres", value: formatKm(c.km) },
  { label: "Fuel", value: c.fuel },
  { label: "Gearbox", value: c.transmission },
  { label: "Ownership", value: ownerLabel(c.owners) },
  { label: "Seats", value: String(c.seats) },
];

/** Compact one-liner for cards: "27,444 km · Petrol · Automatic · 1st owner" */
export const factLine = (c: Car) => [formatKm(c.km), c.fuel, c.transmission, ownerLabel(c.owners)].join(" · ");

export function KeyFacts({ car, className = "", itemClass = "" }: { car: Car; className?: string; itemClass?: string }) {
  return (
    <dl className={`grid grid-cols-3 ${className}`}>
      {factList(car).map((f) => (
        <div key={f.label} className={itemClass}>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">{f.label}</dt>
          <dd className="mt-1 tnum">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SpecTable({ car, className = "" }: { car: Car; className?: string }) {
  const rows: [string, string][] = [
    ["Make", car.brand],
    ["Model", car.model],
    ["Variant", car.variant || "—"],
    ["Body type", car.body],
    ["Manufactured", String(car.year)],
    ["Kilometres", formatKm(car.km)],
    ["Fuel", car.fuel],
    ["Gearbox", car.transmission],
    ["Ownership", ownerLabel(car.owners)],
    ["Seats", String(car.seats)],
    ["Colour", car.colour ?? "Ask us"],
    ["Registration", "Karnataka (KA)"],
  ];
  return (
    <dl className={`grid sm:grid-cols-2 gap-x-10 ${className}`}>
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-6 border-b border-line py-3 text-sm">
          <dt className="text-muted">{k}</dt>
          <dd className="text-right tnum">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
