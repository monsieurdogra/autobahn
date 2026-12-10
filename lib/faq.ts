import raw from "../data/faqs.json";

/**
 * Questions at the bottom of the homes. Edited in the dashboard (FAQs) and pulled into data/faqs.json on each build.
 * The first four are placeholders written during the redesign; the showroom's team rewrites them in the dashboard.
 */
export type Faq = { id: string; q: string; a: string; order: number };
export const FAQS: Faq[] = [...(raw as Faq[])].sort((a, b) => a.order - b.order);
