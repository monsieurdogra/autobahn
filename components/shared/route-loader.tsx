"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "go" | "done";

/** A tyre: tread, sidewall, five-spoke rim. Rolls while the next page loads. */
function Tyre() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden>
      <circle cx="20" cy="20" r="18" fill="#111" />
      <circle cx="20" cy="20" r="18" fill="none" stroke="#2c2c2f" strokeWidth="3" strokeDasharray="2.4 2.2" />
      <circle cx="20" cy="20" r="11" fill="#d9d9dc" />
      <circle cx="20" cy="20" r="9.2" fill="#8a8a90" />
      {[0, 72, 144, 216, 288].map((a) => (
        <rect key={a} x="18.9" y="11.6" width="2.2" height="8.4" rx="1.1" fill="#e9e9ec" transform={`rotate(${a} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="2.6" fill="var(--accent, #e1262d)" />
    </svg>
  );
}

/**
 * Between pages: a thin accent line runs across the top with a tyre rolling at its tip,
 * and finishes when the new page arrives. Starts on any internal link click, including
 * full page loads; a quick page still shows a short, complete roll.
 */
export function RouteLoader() {
  const path = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const started = useRef(0);
  const from = useRef(path);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      from.current = location.pathname;
      started.current = Date.now();
      setPhase("go");
    };
    // capture phase: Next's <Link> cancels the native click before a bubbling listener would see it
    document.addEventListener("click", click, true);
    // back/forward from the browser cache: don't leave the bar hanging
    const show = () => setPhase("idle");
    window.addEventListener("pageshow", show);
    return () => { document.removeEventListener("click", click, true); window.removeEventListener("pageshow", show); };
  }, []);

  useEffect(() => {
    if (phase !== "go" || path === from.current) return;
    const t = setTimeout(() => setPhase("done"), Math.max(0, 520 - (Date.now() - started.current)));
    return () => clearTimeout(t);
  }, [path, phase]);

  // the finish: line runs off the edge, fades, then unmounts
  useEffect(() => {
    if (phase !== "done") return;
    const t = setTimeout(() => setPhase("idle"), 700);
    return () => clearTimeout(t);
  }, [phase]);

  // never get stuck if a navigation is cancelled
  useEffect(() => {
    if (phase !== "go") return;
    const t = setTimeout(() => setPhase("idle"), 8000);
    return () => clearTimeout(t);
  }, [phase]);

  const [run, setRun] = useState(false);
  useEffect(() => {
    if (phase !== "go") return setRun(false);
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setRun(true)));
    return () => cancelAnimationFrame(r);
  }, [phase]);

  if (phase === "idle") return null;
  return (
    <div className={`route-loader ${phase} ${run ? "run" : ""}`} role="progressbar" aria-label="Loading page">
      <div className="route-line">
        <span className="route-tyre"><Tyre /></span>
      </div>
    </div>
  );
}
