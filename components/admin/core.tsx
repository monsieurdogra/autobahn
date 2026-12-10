"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, CalendarIcon, CopyIcon, InboxIcon, PencilIcon, PlusIcon, SearchIcon, StarIcon, TagIcon, TrashIcon, UploadIcon, XIcon, BotIcon,
} from "@/components/shared/icons";
import CATALOG from "@/lib/car-catalog.json";
import { type Vehicle, type VehicleStatus, SESSION, VEHICLE_STATUS, fmtDate, useAdmin } from "@/lib/admin-data";
import { toWebp } from "@/lib/resize";
import { useToast } from "./shell";
import { Empty, Field, PageHead, StatusSelect, Tabs, btnLine, btnRed, card, inr, input } from "./ui";

// ---------------------------------------------------------------- sign in

export function SignIn() {
  const router = useRouter();
  const { meta } = useAdmin();
  useEffect(() => { if (meta.mode === "live") router.replace("/admin/dashboard/"); }, [meta.mode, router]);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const demo = meta.mode === "demo";
  if (meta.mode === "loading" || meta.mode === "live") return <main className="min-h-screen bg-[#0b0b0c]" />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email) || !pw) return setErr("Enter your email and password.");
    if (demo) {
      if (pw.length < 4) return setErr("Demo: any password of four or more characters.");
      sessionStorage.setItem(SESSION, email);
      return router.push("/admin/dashboard/");
    }
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password: pw }) });
      if (r.ok) { location.replace("/admin/dashboard/"); return; }
      setErr((await r.json().catch(() => null))?.error ?? "Couldn't sign in. Try again.");
    } catch {
      setErr("Couldn't reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  const field = "h-12 w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 text-[15px] text-white outline-none transition placeholder:text-white/30 focus:border-white/45 focus:bg-white/[0.07]";
  return (
    <main className="grid min-h-screen bg-[#0b0b0c] text-white lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/stock/m4-1400.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_55%,#0b0b0c),linear-gradient(0deg,rgba(0,0,0,.75),transparent_45%)]" />
        <p className="absolute bottom-12 left-12 max-w-sm text-[22px] font-bold leading-snug">Stock, leads, reviews and the website, in one place.</p>
      </div>
      <div className="grid place-items-center px-6 py-16">
        <form onSubmit={submit} className="w-full max-w-[380px]" noValidate>
          <span className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-160.webp" alt="" width={160} height={160} className="h-12 w-12 rounded-[3px]" />
            <span className="flex flex-col">
              <span className="text-[22px] font-bold leading-none tracking-[-0.02em]">autobahn</span>
              <span className="mt-1.5 border-t border-[#7a1a1c] pt-1.5 text-[10px] font-semibold uppercase leading-none tracking-[0.28em] text-[#b3262b]">Cars &amp; Wheels</span>
            </span>
          </span>
          <h1 className="mt-12 text-[32px] font-extrabold tracking-[-0.02em]">Sign in</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-white/55">
            {demo ? "Demo (no backend): any email and a password of four or more characters." : "Dashboard for the Autobahn team."}
          </p>
          <div className="mt-8 grid gap-4">
            <label className="grid gap-2 text-[13px] font-medium text-white/70">Email
              <input type="email" autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} className={field} placeholder="you@example.com" />
            </label>
            <label className="grid gap-2 text-[13px] font-medium text-white/70">Password
              <input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className={field} />
            </label>
            {err && <p role="alert" className="rounded-lg bg-[#d42a2f]/15 px-3 py-2.5 text-[13px] font-medium text-[#ff8a8d]">{err}</p>}
            <button disabled={busy} className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#d42a2f] text-[15px] font-semibold transition hover:bg-[#bd2328] disabled:opacity-60">
              {busy ? "Signing in…" : <>Sign in <ArrowRight size={16} /></>}
            </button>
          </div>
          {!demo && <p className="mt-6 text-[13px] leading-relaxed text-white/45">Forgot your password? Ask an admin to reset it in Settings → Staff.</p>}
          <Link href="/" className="mt-10 inline-flex items-center gap-1.5 text-[13px] text-white/45 transition hover:text-white"><ArrowLeft size={14} /> autobahncars.in</Link>
        </form>
      </div>
    </main>
  );
}

// ---------------------------------------------------------------- dashboard

export function Dashboard() {
  const { state } = useAdmin();
  if (!state) return null;
  const v = state.vehicles;
  const by = (s: VehicleStatus) => v.filter((x) => x.status === s).length;
  const stock = [
    { label: "Total vehicles", n: v.length }, { label: "Available", n: by("Available") }, { label: "Reserved", n: by("Reserved") },
    { label: "Sold", n: by("Sold") }, { label: "Coming soon", n: by("Coming soon") },
  ];
  const leads = [
    { label: "New test drives", n: state.drives.filter((d) => d.status === "New").length, href: "/admin/test-drives/", icon: CalendarIcon },
    { label: "Sell-your-car leads", n: state.sells.filter((d) => d.status === "New").length, href: "/admin/sell-leads/", icon: TagIcon },
    { label: "Customer enquiries", n: state.enquiries.filter((d) => d.status === "New").length, href: "/admin/enquiries/", icon: InboxIcon },
    { label: "From the AI assistant", n: state.enquiries.filter((d) => d.source === "AI assistant").length, href: "/admin/enquiries/", icon: BotIcon },
  ];
  const activity = [
    ...state.drives.map((d) => ({ who: d.name, what: d.vehicle, kind: "Test drive", at: d.submitted })),
    ...state.sells.map((d) => ({ who: d.name, what: d.car, kind: "Sell lead", at: d.submitted })),
    ...state.enquiries.map((d) => ({ who: d.name, what: d.vehicle ?? d.message, kind: "Enquiry", at: d.submitted })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  const review = v.filter((x) => x.needsReview);

  return (
    <>
      <PageHead title="Dashboard" sub="Stock, new leads and anything waiting on you." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stock.map((s) => (
          <div key={s.label} className={`${card} p-4 md:p-5`}>
            <p className="text-[13px] font-medium text-[#6b6b73]">{s.label}</p>
            <p className="mt-2 text-[30px] font-extrabold leading-none tracking-[-0.02em]">{s.n}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {leads.map((s) => (
          <Link key={s.label} href={s.href} className={`${card} group p-4 transition hover:border-[#d42a2f] md:p-5`}>
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#fdecec] text-[#d42a2f]"><s.icon size={18} /></span>
            <p className="mt-4 text-[13px] font-medium text-[#6b6b73]">{s.label}</p>
            <p className="mt-1 flex items-end justify-between text-[28px] font-extrabold leading-none">{s.n}<ArrowRight size={16} className="mb-1 text-[#9b9ba3] transition group-hover:translate-x-1 group-hover:text-[#d42a2f]" /></p>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className={`${card} min-w-0`}>
          <h2 className="border-b border-[#e6e6e9] px-5 py-4 text-[16px] font-bold">Recent activity</h2>
          <ul>
            {activity.map((a, i) => (
              <li key={i} className="flex items-center gap-4 border-b border-[#f0f0f2] px-5 py-3.5 last:border-0">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f1f1f3] text-[13px] font-bold">{a.who.split(" ").map((w) => w[0]).join("")}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold">{a.who}</span>
                  <span className="block truncate text-[13px] text-[#6b6b73]">{a.what}</span>
                </span>
                <span className="text-right">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#d42a2f]">{a.kind}</span>
                  <span className="block text-[12px] text-[#8a8a92]">{fmtDate(a.at)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className={`${card} min-w-0`}>
          <h2 className="border-b border-[#e6e6e9] px-5 py-4 text-[16px] font-bold">Needs review</h2>
          {review.length ? (
            <ul>
              {review.map((x) => (
                <li key={x.id}>
                  <Link href={`/admin/inventory/edit/?id=${x.id}`} className="flex items-center gap-3 border-b border-[#f0f0f2] px-5 py-3 transition last:border-0 hover:bg-[#fafafb]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {x.photos[0] ? <img src={x.photos[0].replace(".webp", "-sm.webp")} alt="" className="h-10 w-14 rounded-md object-cover" /> : <span className="h-10 w-14 rounded-md bg-[#eee]" />}
                    <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{x.year} {x.brand} {x.model}</span>
                    <PencilIcon size={15} className="text-[#9b9ba3]" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="px-5 py-8 text-[14px] text-[#6b6b73]">Nothing waiting.</p>}
        </section>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- inventory

const TABS = ["All", "Needs review", ...VEHICLE_STATUS] as const;
type Tab = (typeof TABS)[number];

export function Inventory() {
  const { state, update } = useAdmin();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("All");
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("");
  const list = useMemo(() => {
    if (!state) return [];
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return state.vehicles.filter((v) =>
      (tab === "All" || (tab === "Needs review" ? v.needsReview : v.status === tab)) &&
      (!brand || v.brand === brand) &&
      words.every((w) => `${v.year} ${v.brand} ${v.model} ${v.variant}`.toLowerCase().includes(w)));
  }, [state, tab, q, brand]);
  if (!state) return null;
  const brands = [...new Set(state.vehicles.map((v) => v.brand))].sort();
  const counts = Object.fromEntries(TABS.map((t) => [t, t === "All" ? state.vehicles.length : t === "Needs review" ? state.vehicles.filter((v) => v.needsReview).length : state.vehicles.filter((v) => v.status === t).length])) as Record<Tab, number>;
  const set = (id: string, patch: Partial<Vehicle>) => update((s) => ({ ...s, vehicles: s.vehicles.map((v) => (v.id === id ? { ...v, ...patch } : v)) }));

  return (
    <>
      <PageHead title="Vehicles" sub="Everything on the website. Status and featured change here; open a car to edit the rest.">
        <Link href="/admin/import/" className={btnLine}><UploadIcon size={16} />Import CarTrade stock</Link>
        <Link href="/admin/inventory/edit/?id=new" className={btnRed}><PlusIcon size={16} />Add vehicle</Link>
      </PageHead>
      <Tabs value={tab} options={TABS} onChange={setTab} counts={counts} />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9b9ba3]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search brand, model or variant" aria-label="Search vehicles" className={`${input} pl-10`} />
        </div>
        <select value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Brand" className={`${input} sm:w-[200px]`}>
          <option value="">All brands</option>
          {brands.map((b) => <option key={b}>{b}</option>)}
        </select>
      </div>

      {list.length ? (
        <div className={`${card} mt-4 overflow-x-auto`}>
          <table className="w-full min-w-[880px] text-left text-[14px]">
            <thead className="border-b border-[#e6e6e9] text-[12px] font-semibold text-[#6b6b73]">
              <tr><th className="px-4 py-3">Vehicle</th><th className="px-3">Price</th><th className="px-3">Kilometres</th><th className="px-3">Status</th><th className="px-3 text-center">Featured</th><th className="px-4 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id} className="border-b border-[#f0f0f2] last:border-0 hover:bg-[#fafafb]">
                  <td className="px-4 py-2.5">
                    <Link href={`/admin/inventory/edit/?id=${v.id}`} className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {v.photos[0] ? <img src={v.photos[0].startsWith("/cars/") ? v.photos[0].replace(".webp", "-sm.webp") : v.photos[0]} alt="" loading="lazy" className="h-11 w-16 shrink-0 rounded-md object-cover" /> : <span className="h-11 w-16 shrink-0 rounded-md bg-[#eee]" />}
                      <span className="min-w-0">
                        <span className="block max-w-[260px] truncate font-semibold">{v.year} {v.brand} {v.model}</span>
                        <span className="block max-w-[260px] truncate text-[12px] text-[#8a8a92]">{v.variant}{v.needsReview && <span className="ml-2 font-bold text-[#b4232a]">Needs review</span>}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 font-bold tnum text-[#d42a2f]">{inr(v.price)}</td>
                  <td className="px-3 tnum">{v.km.toLocaleString("en-IN")} km</td>
                  <td className="px-3"><StatusSelect label={`Status of ${v.model}`} value={v.status} options={VEHICLE_STATUS} onChange={(s) => { set(v.id, { status: s }); toast(`${v.model}: ${s}`); }} /></td>
                  <td className="px-3 text-center">
                    <button onClick={() => set(v.id, { featured: !v.featured })} aria-pressed={v.featured} aria-label={`Feature ${v.model}`}
                      className={`grid h-8 w-8 place-items-center rounded-lg transition ${v.featured ? "bg-[#d42a2f] text-white" : "text-[#b5b5bc] hover:text-[#d42a2f]"}`}><StarIcon size={16} /></button>
                  </td>
                  <td className="px-4">
                    <div className="flex justify-end gap-1 text-[#6b6b73]">
                      <Link href={`/admin/inventory/edit/?id=${v.id}`} aria-label={`Edit ${v.model}`} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[#f1f1f3] hover:text-[#0b0b0c]"><PencilIcon size={16} /></Link>
                      <button aria-label={`Duplicate ${v.model}`} onClick={() => { update((s) => ({ ...s, vehicles: [{ ...v, id: carSlug(v, new Set(s.vehicles.map((x) => x.id))), status: "Coming soon", featured: false, addedAt: new Date().toISOString() }, ...s.vehicles] })); toast("Duplicated as Coming soon"); }}
                        className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[#f1f1f3] hover:text-[#0b0b0c]"><CopyIcon size={16} /></button>
                      <button aria-label={`Delete ${v.model}`} onClick={() => { if (confirm(`Delete the ${v.year} ${v.brand} ${v.model}?`)) { update((s) => ({ ...s, vehicles: s.vehicles.filter((x) => x.id !== v.id) })); toast("Deleted"); } }}
                        className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[#fdecec] hover:text-[#b4232a]"><TrashIcon size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="mt-4"><Empty>No vehicles here.</Empty></div>}
    </>
  );
}

// ---------------------------------------------------------------- edit vehicle

/** A car's web address, from its year, make, model and variant: /buy/2021-bmw-3-series-330i-m-sport/. Unique among `taken`. */
export function carSlug(v: Pick<Vehicle, "year" | "brand" | "model" | "variant">, taken: Set<string>) {
  const base = `${v.year} ${v.brand} ${v.model} ${v.variant}`.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
  let slug = base, n = 2;
  while (taken.has(slug)) slug = `${base}-${n++}`;
  return slug;
}

/** Brands and their models for the form (lib/car-catalog.json); "Other" lets staff type one that isn't listed. */
const MODELS: Record<string, string[]> = CATALOG.brands;
const BRANDS = Object.keys(MODELS).sort((a, b) => a.localeCompare(b));
const OTHER = "__other";

function BrandModel({ v, set, stock }: { v: Vehicle; set: (p: Partial<Vehicle>) => void; stock: Vehicle[] }) {
  const [otherBrand, setOtherBrand] = useState(false);
  const [otherModel, setOtherModel] = useState(false);
  const listedBrand = BRANDS.includes(v.brand);
  const typedBrand = otherBrand || (!!v.brand && !listedBrand);
  // the brand's models, plus any already in stock under that brand
  const models = [...new Set([...(MODELS[v.brand] ?? []), ...stock.filter((x) => x.brand === v.brand).map((x) => x.model)])].filter(Boolean).sort((a, b) => a.localeCompare(b));
  const typedModel = typedBrand || otherModel || (!!v.model && !models.includes(v.model));
  return (
    <>
      <Field label="Brand">{(fid) => (
        <>
          <select id={fid} value={typedBrand ? OTHER : v.brand} className={input}
            onChange={(e) => { const b = e.target.value; setOtherModel(false); if (b === OTHER) { setOtherBrand(true); set({ brand: "", model: "" }); } else { setOtherBrand(false); set({ brand: b, model: "" }); } }}>
            <option value="" disabled>Choose a brand</option>
            {BRANDS.map((b) => <option key={b}>{b}</option>)}
            <option value={OTHER}>Other (type it)</option>
          </select>
          {typedBrand && <input autoFocus={otherBrand} value={v.brand} onChange={(e) => set({ brand: e.target.value })} placeholder="Brand name" aria-label="Brand name" className={`${input} mt-2`} />}
        </>
      )}</Field>
      <Field label="Model">{(fid) => typedBrand ? (
        <input id={fid} value={v.model} onChange={(e) => set({ model: e.target.value })} placeholder="Model name" className={input} />
      ) : (
        <>
          <select id={fid} value={typedModel ? OTHER : v.model} disabled={!v.brand} className={`${input} disabled:bg-[#f5f5f6] disabled:text-[#9b9ba3]`}
            onChange={(e) => { const m = e.target.value; if (m === OTHER) { setOtherModel(true); set({ model: "" }); } else { setOtherModel(false); set({ model: m }); } }}>
            <option value="" disabled>{v.brand ? "Choose a model" : "Choose a brand first"}</option>
            {models.map((m) => <option key={m}>{m}</option>)}
            {v.brand && <option value={OTHER}>Other (type it)</option>}
          </select>
          {typedModel && <input autoFocus={otherModel} value={v.model} onChange={(e) => set({ model: e.target.value })} placeholder="Model name" aria-label="Model name" className={`${input} mt-2`} />}
        </>
      )}</Field>
    </>
  );
}

const blank = (): Vehicle => ({
  id: `new-${Date.now()}`, brand: "", model: "", variant: "", year: 2022, regYear: 2022, price: 0, km: 0, fuel: "Petrol", transmission: "Manual", body: "Sedan",
  seats: 5, owners: 1, colour: "", regState: "KA", status: "Coming soon", featured: false, needsReview: false,
  engine: "", power: "", torque: "", description: "", features: [], photos: [], addedAt: new Date().toISOString(),
});

export function EditVehicle() {
  const id = useSearchParams().get("id") ?? "new";
  const { state, update, meta } = useAdmin();
  const router = useRouter();
  const toast = useToast();
  const [draft, setDraft] = useState<Vehicle | null>(null);
  const [uploading, setUploading] = useState("");
  const [feature, setFeature] = useState("");
  const file = useRef<HTMLInputElement>(null);
  if (!state) return null;
  const found = id === "new" ? null : state.vehicles.find((v) => v.id === id);
  if (id !== "new" && !found) return <Empty>That vehicle isn&apos;t in the inventory. <Link href="/admin/inventory/" className="font-semibold text-[#d42a2f]">Back to inventory</Link></Empty>;
  const v = draft ?? found ?? blank();
  const set = (p: Partial<Vehicle>) => setDraft({ ...v, ...p });
  const txt = (k: keyof Vehicle, label: string, opts: { num?: boolean; hint?: string; span?: boolean } = {}) => (
    <Field label={label} hint={opts.hint} className={opts.span ? "sm:col-span-2" : ""}>
      {(fid) => <input id={fid} inputMode={opts.num ? "numeric" : undefined} value={String(v[k] ?? "")}
        onChange={(e) => set({ [k]: opts.num ? Number(e.target.value.replace(/\D/g, "")) : e.target.value } as Partial<Vehicle>)} className={input} />}
    </Field>
  );
  const sel = (k: keyof Vehicle, label: string, options: readonly string[]) => (
    <Field label={label}>{(fid) => <select id={fid} value={String(v[k])} onChange={(e) => set({ [k]: e.target.value } as Partial<Vehicle>)} className={input}>{options.map((o) => <option key={o}>{o}</option>)}</select>}</Field>
  );
  const save = () => {
    if (!v.brand || !v.model || !v.price) return toast("Add brand, model and price first");
    if (uploading) return toast("Wait for the photos to finish uploading");
    // a new car gets its web address on the first save; it doesn't change after that
    const saved = found ? v : { ...v, id: carSlug(v, new Set(state.vehicles.map((x) => x.id))), addedAt: new Date().toISOString() };
    update((s) => ({ ...s, vehicles: found ? s.vehicles.map((x) => (x.id === v.id ? { ...saved, needsReview: false } : x)) : [{ ...saved, needsReview: false }, ...s.vehicles] }));
    toast(saved.photos.length || saved.status !== "Available" ? "Saved" : "Saved. Add a photo to show it on the website");
    if (!found) router.replace(`/admin/inventory/edit/?id=${saved.id}`);
    setDraft(null);
  };
  const addPhotos = async (files: File[]) => {
    if (meta.mode !== "live") return set({ photos: [...v.photos, ...files.map((f) => URL.createObjectURL(f))] });
    const added: string[] = [];
    for (const [i, f] of files.entries()) {
      setUploading(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const body = new FormData();
        body.append("car", v.id);
        body.append("lg", await toWebp(f, 1600, 0.82), "lg.webp");
        body.append("sm", await toWebp(f, 480, 0.75), "sm.webp");
        const r = await fetch("/api/admin/upload", { method: "POST", body });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error ?? `Upload failed (${r.status})`);
        added.push(j.path);
      } catch (e) {
        toast(`${f.name}: ${(e as Error).message}`);
      }
    }
    setUploading("");
    setDraft((d) => { const cur = d ?? v; return { ...cur, photos: [...cur.photos, ...added] }; });
  };
  const move = (i: number, d: number) => { const p = [...v.photos]; const j = i + d; if (j < 0 || j >= p.length) return; [p[i], p[j]] = [p[j], p[i]]; set({ photos: p }); };
  const section = "rounded-2xl border border-[#e6e6e9] bg-white p-5 md:p-6";
  const h = "mb-5 text-[16px] font-bold";

  return (
    <>
      <Link href="/admin/inventory/" className="mb-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#6b6b73] hover:text-[#0b0b0c]"><ArrowLeft size={16} />Inventory</Link>
      <PageHead title={found ? `${v.year} ${v.brand} ${v.model}` : "Add vehicle"} sub={found ? v.variant : "Fill in the basics, add photos, then save."}>
        {found && <a href={`/buy/${found.id}/`} target="_blank" rel="noopener" className={btnLine}>View on site</a>}
        <button onClick={save} className={btnRed}>Save vehicle</button>
      </PageHead>
      {v.needsReview && <p className="mb-4 rounded-xl bg-[#fdecec] px-4 py-3 text-[14px] font-medium text-[#b4232a]">Imported with missing details. Check the fields and save to clear this.</p>}
      <div className="grid gap-4">
        <section className={section}>
          <h2 className={h}>Basics</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <BrandModel v={v} set={set} stock={state.vehicles} />{txt("variant", "Variant")}
            {txt("year", "Manufacturing year", { num: true })}{txt("regYear", "Registration year", { num: true })}{txt("price", "Price (₹)", { num: true, hint: v.price ? inr(v.price) : undefined })}
            {txt("km", "Kilometres", { num: true })}{sel("fuel", "Fuel", ["Petrol", "Diesel", "Electric", "CNG", "Hybrid"])}{sel("transmission", "Transmission", ["Manual", "Automatic"])}
            {sel("body", "Body type", ["Hatchback", "Sedan", "SUV", "MPV"])}{txt("seats", "Seats", { num: true })}{txt("owners", "Owners", { num: true })}
            {txt("colour", "Colour")}{txt("regState", "Registration state")}{sel("status", "Status", VEHICLE_STATUS)}
          </div>
        </section>
        <section className={section}>
          <h2 className={h}>Technical</h2>
          <div className="grid gap-4 sm:grid-cols-3">{txt("engine", "Engine")}{txt("power", "Power")}{txt("torque", "Torque")}</div>
        </section>
        <section className={section}>
          <h2 className={h}>Description</h2>
          <textarea value={v.description} onChange={(e) => set({ description: e.target.value })} rows={4} aria-label="Description" placeholder="A few lines about this car: condition, service history, what stands out."
            className={`${input} h-auto py-3 leading-relaxed`} />
        </section>
        <section className={section}>
          <h2 className={h}>Features</h2>
          <form onSubmit={(e) => { e.preventDefault(); if (feature.trim()) { set({ features: [...v.features, feature.trim()] }); setFeature(""); } }} className="flex gap-2">
            <input value={feature} onChange={(e) => setFeature(e.target.value)} placeholder="e.g. Panoramic sunroof" aria-label="New feature" className={input} />
            <button className={`${btnLine} h-11`}>Add</button>
          </form>
          {!!v.features.length && (
            <div className="mt-4 flex flex-wrap gap-2">
              {v.features.map((f, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f1f3] py-1.5 pl-3.5 pr-1.5 text-[13px] font-medium">
                  {f}<button onClick={() => set({ features: v.features.filter((_, j) => j !== i) })} aria-label={`Remove ${f}`} className="grid h-6 w-6 place-items-center rounded-full hover:bg-white"><XIcon size={12} /></button>
                </span>
              ))}
            </div>
          )}
        </section>
        <section className={section}>
          <h2 className={h}>Photos <span className="font-medium text-[#8a8a92]">· first is the cover</span></h2>
          <button onClick={() => file.current?.click()} className="grid w-full place-items-center rounded-xl border-2 border-dashed border-[#d5d5da] py-8 text-[14px] text-[#6b6b73] transition hover:border-[#d42a2f] hover:text-[#d42a2f]">
            <UploadIcon size={22} /><span className="mt-2 font-semibold">{uploading || "Upload photos"}</span><span className="text-[12px]">JPG, PNG or WebP. Reorder with the arrows under each photo.</span>
          </button>
          <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => { void addPhotos([...(e.target.files ?? [])]); e.target.value = ""; }} />
          {!!v.photos.length && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {v.photos.map((p, i) => (
                <figure key={p} className="group relative overflow-hidden rounded-xl border border-[#e6e6e9]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.startsWith("blob:") ? p : p.replace(/\.webp$/, "-sm.webp")} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-[#d42a2f] px-2.5 py-1 text-[11px] font-bold text-white">Cover</span>}
                  <figcaption className="flex items-center justify-between gap-1 border-t border-[#e6e6e9] bg-white px-2 py-1.5 text-[12px]">
                    <button disabled={i === 0} onClick={() => set({ photos: [p, ...v.photos.filter((x) => x !== p)] })} className="font-semibold text-[#6b6b73] hover:text-[#d42a2f] disabled:opacity-0">Set cover</button>
                    <span className="flex">
                      <button onClick={() => move(i, -1)} aria-label="Move left" className="grid h-7 w-7 place-items-center rounded-md hover:bg-[#f1f1f3]"><ArrowLeft size={13} /></button>
                      <button onClick={() => move(i, 1)} aria-label="Move right" className="grid h-7 w-7 place-items-center rounded-md hover:bg-[#f1f1f3]"><ArrowRight size={13} /></button>
                      <button onClick={() => set({ photos: v.photos.filter((x) => x !== p) })} aria-label="Remove photo" className="grid h-7 w-7 place-items-center rounded-md hover:bg-[#fdecec] hover:text-[#b4232a]"><TrashIcon size={13} /></button>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </section>
        <div className="flex justify-end"><button onClick={save} className={`${btnRed} h-12 px-8`}>Save vehicle</button></div>
      </div>
    </>
  );
}
