"use client";

import { useState } from "react";
import { MailIcon, PhoneIcon, PlusIcon, StarIcon, TrashIcon, WhatsAppIcon } from "@/components/shared/icons";
import { type AdminState, DRIVE_STATUS, ENQ_STATUS, SELL_STATUS, fmtDate, useAdmin } from "@/lib/admin-data";
import { useToast } from "./shell";
import { Empty, Field, PageHead, StatusSelect, Tabs, Toggle, btnLine, btnRed, card, inr, input } from "./ui";

const digits = (p: string) => p.replace(/\D/g, "");
function Contact({ phone, email }: { phone: string; email?: string }) {
  const b = "grid h-8 w-8 place-items-center rounded-lg text-[#6b6b73] transition hover:bg-[#f1f1f3] hover:text-[#0b0b0c]";
  return (
    <span className="flex gap-0.5">
      <a href={`tel:+${digits(phone)}`} aria-label="Call" className={b}><PhoneIcon size={15} /></a>
      <a href={`https://wa.me/${digits(phone)}`} target="_blank" rel="noopener" aria-label="WhatsApp" className={b}><WhatsAppIcon size={15} /></a>
      {email && <a href={`mailto:${email}`} aria-label="Email" className={b}><MailIcon size={15} /></a>}
    </span>
  );
}

function useList<K extends "drives" | "sells" | "enquiries">(key: K) {
  const { state, update } = useAdmin();
  const toast = useToast();
  type Item = AdminState[K][number];
  const set = (id: string, patch: Partial<Item>) => update((s) => ({ ...s, [key]: (s[key] as Item[]).map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const remove = (id: string) => { update((s) => ({ ...s, [key]: (s[key] as Item[]).filter((x) => x.id !== id) })); toast("Deleted"); };
  return { state, set, remove, toast };
}

// ---------------------------------------------------------------- test drives

export function TestDrives() {
  const { state, set, remove, toast } = useList("drives");
  const [tab, setTab] = useState<"All" | (typeof DRIVE_STATUS)[number]>("All");
  if (!state) return null;
  const list = state.drives.filter((d) => tab === "All" || d.status === tab);
  return (
    <>
      <PageHead title="Test drive requests" sub="Booked from a car page. Change the status as you go." />
      <Tabs value={tab} options={["All", ...DRIVE_STATUS] as const} onChange={setTab} />
      {list.length ? (
        <div className={`${card} mt-4 overflow-x-auto`}>
          <table className="w-full min-w-[860px] text-left text-[14px]">
            <thead className="border-b border-[#e6e6e9] text-[12px] font-semibold text-[#6b6b73]">
              <tr><th className="px-4 py-3">Customer</th><th className="px-3">Vehicle</th><th className="px-3">Preferred</th><th className="px-3">Submitted</th><th className="px-3">Status</th><th className="px-4 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.id} className="border-b border-[#f0f0f2] last:border-0">
                  <td className="px-4 py-3"><p className="font-semibold">{d.name}</p><p className="text-[12px] text-[#8a8a92]">{d.phone} · {d.email}</p></td>
                  <td className="max-w-[260px] px-3"><p className="truncate">{d.vehicle}</p></td>
                  <td className="px-3 text-[13px]">{fmtDate(d.preferred)}</td>
                  <td className="px-3 text-[13px] text-[#6b6b73]">{fmtDate(d.submitted)}</td>
                  <td className="px-3"><StatusSelect label={`Status for ${d.name}`} value={d.status} options={DRIVE_STATUS} onChange={(s) => { set(d.id, { status: s }); toast(`${d.name}: ${s}`); }} /></td>
                  <td className="px-4"><span className="flex justify-end"><Contact phone={d.phone} email={d.email} />
                    <button onClick={() => remove(d.id)} aria-label="Delete" className="grid h-8 w-8 place-items-center rounded-lg text-[#6b6b73] hover:bg-[#fdecec] hover:text-[#b4232a]"><TrashIcon size={15} /></button></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="mt-4"><Empty>No requests.</Empty></div>}
    </>
  );
}

// ---------------------------------------------------------------- sell leads

export function SellLeads() {
  const { state, set, remove, toast } = useList("sells");
  const [tab, setTab] = useState<"All" | (typeof SELL_STATUS)[number]>("All");
  if (!state) return null;
  const list = state.sells.filter((d) => tab === "All" || d.status === tab);
  return (
    <>
      <PageHead title="Sell-your-car submissions" sub="Quotes asked for on the Sell page." />
      <Tabs value={tab} options={["All", ...SELL_STATUS] as const} onChange={setTab} />
      <div className="mt-4 grid gap-3">
        {list.length ? list.map((d) => (
          <article key={d.id} className={`${card} flex flex-col gap-4 p-4 md:flex-row md:items-center md:p-5`}>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold">{d.car}</p>
              <p className="mt-1 text-[13px] text-[#6b6b73]">{d.km.toLocaleString("en-IN")} km · {d.fuel} · {d.transmission} · {d.owner} owner · Condition: {d.condition}</p>
              <p className="mt-2 text-[13px]"><span className="font-semibold">{d.name}</span> <span className="text-[#8a8a92]">· {d.phone} · {fmtDate(d.submitted)}</span></p>
            </div>
            <div className="flex items-center gap-4 md:flex-col md:items-end md:gap-2">
              <p className="text-[13px] text-[#6b6b73]">Expects <span className="text-[17px] font-extrabold text-[#0b0b0c]">{inr(d.expected)}</span></p>
              <div className="ml-auto flex items-center gap-1 md:ml-0">
                <StatusSelect label={`Status for ${d.name}`} value={d.status} options={SELL_STATUS} onChange={(s) => { set(d.id, { status: s }); toast(`${d.name}: ${s}`); }} />
                <Contact phone={d.phone} />
                <button onClick={() => remove(d.id)} aria-label="Delete" className="grid h-8 w-8 place-items-center rounded-lg text-[#6b6b73] hover:bg-[#fdecec] hover:text-[#b4232a]"><TrashIcon size={15} /></button>
              </div>
            </div>
          </article>
        )) : <Empty>No submissions.</Empty>}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- enquiries

export function Enquiries() {
  const { state, set, remove, toast } = useList("enquiries");
  const [tab, setTab] = useState<"All" | (typeof ENQ_STATUS)[number]>("All");
  if (!state) return null;
  const list = state.enquiries.filter((d) => tab === "All" || d.status === tab);
  const SRC = { Website: "bg-[#eef0f3] text-[#3a3a40]", WhatsApp: "bg-[#e8f6ee] text-[#167a3d]", "AI assistant": "bg-[#fdecec] text-[#b4232a]" };
  return (
    <>
      <PageHead title="Customer enquiries" sub="Questions from the website, WhatsApp, and chats the AI assistant handed over." />
      <Tabs value={tab} options={["All", ...ENQ_STATUS] as const} onChange={setTab} />
      <div className="mt-4 grid gap-3">
        {list.length ? list.map((d) => (
          <article key={d.id} className={`${card} p-4 md:p-5`}>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[15px] font-bold">{d.name}</p>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${SRC[d.source]}`}>{d.source}</span>
              <span className="text-[12px] text-[#8a8a92]">{fmtDate(d.submitted)}</span>
              <span className="ml-auto flex items-center gap-1">
                <StatusSelect label={`Status for ${d.name}`} value={d.status} options={ENQ_STATUS} onChange={(s) => { set(d.id, { status: s }); toast(`${d.name}: ${s}`); }} />
                <Contact phone={d.phone} />
                <button onClick={() => remove(d.id)} aria-label="Delete" className="grid h-8 w-8 place-items-center rounded-lg text-[#6b6b73] hover:bg-[#fdecec] hover:text-[#b4232a]"><TrashIcon size={15} /></button>
              </span>
            </div>
            {d.vehicle && <p className="mt-1 text-[13px] font-medium text-[#6b6b73]">{d.vehicle}</p>}
            <p className="mt-2 text-[14px] leading-relaxed">{d.message}</p>
          </article>
        )) : <Empty>No enquiries.</Empty>}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- reviews

export function Reviews() {
  const { state, update } = useAdmin();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", car: "", text: "" });
  if (!state) return null;
  const set = (id: string, patch: Partial<AdminState["reviews"][number]>) => update((s) => ({ ...s, reviews: s.reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  return (
    <>
      <PageHead title="Customer reviews" sub="Published reviews show on the website; featured ones lead the reviews section.">
        <button onClick={() => setAdding(!adding)} className={btnRed}><PlusIcon size={16} />Add review</button>
      </PageHead>
      {adding && (
        <form className={`${card} mb-4 grid gap-4 p-5 sm:grid-cols-2`} onSubmit={(e) => {
          e.preventDefault();
          if (!form.name || !form.text) return;
          update((s) => ({ ...s, reviews: [{ id: `rv${Date.now()}`, ...form, rating: 5, published: true, featured: false }, ...s.reviews] }));
          setForm({ name: "", car: "", text: "" }); setAdding(false); toast("Review added");
        }}>
          <Field label="Name">{(id) => <input id={id} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} />}</Field>
          <Field label="Car bought (optional)">{(id) => <input id={id} value={form.car} onChange={(e) => setForm({ ...form, car: e.target.value })} className={input} />}</Field>
          <Field label="Review" className="sm:col-span-2">{(id) => <textarea id={id} rows={3} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} className={`${input} h-auto py-3`} />}</Field>
          <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setAdding(false)} className={btnLine}>Cancel</button><button className={btnRed}>Add</button></div>
        </form>
      )}
      <div className="grid gap-3">
        {state.reviews.map((r) => (
          <article key={r.id} className={`${card} flex flex-col gap-4 p-4 md:flex-row md:p-5`}>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-[15px] font-bold">{r.name}</p>
                <span className="flex text-[#d42a2f]">{Array.from({ length: r.rating }, (_, i) => <StarIcon key={i} size={13} />)}</span>
              </div>
              {r.car && <p className="text-[12px] text-[#8a8a92]">{r.car}</p>}
              <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-[#3a3a40]">{r.text}</p>
            </div>
            <div className="flex shrink-0 items-center gap-5 md:flex-col md:items-end md:gap-3">
              <label className="flex items-center gap-2 text-[13px] font-medium">Published <Toggle on={r.published} onChange={(v) => set(r.id, { published: v })} label={`Publish review by ${r.name}`} /></label>
              <label className="flex items-center gap-2 text-[13px] font-medium">Featured <Toggle on={r.featured} onChange={(v) => set(r.id, { featured: v })} label={`Feature review by ${r.name}`} /></label>
              <button onClick={() => { update((s) => ({ ...s, reviews: s.reviews.filter((x) => x.id !== r.id) })); toast("Deleted"); }} className="ml-auto flex items-center gap-1 text-[13px] font-semibold text-[#b4232a] md:ml-0"><TrashIcon size={14} />Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
