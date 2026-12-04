import type { Body } from "@/lib/cars";

/** Side-on body shapes for "find by body type". */
const BODY: Record<Body, { w: number; d: string; wheels: [number, number] }> = {
  Hatchback: { w: 54, d: "M7.5 21H5v-5.5a2 2 0 0 1 .8-1.6L10 10.5l4-4.3a2 2 0 0 1 1.5-.7H33a2 2 0 0 1 1.5.7l6 6.3 8.4 1.6A2.4 2.4 0 0 1 51 16.4V21h-2.5M40.5 21h-25M15 11.5h24", wheels: [11.5, 44.5] },
  Sedan: { w: 63, d: "M7.5 21H4v-4.2a2.6 2.6 0 0 1 2.1-2.5L16 12.6l6.6-5.4a3 3 0 0 1 1.9-.7h15.3a3 3 0 0 1 2.1.9l5.6 5.2 9.4 1.7A2.6 2.6 0 0 1 59 16.8V21h-3.5M47.5 21h-32M19 12.6h27", wheels: [11.5, 51.5] },
  SUV: { w: 63, d: "M7.5 21H4v-6.5a2 2 0 0 1 1.6-2l6.4-1.3 5-5.7a2 2 0 0 1 1.5-.7h22.9a2 2 0 0 1 1.6.8l4.5 5.8 7.4 1.6a2 2 0 0 1 1.6 2V21h-3.5M47.5 21h-32M13 11.2h35", wheels: [11.5, 51.5] },
  MPV: { w: 63, d: "M7.5 21H4v-7a2 2 0 0 1 1.2-1.8L14 8l3.4-3a2 2 0 0 1 1.3-.5h28a2 2 0 0 1 1.7 1l3.6 6 6.4 1.4a2 2 0 0 1 1.6 2V21h-3.5M47.5 21h-32M14.5 8.5h37", wheels: [11.5, 51.5] },
};
export function BodyIcon({ body, className = "h-8" }: { body: Body; className?: string }) {
  const b = BODY[body];
  return (
    <svg viewBox={`0 0 ${b.w} 28`} className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={b.d} />
      {b.wheels.map((x) => <circle key={x} cx={x} cy={21} r={3.6} />)}
    </svg>
  );
}
