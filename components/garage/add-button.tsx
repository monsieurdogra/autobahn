"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, PlusIcon } from "@/components/shared/icons";
import { useShortlist } from "@/lib/hooks";
import { useGarage } from "./store";

/** "+" on a product: parks the car in your garage (saved on this device). */
export function AddButton({ slug, name, variant = "icon", className = "" }: { slug: string; name: string; variant?: "icon" | "full"; className?: string }) {
  const { has, toggle, slugs } = useShortlist();
  const { setDrawer } = useGarage();
  const on = has(slug);
  const click = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    toggle(slug);
    if (!on && variant === "full" && slugs.length === 0) setDrawer(true);
  };
  if (variant === "full")
    return (
      <button onClick={click} aria-pressed={on}
        className={`inline-flex h-14 items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition active:scale-[0.98] ${on ? "bg-accent text-accent-fg" : "bg-fg text-bg hover:bg-accent"} ${className}`}>
        {on ? <><CheckIcon size={18} /> In your garage</> : <><PlusIcon size={18} /> Add to garage</>}
      </button>
    );
  return (
    <button onClick={click} aria-pressed={on} aria-label={on ? `Remove ${name} from your garage` : `Add ${name} to your garage`}
      className={`grid h-10 w-10 place-items-center rounded-full shadow-sm transition active:scale-90 ${on ? "bg-accent text-accent-fg" : "bg-white/95 text-fg hover:bg-fg hover:text-bg"} ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={on ? "on" : "off"} initial={{ scale: 0.4, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.4 }} transition={{ duration: 0.18 }}>
          {on ? <CheckIcon size={18} /> : <PlusIcon size={18} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
