"use client";

import Link from "next/link";
import { useBackHref } from "@/lib/hooks";
import { ArrowLeft } from "./icons";

/** "Back to results": returns to the exact filtered list the buyer came from. */
export function BackLink({ dir, fallback, className = "", label = "Back to results" }: { dir: string; fallback: string; className?: string; label?: string }) {
  const href = useBackHref(dir, fallback);
  return (
    <Link href={href} className={`inline-flex items-center gap-2 text-sm text-muted transition hover:text-fg ${className}`}>
      <ArrowLeft size={16} /> {href === fallback ? "All cars" : label}
    </Link>
  );
}
