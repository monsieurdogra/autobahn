"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CompareIcon } from "@/components/shared/icons";
import type { Car } from "@/lib/cars";
import { compareHref } from "@/lib/links";
import { CarPicker } from "./picker";

/** "Compare with another model": pick a second car, land on the side-by-side. */
export function CompareWith({ car, className = "" }: { car: Car; className?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className={`inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-[14px] font-semibold transition hover:border-fg ${className}`}>
        <CompareIcon size={16} /> Compare with another model
      </button>
      <CarPicker open={open} onClose={() => setOpen(false)} exclude={[car.slug]} title={`Compare with the ${car.model}`}
        onPick={(c) => router.push(compareHref([car.slug, c.slug]))} />
    </>
  );
}
