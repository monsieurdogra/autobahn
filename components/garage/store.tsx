"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { formatPrice } from "@/lib/cars";
import { formatMonthly } from "@/lib/finance";

type Mode = "total" | "monthly";
type Ctx = { mode: Mode; setMode: (m: Mode) => void; drawer: boolean; setDrawer: (o: boolean) => void };
const C = createContext<Ctx>({ mode: "total", setMode: () => {}, drawer: false, setDrawer: () => {} });

/** Page-wide state for the storefront: price shown as total or per month, and the garage drawer. */
export function GarageStore({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>("total");
  const [drawer, setDrawer] = useState(false);
  useEffect(() => { if (localStorage.getItem("autobahn-price-mode") === "monthly") setModeState("monthly"); }, []);
  const setMode = (m: Mode) => { setModeState(m); localStorage.setItem("autobahn-price-mode", m); };
  return <C.Provider value={{ mode, setMode, drawer, setDrawer }}>{children}</C.Provider>;
}
export const useGarage = () => useContext(C);

/** A price that follows the Total / Monthly switch. */
export function Price({ price, className = "", sub = true }: { price: number; className?: string; sub?: boolean }) {
  const { mode } = useGarage();
  return mode === "monthly" ? (
    <span className={className}>
      <span className="tnum">{formatMonthly(price)}</span><span className="text-[0.62em] font-medium opacity-60">/mo</span>
      {sub && <span className="block text-[12px] font-normal tracking-normal text-muted tnum">{formatPrice(price)} total</span>}
    </span>
  ) : (
    <span className={className}>
      <span className="tnum">{formatPrice(price)}</span>
      {sub && <span className="block text-[12px] font-normal tracking-normal text-muted tnum">or {formatMonthly(price)}/mo</span>}
    </span>
  );
}

export function PriceSwitch({ className = "" }: { className?: string }) {
  const { mode, setMode } = useGarage();
  return (
    <div role="radiogroup" aria-label="Show prices as" className={`${className || "inline-flex"} shrink-0 whitespace-nowrap rounded-full bg-fg/[0.07] p-1 text-[12px] font-semibold`}>
      {(["total", "monthly"] as const).map((m) => (
        <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)}
          className={`rounded-full px-3 py-1.5 transition ${mode === m ? "bg-fg text-bg" : "text-fg/70 hover:text-fg"}`}>
          {m === "total" ? "Price" : "Per month"}
        </button>
      ))}
    </div>
  );
}
