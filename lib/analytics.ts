/*
 * Analytics: Google Analytics 4, on only when NEXT_PUBLIC_GA_ID is set (a "G-…" measurement ID from the
 * showroom's own Google account). Without it nothing loads and track() does nothing.
 *
 * Events (mark the first four as key events in GA4 to count them as enquiries):
 *   whatsapp_click     any WhatsApp link: "Check availability", the chat's handover, the footer…
 *   call_click         any phone link
 *   sell_request       the Sell your car form was sent
 *   directions_click   a Google Maps link
 *   chat_open, chat_message, search
 * Each carries page_type (home, list, car, sell, compare, visit, other), car (the car page's slug, if any),
 * placement (header, footer, chat, or page) and link_text. Never names, phone numbers or anything typed
 * into a form.
 */
const id = process.env.NEXT_PUBLIC_GA_ID?.trim();
export const GA_ID = id && /^G-[A-Z0-9]+$/.test(id) ? id : undefined;

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] }
}

export function pageType(path: string) {
  if (path === "/" || /^\/(home-\d|night|garage|feed)\/?$/.test(path)) return "home";
  if (/^\/(buy|night\/cars|garage\/cars|feed\/cars)\/[^/]+\/?$/.test(path)) return "car";
  if (/^\/(buy|night\/cars|garage\/cars|feed\/cars)\/?$/.test(path)) return "list";
  const m = path.match(/\/(sell|compare|visit)\/?$/);
  return m ? m[1] : "other";
}

const carSlug = (path: string) => (pageType(path) === "car" ? path.replace(/\/$/, "").split("/").pop() : undefined);

/** Send an event, with where it happened. Does nothing when analytics is off. */
export function track(name: string, params: Record<string, string | number | undefined> = {}) {
  if (typeof window === "undefined" || !window.gtag) return;
  const path = window.location.pathname;
  window.gtag("event", name, { page_type: pageType(path), car: carSlug(path), ...params });
}
