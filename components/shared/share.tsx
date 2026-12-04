"use client";

import { useState } from "react";

/** Native share sheet on phones (WhatsApp, Messages…), copy-link fallback on desktop. */
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.origin + path;
    if (navigator.share) {
      try { await navigator.share({ title, text: `${title} at Autobahn Cars`, url }); } catch { /* dismissed */ }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button onClick={share} className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-card">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
      </svg>
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
