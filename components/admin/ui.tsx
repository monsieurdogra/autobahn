"use client";

import { useId } from "react";

export const card = "rounded-2xl border border-[#e6e6e9] bg-white";
export const btn = "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-[14px] font-semibold transition disabled:opacity-40";
export const btnRed = `${btn} bg-[#d42a2f] text-white hover:bg-[#bd2328]`;
export const btnLine = `${btn} border border-[#e6e6e9] bg-white hover:border-[#0b0b0c]`;
export const input = "h-11 w-full rounded-lg border border-[#e6e6e9] bg-white px-3.5 text-[14px] outline-none transition focus:border-[#0b0b0c]";

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[26px] font-extrabold tracking-[-0.02em] md:text-[30px]">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-[14px] text-[#6b6b73]">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

/** Filter pills along the top of a list. */
export function Tabs<T extends string>({ value, options, onChange, counts }: { value: T; options: readonly T[]; onChange: (v: T) => void; counts?: Partial<Record<T, number>> }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
      {options.map((o) => (
        <button key={o} onClick={() => onChange(o)}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${o === value ? "bg-[#0b0b0c] text-white" : "border border-[#e6e6e9] bg-white text-[#3a3a40] hover:border-[#0b0b0c]"}`}>
          {o}{counts?.[o] != null && <span className={`ml-1.5 ${o === value ? "text-white/60" : "text-[#9b9ba3]"}`}>{counts[o]}</span>}
        </button>
      ))}
    </div>
  );
}

const TONE: Record<string, string> = {
  New: "bg-[#fdecec] text-[#b4232a]", Available: "bg-[#e8f6ee] text-[#167a3d]", Confirmed: "bg-[#e8f6ee] text-[#167a3d]", Completed: "bg-[#eef0f3] text-[#3a3a40]",
  Purchased: "bg-[#e8f6ee] text-[#167a3d]", Replied: "bg-[#e8f0fd] text-[#2453b4]", Contacted: "bg-[#e8f0fd] text-[#2453b4]", Reserved: "bg-[#fff4e0] text-[#9a5b00]",
  "Inspection scheduled": "bg-[#fff4e0] text-[#9a5b00]", "Offer made": "bg-[#f3e9fd] text-[#6d2bb4]", "Coming soon": "bg-[#f3e9fd] text-[#6d2bb4]",
};

/** A status you can change in place, coloured by state. */
export function StatusSelect<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}
      className={`h-8 cursor-pointer appearance-none rounded-full border-0 py-0 pl-3 pr-7 text-[12px] font-bold outline-none ${TONE[value] ?? "bg-[#eef0f3] text-[#3a3a40]"}`}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2.6'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 9px center", backgroundSize: "10px" }}>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

export function Field({ label, children, hint, className = "" }: { label: string; children: (id: string) => React.ReactNode; hint?: string; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-[#3a3a40]">{label}</label>
      {children(id)}
      {hint && <p className="mt-1.5 text-[12px] text-[#8a8a92]">{hint}</p>}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className={`${card} grid place-items-center px-6 py-16 text-center text-[14px] text-[#6b6b73]`}>{children}</div>;
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-[#d42a2f]" : "bg-[#d5d5da]"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

export const inr = (n: number) => (n >= 1e7 ? `₹${+(n / 1e7).toFixed(2)} Cr` : `₹${+(n / 1e5).toFixed(2)} L`);
