"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { GA_ID, track } from "@/lib/analytics";

const LINKS: [RegExp, string][] = [
  [/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, "whatsapp_click"],
  [/^tel:/, "call_click"],
  [/^https:\/\/(maps\.app\.goo\.gl|(www\.)?google\.[a-z.]+\/maps)/, "directions_click"],
];

/**
 * Loads Google Analytics (when NEXT_PUBLIC_GA_ID is set) and counts taps on WhatsApp, phone and map links
 * anywhere on the page. The admin screens are never tracked.
 */
export function Analytics() {
  const path = usePathname();
  const admin = path.startsWith("/admin");

  // GA keeps running after a move to the admin within the same visit: switch it off there.
  useEffect(() => {
    if (GA_ID) (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = admin;
  }, [admin]);

  useEffect(() => {
    if (!GA_ID) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const hit = LINKS.find(([re]) => re.test(a.href));
      if (!hit) return;
      const text = (a.textContent || a.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 60);
      const placement = a.closest('[aria-label="Chat with Autobahn Cars"]') ? "chat" : a.closest("header") ? "header" : a.closest("footer") ? "footer" : "page";
      track(hit[1], { link_text: text, placement });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!GA_ID || admin) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
