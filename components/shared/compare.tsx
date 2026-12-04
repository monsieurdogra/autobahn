import Link from "next/link";
import { type Car, formatKm, formatPrice, ownerLabel } from "@/lib/cars";
import { CarImage } from "./car-bits";

/** Side by side, best value in each row marked. */
export function CompareTable({ list, base, onRemove, win = "text-emerald-600" }: { list: Car[]; base: string; onRemove?: (s: string) => void; win?: string }) {
  const best = (vals: number[], dir: "min" | "max") => (dir === "min" ? Math.min(...vals) : Math.max(...vals));
  const rows: { label: string; get: (c: Car) => string; num?: (c: Car) => number; dir?: "min" | "max" }[] = [
    { label: "Price", get: (c) => formatPrice(c.price), num: (c) => c.price, dir: "min" },
    { label: "Year", get: (c) => String(c.year), num: (c) => c.year, dir: "max" },
    { label: "Kilometres", get: (c) => formatKm(c.km), num: (c) => c.km, dir: "min" },
    { label: "Ownership", get: (c) => ownerLabel(c.owners), num: (c) => c.owners, dir: "min" },
    { label: "Fuel", get: (c) => c.fuel },
    { label: "Gearbox", get: (c) => c.transmission },
    { label: "Body", get: (c) => c.body },
    { label: "Seats", get: (c) => String(c.seats), num: (c) => c.seats, dir: "max" },
    { label: "Colour", get: (c) => c.colour ?? "—" },
  ];
  return (
    <div className="no-scrollbar overflow-x-auto">
      <table className="w-full min-w-[520px] table-fixed border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-24 md:w-32" />
            {list.map((c) => (
              <th key={c.slug} className="px-2 pb-4 text-left align-top font-normal">
                <Link href={`${base}/cars/${c.slug}/`}><CarImage car={c} className="aspect-[4/3] w-full rounded-lg" sizes="240px" /></Link>
                <p className="mt-2 font-semibold leading-snug">{c.year} {c.name}</p>
                <p className="truncate text-xs opacity-60">{c.variant}</p>
                {onRemove && <button onClick={() => onRemove(c.slug)} className="mt-1 text-xs underline underline-offset-2 opacity-60">Remove</button>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const b = r.num ? best(list.map(r.num), r.dir!) : null;
            const allSame = r.num ? new Set(list.map(r.num)).size === 1 : true;
            return (
              <tr key={r.label} className="border-t border-current/10">
                <th className="py-3 pr-2 text-left font-normal opacity-60">{r.label}</th>
                {list.map((c) => {
                  const w = !allSame && r.num && r.num(c) === b;
                  return <td key={c.slug} className={`px-2 py-3 tnum ${w ? `font-semibold ${win}` : ""}`}>{r.get(c)}{w ? " ✓" : ""}</td>;
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
