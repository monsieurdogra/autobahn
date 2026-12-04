import Link from "next/link";
import {
  ArrowRight, FileCheckIcon, FuelIcon, GaugeIcon, GearIcon, HeadsetIcon, ShieldCheckIcon, SteeringIcon, SwapIcon, WalletIcon,
} from "@/components/shared/icons";
import { type Car, formatKm } from "@/lib/cars";

/** Plain section title, an optional one-liner, and whatever sits on the right (a "View all" link, arrows). */
export function SectionHead({ title, sub, children, className = "" }: { title: string; sub?: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-8 gap-y-4 ${className}`}>
      <div>
        <h2 className="sec-title font-display text-[30px] leading-[1.05] md:text-[42px]">{title}</h2>
        {sub && <p className="mt-2 max-w-xl text-[15px] text-muted md:text-[16px]">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function ViewAll({ href, label = "View all", className = "" }: { href: string; label?: string; className?: string }) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-1.5 text-[14px] font-semibold transition hover:text-accent ${className}`}>
      {label} <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
    </Link>
  );
}

/** Kilometres, fuel and gearbox as small chips with icons. */
export function CarChips({ car, className = "" }: { car: Car; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      <span className="chip"><GaugeIcon size={13} className="opacity-60" />{formatKm(car.km)}</span>
      <span className="chip"><FuelIcon size={13} className="opacity-60" />{car.fuel}</span>
      <span className="chip"><GearIcon size={13} className="opacity-60" />{car.transmission === "Automatic" ? "Auto" : "Manual"}</span>
    </div>
  );
}

export const WHY_ICON: Record<string, (p: { size?: number; className?: string }) => React.ReactNode> = {
  selected: ShieldCheckIcon, transparent: FileCheckIcon, finance: WalletIcon, exchange: SwapIcon, testdrive: SteeringIcon, support: HeadsetIcon,
};
