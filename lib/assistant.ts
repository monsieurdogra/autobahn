import { type Car, cars, formatKm, formatPrice, getCar } from "./cars";
import { FAQS } from "./faq";
import { buyHref } from "./links";
import { parseSearch } from "./parse-search";
import { filterCars, type Filters } from "./query";
import { SITE } from "./site";

/**
 * The website assistant. Two brains with one shape of answer:
 *  - local(): instant, free, no network. Reads the question for car filters (the same parser as the search box)
 *    and a handful of topics (finance, insurance, timings, location, selling, test drives).
 *  - the API route sends the same facts to a cheap hosted model (DeepSeek or Qwen, OpenAI-compatible)
 *    for questions the local one can't place. If no key is set, the site quietly stays on local().
 */
export type ChatMsg = { role: "user" | "assistant"; content: string };
export type Answer = { reply: string; cars?: string[]; more?: string; handoff?: boolean };

export const GREETING = "Hi! I can help you find a car, check prices, or answer questions about finance, exchange and visiting the showroom. What are you looking for?";
export const ESCALATE = "Let me connect you with an Autobahn advisor on WhatsApp for a more detailed answer.";
export const SUGGESTIONS = ["Cars under ₹10 lakh", "Automatic SUVs", "Do you help with loans?", "Showroom timings"];

/** The FAQ answer on a topic. FAQs are edited in the dashboard, so match on words, and hand over if none fits. */
const faq = (words: RegExp): Answer => {
  const f = FAQS.find((x) => words.test(x.q));
  return f ? { reply: f.a } : { reply: ESCALATE, handoff: true };
};

const TOPICS: [RegExp, () => Answer][] = [
  [/^(thanks|thank you|thx|ty|ok(ay)?|cool|great|nice|got it|perfect|bye|goodbye)\b[\s!.]*$/i, () => ({ reply: "Happy to help. Anything else you want to know about our cars?" })],
  [/\b(negotia\w*|discount|best price|final price|lowest price|reduce|bargain|offer)\b/i, () => ({ reply: "For the best price on a particular car, message us on WhatsApp and an advisor will talk it through with you.", handoff: true })],
  [/\b(loan|finance|financ|emi|instal|down ?payment|interest)\w*/i, () => faq(/loan|financ/i)],
  [/\binsur\w*/i, () => faq(/insur/i)],
  [/\b(trade|exchange|part.?ex)\w*/i, () => faq(/trade|exchange/i)],
  [/\b(sell|selling|quote|valuation|value my)\b/i, () => ({ reply: "We buy cars too. Share the make, model, year and kilometres on the Sell page and we'll come back with a fair offer. We handle the paperwork and pickup.", more: "/sell/" })],
  [/\b(test ?drive|drive it|try)\b/i, () => ({ reply: `Book a test drive any day, ${SITE.hours}. Tell us which car on WhatsApp and we'll have it ready when you arrive.`, handoff: true })],
  [/\b(time|timings?|hours?|open|opening|clos(e|ing)|when)\b/i, () => ({ reply: `We're open ${SITE.hours}.` })],
  [/\b(where|address|location|located|direction|map|reach)\b/i, () => ({ reply: `We're at ${SITE.address}.`, more: SITE.maps })],
  [/\b(process|how (does|do) (it|i|buying)|steps|documents?|rc|transfer|paperwork)\b/i, () => faq(/how does buying|process|how do i buy/i)],
  [/\b(phone|call|number|contact|whats ?app|talk|human|person|advisor)\b/i, () => ({ reply: `Call us on ${SITE.phone}, or tap WhatsApp below and an advisor will reply.`, handoff: true })],
  [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i, () => ({ reply: GREETING })],
];

const hasFilters = (f: Filters) => Object.keys(f).some((k) => k !== "sort");

/** Answer without any model: car search first, then the known topics, else hand over to WhatsApp. */
export function local(text: string): Answer {
  const { filters } = parseSearch(text);
  const topic = TOPICS.find(([re]) => re.test(text));
  const onlyWords = Object.keys(filters).every((k) => k === "q" || k === "sort");
  if (hasFilters(filters) && !(topic && onlyWords)) {
    const found = filterCars(filters);
    if (!found.length && onlyWords) return topic ? topic[1]() : { reply: `I'm not sure about that one. ${ESCALATE}`, handoff: true };
    if (!found.length) return { reply: "Nothing in stock matches that right now. Tell us what you want on WhatsApp and we'll let you know when something comes in.", handoff: true };
    return { reply: found.length === 1 ? "This one matches:" : "Here are some that match:", cars: found.slice(0, 4).map((c) => c.slug), more: found.length > 4 ? buyHref(filters) : undefined };
  }
  if (topic) return topic[1]();
  // "which is cheapest", "newest cars": an order with no filter still answers with cars
  if (filters.sort) {
    const found = filterCars(filters);
    if (found.length) return { reply: "Here's what's at the top of the list:", cars: found.slice(0, 4).map((c) => c.slug), more: buyHref(filters) };
  }
  return { reply: `I'm not sure about that one. ${ESCALATE}`, handoff: true };
}

/** Everything the hosted model needs, as one stable prompt (identical on every call, so the provider caches it). */
export function systemPrompt() {
  const stock = cars
    .map((c) => `${c.slug} | ${c.year} ${c.name} ${c.variant} | ${formatPrice(c.price)} | ${formatKm(c.km)} | ${c.fuel} | ${c.transmission} | ${c.body} | ${c.seats} seats | owner ${c.owners}${c.status === "reserved" ? " | RESERVED" : ""}`)
    .join("\n");
  return `You are the website assistant for ${SITE.name}, a pre-owned car showroom in ${SITE.addressShort}, India.
Be brief, warm and plain: one to three short sentences. Prices are in Indian rupees, written like ₹9.75 L. Never invent cars, prices, offers or policies.
Only recommend cars from the stock list. If you are unsure, or the visitor wants to negotiate, book, or talk to a person, set "handoff": true and say: "${ESCALATE}"

Showroom: ${SITE.address}. Open ${SITE.hours}. Phone ${SITE.phone}.
${FAQS.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n")}

Stock (slug | car | price | km | fuel | gearbox | body | seats | ownership):
${stock}

Reply with JSON only: {"reply": string, "cars": [up to 4 slugs from the stock list], "handoff": boolean}`;
}

/** Keep the model's answer honest: only real slugs, a sane length. */
export function clean(a: Partial<Answer>): Answer {
  const list = (a.cars ?? []).filter((s): s is string => typeof s === "string" && !!getCar(s)).slice(0, 4);
  return { reply: String(a.reply ?? "").slice(0, 600) || ESCALATE, cars: list.length ? list : undefined, handoff: !!a.handoff };
}

export const carsOf = (slugs?: string[]) => (slugs ?? []).map(getCar).filter(Boolean) as Car[];

/** One call to an OpenAI-compatible endpoint. Works the same from a Vercel route or a Cloudflare Pages Function. */
export async function askModel(history: ChatMsg[], env: { key?: string; base?: string; model?: string }): Promise<Answer | null> {
  if (!env.key) return null;
  const base = (env.base || "https://api.deepseek.com").replace(/\/$/, "");
  const messages = history.slice(-10).map((m) => ({ role: m.role, content: String(m.content).slice(0, 500) }));
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${env.key}` },
    body: JSON.stringify({
      model: env.model || "deepseek-chat",
      messages: [{ role: "system", content: systemPrompt() }, ...messages],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 300,
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  try {
    return clean(JSON.parse(data.choices?.[0]?.message?.content ?? "{}"));
  } catch {
    return null;
  }
}
