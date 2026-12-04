"use client";

import { useEffect, useState } from "react";

/** Show the first `step` items, then more on request. Resets when the list changes. */
export function usePaged<T>(items: T[], step = 24) {
  const [n, setN] = useState(step);
  useEffect(() => setN(step), [items, step]);
  return { visible: items.slice(0, n), more: Math.max(0, items.length - n), showMore: () => setN((x) => x + step * 2) };
}

export function ShowMore({ more, onClick, className = "" }: { more: number; onClick: () => void; className?: string }) {
  if (!more) return null;
  return (
    <div className="mt-14 flex justify-center">
      <button onClick={onClick} className={`rounded-ui border border-line px-6 py-3 text-sm transition hover:border-fg ${className}`}>
        Show {Math.min(more, 48)} more <span className="text-muted tnum">· {more} left</span>
      </button>
    </div>
  );
}
