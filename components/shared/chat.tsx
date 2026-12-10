"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { type Answer, type ChatMsg, GREETING, SUGGESTIONS, carsOf, local } from "@/lib/assistant";
import { lakh } from "@/lib/brands";
import { waGeneral } from "@/lib/site";
import { CarImage } from "./car-bits";
import { ArrowRight, WhatsAppIcon, XIcon } from "./icons";
import { track } from "@/lib/analytics";

type Line = ChatMsg & { a?: Answer };

function ChatIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.6" />
    </svg>
  );
}

/**
 * Floating chat: answers about stock, prices, finance, timings and the showroom, and hands over to WhatsApp
 * when it can't help. Tries the hosted model at /api/chat; if that isn't there (static preview, no key),
 * the built-in responder answers instead, so the chat always works.
 */
export function ChatWidget({ carBase = "/buy" }: { carBase?: string }) {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([{ role: "assistant", content: GREETING }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const api = useRef<boolean | null>(null); // null: not tried yet
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }); }, [lines, busy]);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 250); }, [open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  async function send(q: string) {
    q = q.trim();
    if (!q || busy) return;
    track("chat_message");
    const history: Line[] = [...lines, { role: "user", content: q }];
    setLines(history);
    setText("");
    setBusy(true);
    let a: Answer | null = null;
    // the local responder is instant and certain for car searches; the model gets everything else
    const quick = local(q);
    if (api.current !== false && (quick.handoff || !quick.cars)) {
      try {
        const r = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history.slice(1).map(({ role, content }) => ({ role, content })) }) });
        if (r.ok) { a = await r.json(); api.current = true; } else api.current = false;
      } catch { api.current = false; }
    }
    a ??= quick;
    await new Promise((res) => setTimeout(res, 350)); // a beat, so it reads like a reply
    setLines((l) => [...l, { role: "assistant", content: a.reply, a }]);
    setBusy(false);
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-label="Chat with Autobahn Cars"
            initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98 }} transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            className="chat-panel fixed inset-x-0 bottom-0 z-[80] flex h-[min(620px,88svh)] flex-col overflow-hidden rounded-t-[22px] border border-line bg-bg text-fg shadow-[0_30px_80px_-20px_rgba(0,0,0,.5)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[390px] sm:rounded-[22px]">
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-accent-fg"><ChatIcon size={19} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold leading-tight">Autobahn assistant</p>
                <p className="flex items-center gap-1.5 text-[12px] text-muted"><span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />Replies instantly</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-fg"><XIcon size={16} /></button>
            </div>

            <div ref={list} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {lines.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                  <p className={`max-w-[85%] whitespace-pre-line rounded-[18px] px-3.5 py-2.5 text-[14px] leading-relaxed ${m.role === "user" ? "rounded-br-md bg-accent text-accent-fg" : "rounded-bl-md bg-soft"}`}>{m.content}</p>
                  {!!m.a?.cars?.length && (
                    <div className="mt-2 grid gap-2">
                      {carsOf(m.a.cars).map((c) => (
                        <a key={c.slug} href={`${carBase}/${c.slug}/`} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-2 pr-3 transition hover:border-accent">
                          <CarImage car={c} className="h-14 w-20 shrink-0 rounded-xl" sizes="80px" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[14px] font-bold">{c.year} {c.name}</span>
                            <span className="block text-[12px] text-muted tnum">{c.km.toLocaleString("en-IN")} km · {c.fuel} · {c.transmission === "Automatic" ? "Auto" : "Manual"}</span>
                          </span>
                          <span className="text-[14px] font-extrabold tnum">{lakh(c.price)}</span>
                        </a>
                      ))}
                    </div>
                  )}
                  {m.a?.more && (
                    <a href={m.a.more.startsWith("/buy") && carBase !== "/buy" ? m.a.more.replace("/buy/", `${carBase}/`) : m.a.more} target={m.a.more.startsWith("http") ? "_blank" : undefined} rel="noopener"
                      className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-bold text-accent">
                      {m.a.more.startsWith("http") ? "Open in Maps" : m.a.more === "/sell/" ? "Get a quote" : "See all matches"} <ArrowRight size={14} />
                    </a>
                  )}
                  {m.a?.handoff && (
                    <a href={waGeneral()} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-2 rounded-full bg-wa px-3.5 py-2 text-[13px] font-bold text-white">
                      <WhatsAppIcon size={15} /> Continue on WhatsApp
                    </a>
                  )}
                </div>
              ))}
              {busy && (
                <p className="inline-flex gap-1 rounded-[18px] rounded-bl-md bg-soft px-4 py-3.5" aria-label="Typing">
                  {[0, 1, 2].map((d) => <span key={d} className="chat-dot h-1.5 w-1.5 rounded-full bg-muted" style={{ animationDelay: `${d * 0.15}s` }} />)}
                </p>
              )}
              {lines.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-line px-3 py-1.5 text-[13px] font-semibold transition hover:border-accent hover:text-accent">{s}</button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2 border-t border-line p-3 pb-[max(env(safe-area-inset-bottom),12px)]">
              <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about a car, price or finance" aria-label="Your message" maxLength={300}
                className="h-11 min-w-0 flex-1 rounded-full border border-line bg-card px-4 text-[16px] outline-none transition focus:border-fg sm:text-[14px]" />
              <button type="submit" disabled={!text.trim() || busy} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-accent-fg transition disabled:opacity-40"><ArrowRight size={18} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button onClick={() => { if (!open) track("chat_open"); setOpen(!open); }} aria-label={open ? "Close chat" : "Chat with us"} aria-expanded={open}
        className={`chat-fab fixed bottom-24 right-3 z-[45] grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-fg shadow-[0_14px_34px_-10px_rgba(0,0,0,.55)] transition hover:scale-105 md:bottom-6 md:right-6 ${open ? "pointer-events-none scale-75 opacity-0" : ""}`}>
        <ChatIcon />
      </button>
    </>
  );
}
