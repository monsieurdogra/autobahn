"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BotIcon, CameraIcon, CheckIcon, CopyIcon, DocIcon, PlusIcon, TrashIcon } from "@/components/shared/icons";
import { type AdminState, type Vehicle, useAdmin } from "@/lib/admin-data";
import { useToast } from "./shell";
import { Field, PageHead, Toggle, btnLine, btnRed, card, inr, input } from "./ui";

// ---------------------------------------------------------------- CarTrade stock import

type Change = { kind: "New" | "Price" | "Kilometres" | "Sold"; v: Vehicle; from?: number; to?: number };

/** Demo only (hidden when live): reads no file, it shows the kind of preview a CarTrade stock report would produce. */
function previewFor(vs: Vehicle[]): Change[] {
  const avail = vs.filter((v) => v.status === "Available");
  const at = (n: number) => avail[(n * 11) % avail.length];
  const fresh = (brand: string, model: string, variant: string, year: number, price: number, km: number): Vehicle => ({
    ...at(0), id: `${year}-${brand}-${model}-${variant}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"), brand, model, variant, year, regYear: year, price, km,
    status: "Coming soon", featured: false, needsReview: true, photos: [], description: "", features: [], addedAt: new Date().toISOString(),
  });
  return [
    { kind: "New", v: fresh("Toyota", "Innova Crysta", "2.4 ZX AT", 2021, 2475000, 48200) },
    { kind: "New", v: fresh("Hyundai", "Verna", "SX(O) Turbo DCT", 2023, 1495000, 18900) },
    { kind: "Price", v: at(1), from: at(1).price, to: Math.round(at(1).price * 0.97 / 5000) * 5000 },
    { kind: "Price", v: at(2), from: at(2).price, to: Math.round(at(2).price * 0.95 / 5000) * 5000 },
    { kind: "Kilometres", v: at(3), from: at(3).km, to: at(3).km + 412 },
    { kind: "Sold", v: at(4) },
  ];
}

export function ImportStock() {
  const { state, update } = useAdmin();
  const toast = useToast();
  const [file, setFile] = useState<string | null>(null);
  const [changes, setChanges] = useState<Change[] | null>(null);
  const pick = useRef<HTMLInputElement>(null);
  if (!state) return null;
  const apply = () => {
    if (!changes) return;
    update((s) => {
      let vs = [...s.vehicles];
      for (const c of changes) {
        if (c.kind === "New" && !vs.some((v) => v.id === c.v.id)) vs = [c.v, ...vs];
        if (c.kind === "Price") vs = vs.map((v) => (v.id === c.v.id ? { ...v, price: c.to! } : v));
        if (c.kind === "Kilometres") vs = vs.map((v) => (v.id === c.v.id ? { ...v, km: c.to! } : v));
        if (c.kind === "Sold") vs = vs.map((v) => (v.id === c.v.id ? { ...v, status: "Sold" } : v));
      }
      return { ...s, vehicles: vs };
    });
    toast("Import applied");
    setChanges(null); setFile(null);
  };
  const tone = { New: "bg-[#e8f6ee] text-[#167a3d]", Price: "bg-[#fff4e0] text-[#9a5b00]", Kilometres: "bg-[#e8f0fd] text-[#2453b4]", Sold: "bg-[#eef0f3] text-[#3a3a40]" };

  return (
    <>
      <PageHead title="Import CarTrade stock report" sub="Upload the stock report from CarTrade Exchange. We compare it with the inventory and show every change before anything is applied." />
      <section className={`${card} p-5 md:p-6`}>
        <button onClick={() => pick.current?.click()} className="grid w-full place-items-center rounded-xl border-2 border-dashed border-[#d5d5da] py-10 text-[#6b6b73] transition hover:border-[#d42a2f] hover:text-[#d42a2f]">
          <DocIcon size={26} />
          <span className="mt-3 text-[15px] font-semibold text-[#0b0b0c]">{file ?? "Choose the CarTrade stock report"}</span>
          <span className="text-[12px]">.xls or .xlsx, up to 10 MB</span>
        </button>
        <input ref={pick} type="file" accept=".xls,.xlsx" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f.name); setChanges(null); } e.target.value = ""; }} />
        <div className="mt-4 flex justify-end"><button disabled={!file} onClick={() => setChanges(previewFor(state.vehicles))} className={btnRed}>Preview changes</button></div>
      </section>

      {changes && (
        <section className={`${card} mt-4 overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e6e9] px-5 py-4">
            <h2 className="text-[16px] font-bold">Changes found</h2>
            <div className="flex gap-2"><button onClick={() => setChanges(null)} className={btnLine}>Discard</button><button onClick={apply} className={btnRed}><CheckIcon size={16} />Apply all</button></div>
          </div>
          <ul>
            {changes.map((c, i) => (
              <li key={i} className="flex flex-wrap items-center gap-3 border-b border-[#f0f0f2] px-5 py-3.5 text-[14px] last:border-0">
                <span className={`w-[92px] rounded-full px-2.5 py-1 text-center text-[11px] font-bold ${tone[c.kind]}`}>{c.kind === "New" ? "New car" : c.kind === "Sold" ? "Marked sold" : `${c.kind} change`}</span>
                <span className="min-w-0 flex-1 truncate font-semibold">{c.v.year} {c.v.brand} {c.v.model} <span className="font-normal text-[#8a8a92]">{c.v.variant}</span></span>
                <span className="tnum text-[13px] text-[#6b6b73]">
                  {c.kind === "New" && `${inr(c.v.price)} · ${c.v.km.toLocaleString("en-IN")} km · added as Coming soon, needs photos`}
                  {c.kind === "Price" && <>{inr(c.from!)} → <b className="text-[#0b0b0c]">{inr(c.to!)}</b></>}
                  {c.kind === "Kilometres" && <>{c.from!.toLocaleString("en-IN")} → <b className="text-[#0b0b0c]">{c.to!.toLocaleString("en-IN")} km</b></>}
                  {c.kind === "Sold" && "No longer in the report"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {[
          { t: "What gets synced", b: "Price, kilometres, status, variant, fuel, transmission, ownership, insurance and registration details." },
          { t: "Never overwritten", b: "Featured status, your photos, descriptions, features, specs and the web address of each car." },
          { t: "Photos", b: "New cars show a branded “photos coming soon” image until you add photos, or pull them in with Photo import." },
        ].map((x) => (
          <div key={x.t} className={`${card} p-5`}><p className="text-[14px] font-bold">{x.t}</p><p className="mt-1.5 text-[13px] leading-relaxed text-[#6b6b73]">{x.b}</p></div>
        ))}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- CarWale photo import

export function PhotoImport() {
  const { state, update } = useAdmin();
  const toast = useToast();
  const [scanned, setScanned] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  if (!state) return null;
  const missing = state.vehicles.filter((v) => !v.photos.length);
  const stats = [
    { l: "Listings scanned", n: scanned ? state.vehicles.length : 0 },
    { l: "Matched, need photos", n: scanned ? missing.length : 0, hot: true },
    { l: "Skipped, have photos", n: scanned ? state.vehicles.length - missing.length : 0 },
  ];
  return (
    <>
      <PageHead title="CarWale photo import" sub="Find each car's CarWale listing, match it to the inventory, and copy its photos into Autobahn's own storage. Cars that already have photos are skipped.">
        <button onClick={() => { setScanned(true); setPicked(missing.map((m) => m.id)); }} className={btnRed}><CameraIcon size={16} />{scanned ? "Scan again" : "Scan listings"}</button>
      </PageHead>
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.l} className={`${card} p-4 md:p-5 ${s.hot && s.n ? "!border-[#d42a2f]" : ""}`}>
            <p className="text-[13px] font-medium text-[#6b6b73]">{s.l}</p>
            <p className={`mt-2 text-[28px] font-extrabold leading-none ${s.hot && s.n ? "text-[#d42a2f]" : ""}`}>{s.n}</p>
          </div>
        ))}
      </div>
      {scanned && (
        <section className={`${card} mt-4 p-5`}>
          {missing.length ? (
            <>
              <ul className="grid gap-3">
                {missing.map((v) => (
                  <li key={v.id} className="flex items-center gap-3 rounded-xl border border-[#e6e6e9] p-3">
                    <input type="checkbox" checked={picked.includes(v.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, v.id] : picked.filter((x) => x !== v.id))} aria-label={`Import photos for ${v.model}`} className="h-4 w-4 accent-[#d42a2f]" />
                    <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{v.year} {v.brand} {v.model} {v.variant}</span>
                    <span className="text-[13px] text-[#6b6b73]">Listing found</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#0b0b0c] px-5 py-4 text-white">
                <p className="text-[14px]">Photos are downloaded and stored with Autobahn, never linked from CarWale.</p>
                <button disabled={!picked.length} onClick={() => { update((s) => ({ ...s, vehicles: s.vehicles.map((v) => (picked.includes(v.id) ? { ...v, needsReview: true } : v)) })); toast("Photo import started"); setScanned(false); }} className={btnRed}>Confirm import</button>
              </div>
            </>
          ) : <p className="text-[14px] text-[#6b6b73]">Every car already has photos. Nothing to import.</p>}
        </section>
      )}
    </>
  );
}

// ---------------------------------------------------------------- settings

export function SettingsPage() {
  const { state, update, meta } = useAdmin();
  const toast = useToast();
  const [d, setD] = useState<AdminState["settings"] | null>(null);
  if (!state) return null;
  const s = d ?? state.settings;
  const set = (p: Partial<AdminState["settings"]>) => setD({ ...s, ...p });
  const box = `${card} p-5 md:p-6`;
  const f = (k: keyof Omit<AdminState["settings"], "about">, label: string, area = false) => (
    <Field label={label}>{(id) => area
      ? <textarea id={id} rows={3} value={s[k]} onChange={(e) => set({ [k]: e.target.value })} className={`${input} h-auto py-3`} />
      : <input id={id} value={s[k]} onChange={(e) => set({ [k]: e.target.value })} className={input} />}</Field>
  );
  return (
    <>
      <PageHead title="Content & settings" sub="Contact details, social links and the About text on the website.">
        <button disabled={!d} onClick={() => { update((x) => ({ ...x, settings: s })); setD(null); toast("Settings saved"); }} className={btnRed}>Save changes</button>
      </PageHead>
      <div className="grid gap-4">
        <section className={box}>
          <h2 className="mb-5 text-[16px] font-bold">Contact information</h2>
          <div className="grid gap-4 sm:grid-cols-2">{f("address", "Address", true)}{f("hours", "Opening hours", true)}{f("phone", "Phone")}{f("whatsapp", "WhatsApp")}{f("email", "Email")}{f("maps", "Google Maps link")}</div>
        </section>
        <section className={box}>
          <h2 className="mb-5 text-[16px] font-bold">Social links</h2>
          <div className="grid gap-4 sm:grid-cols-2">{f("instagram", "Instagram")}{f("facebook", "Facebook")}{f("youtube", "YouTube")}{f("linkedin", "LinkedIn")}</div>
        </section>
        <section className={box}>
          <div className="mb-5 flex items-center justify-between"><h2 className="text-[16px] font-bold">About page</h2>
            <button onClick={() => set({ about: [...s.about, { title: "", body: "" }] })} className={btnLine}><PlusIcon size={15} />Add section</button></div>
          <div className="grid gap-4">
            {s.about.map((a, i) => (
              <div key={i} className="rounded-xl border border-[#e6e6e9] p-4">
                <input value={a.title} onChange={(e) => set({ about: s.about.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} placeholder="Heading" aria-label="Section heading" className={`${input} font-semibold`} />
                <textarea value={a.body} rows={3} onChange={(e) => set({ about: s.about.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)) })} aria-label="Section text" className={`${input} mt-2 h-auto py-3`} />
                <button onClick={() => set({ about: s.about.filter((_, j) => j !== i) })} className="mt-2 flex items-center gap-1 text-[13px] font-semibold text-[#b4232a]"><TrashIcon size={14} />Remove</button>
              </div>
            ))}
          </div>
        </section>
        {meta.mode === "live" ? (
          <>
            <PasswordSection box={box} />
            <StaffSection box={box} />
          </>
        ) : (
        <section className={box}>
          <h2 className="mb-5 text-[16px] font-bold">Change sign-in details</h2>
          <form onSubmit={(e) => { e.preventDefault(); (e.target as HTMLFormElement).reset(); toast("Sign-in details updated"); }} className="grid gap-4 sm:grid-cols-3">
            <Field label="Current password">{(id) => <input id={id} type="password" required className={input} />}</Field>
            <Field label="New email">{(id) => <input id={id} type="email" className={input} />}</Field>
            <Field label="New password" hint="At least 8 characters">{(id) => <input id={id} type="password" minLength={8} className={input} />}</Field>
            <div><button className={btnLine}>Update</button></div>
          </form>
        </section>
        )}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- sign-in (live only)

async function call(url: string, method: string, body?: unknown) {
  const r = await fetch(url, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? `Something went wrong (${r.status})`);
  return j;
}

/** Change your own password. */
function PasswordSection({ box }: { box: string }) {
  const toast = useToast();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section className={box}>
      <h2 className="mb-5 text-[16px] font-bold">Password</h2>
      <form onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value;
        if (v("next") !== v("again")) return setErr("The new passwords don't match.");
        setBusy(true); setErr("");
        try { await call("/api/admin/password", "POST", { current: v("current"), next: v("next") }); f.reset(); toast("Password changed"); }
        catch (x) { setErr((x as Error).message); }
        setBusy(false);
      }} className="grid gap-4 sm:grid-cols-3">
        <Field label="Current password">{(id) => <input id={id} name="current" type="password" autoComplete="current-password" required className={input} />}</Field>
        <Field label="New password" hint="At least 8 characters">{(id) => <input id={id} name="next" type="password" autoComplete="new-password" minLength={8} required className={input} />}</Field>
        <Field label="New password again">{(id) => <input id={id} name="again" type="password" autoComplete="new-password" minLength={8} required className={input} />}</Field>
        {err && <p className="text-[13px] font-medium text-[#b4232a] sm:col-span-3">{err}</p>}
        <div><button disabled={busy} className={btnLine}>{busy ? "Saving…" : "Change password"}</button></div>
      </form>
    </section>
  );
}

type StaffRow = { email: string; name: string; role: "admin" | "member" };

/** Who can sign in. Admins add people (they get a temporary password), reset passwords, change roles and remove people. */
function StaffSection({ box }: { box: string }) {
  const { meta } = useAdmin();
  const toast = useToast();
  const admin = meta.role === "admin";
  const [list, setList] = useState<StaffRow[] | null>(null);
  const [shown, setShown] = useState<{ email: string; password: string } | null>(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    try { setList((await call("/api/admin/staff", "GET")).staff); } catch (x) { setErr((x as Error).message); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const act = async (fn: () => Promise<unknown>) => { setErr(""); try { await fn(); await load(); } catch (x) { setErr((x as Error).message); } };

  return (
    <section className={box}>
      <h2 className="text-[16px] font-bold">Staff</h2>
      <p className="mt-1 text-[14px] text-[#6b6b73]">
        {admin ? "Everyone here can sign in. Add someone and send them the temporary password; they change it after signing in. Admins can manage people; members can't." : "Everyone here can sign in. Only an admin can add or remove people."}
      </p>
      {shown && (
        <div className="mt-4 rounded-xl border border-[#f0d9a8] bg-[#fff8e8] p-4 text-[14px]">
          <p>Temporary password for <b>{shown.email}</b>. It won&apos;t be shown again:</p>
          <div className="mt-2 flex items-center gap-2">
            <code className="rounded-lg bg-white px-3 py-2 font-mono text-[15px] font-semibold tracking-wide">{shown.password}</code>
            <button onClick={() => { void navigator.clipboard.writeText(shown.password); toast("Copied"); }} className={btnLine}><CopyIcon size={15} />Copy</button>
            <button onClick={() => setShown(null)} className="ml-auto text-[13px] font-semibold text-[#6b6b73]">Done</button>
          </div>
        </div>
      )}
      <ul className="mt-4 divide-y divide-[#eee] rounded-xl border border-[#e6e6e9]">
        {(list ?? []).map((p) => (
          <li key={p.email} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold">{p.name || p.email}{p.email === meta.user && <span className="font-normal text-[#8a8a92]"> (you)</span>}</p>
              {p.name && <p className="truncate text-[13px] text-[#6b6b73]">{p.email}</p>}
            </div>
            {admin && p.email !== meta.user ? (
              <select value={p.role} aria-label={`Role for ${p.email}`} onChange={(e) => act(() => call("/api/admin/staff", "PATCH", { email: p.email, role: e.target.value }))}
                className="h-10 rounded-lg border border-[#e6e6e9] bg-white px-2.5 text-[13px] font-semibold">
                <option value="member">Member</option><option value="admin">Admin</option>
              </select>
            ) : (
              <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${p.role === "admin" ? "bg-[#0b0b0c] text-white" : "bg-[#f0f0f2] text-[#55555c]"}`}>{p.role === "admin" ? "Admin" : "Member"}</span>
            )}
            {admin && p.email !== meta.user && (
              <span className="flex gap-2">
                <button onClick={() => act(async () => setShown(await call("/api/admin/staff", "POST", { email: p.email, reset: true })))} className={btnLine}>Reset password</button>
                <button onClick={() => { if (confirm(`Remove ${p.email}? They won't be able to sign in.`)) void act(() => call(`/api/admin/staff?email=${encodeURIComponent(p.email)}`, "DELETE")); }}
                  aria-label={`Remove ${p.email}`} className={`${btnLine} text-[#b4232a]`}><TrashIcon size={15} /></button>
              </span>
            )}
          </li>
        ))}
        {list === null && <li className="px-4 py-3 text-[14px] text-[#8a8a92]">Loading…</li>}
      </ul>
      {admin && (
        <form onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement).value;
          void act(async () => { setShown(await call("/api/admin/staff", "POST", { name: v("name"), email: v("email"), role: v("role") })); f.reset(); });
        }} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1.3fr_auto_auto] sm:items-end">
          <Field label="Name">{(id) => <input id={id} name="name" className={input} />}</Field>
          <Field label="Email">{(id) => <input id={id} name="email" type="email" required className={input} />}</Field>
          <Field label="Role">{(id) => <select id={id} name="role" className={input}><option value="member">Member</option><option value="admin">Admin</option></select>}</Field>
          <button className={`${btnRed} h-11`}><PlusIcon size={15} />Add</button>
        </form>
      )}
      {err && <p className="mt-3 text-[13px] font-medium text-[#b4232a]">{err}</p>}
    </section>
  );
}

// ---------------------------------------------------------------- AI assistant

const MODELS = [
  { id: "deepseek", name: "DeepSeek V4 Flash", note: "Recommended. Very cheap, and repeat context is cached, which suits a chat that sends the same stock list every time." },
  { id: "qwen", name: "Qwen Flash (Alibaba Cloud)", note: "Cheapest per message. A good fallback if DeepSeek is unavailable." },
] as const;

export function AssistantPage() {
  const { state, update } = useAdmin();
  const toast = useToast();
  const [d, setD] = useState<AdminState["assistant"] | null>(null);
  const [chats, setChats] = useState("3000");
  if (!state) return null;
  const a = d ?? state.assistant;
  const set = (p: Partial<AdminState["assistant"]>) => setD({ ...a, ...p });
  const box = `${card} p-5 md:p-6`;
  // rough: ~3,500 prompt tokens per reply (mostly cached) + ~150 reply tokens; ≈ ₹0.02 a reply on either model
  const cost = Math.max(1, Math.round((Number(chats.replace(/\D/g, "")) || 0) * 0.02));
  return (
    <>
      <PageHead title="AI assistant" sub="The chat on the website. It answers from the live inventory and the details below, and hands over to WhatsApp when it can't help.">
        <button disabled={!d} onClick={() => { update((x) => ({ ...x, assistant: a })); setD(null); toast("Assistant saved"); }} className={btnRed}>Save changes</button>
      </PageHead>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-4">
          <section className={`${box} flex items-center gap-4`}>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fdecec] text-[#d42a2f]"><BotIcon size={22} /></span>
            <div className="flex-1"><p className="text-[15px] font-bold">Show the chat on the website</p><p className="text-[13px] text-[#6b6b73]">Turn off to hide it everywhere.</p></div>
            <Toggle on={a.enabled} onChange={(v) => set({ enabled: v })} label="Show the chat on the website" />
          </section>
          <section className={box}>
            <h2 className="mb-4 text-[16px] font-bold">Model</h2>
            <div className="grid gap-2">
              {MODELS.map((m) => (
                <label key={m.id} className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${a.provider === m.id ? "border-[#d42a2f] bg-[#fff8f8]" : "border-[#e6e6e9]"}`}>
                  <input type="radio" name="model" checked={a.provider === m.id} onChange={() => set({ provider: m.id })} className="mt-1 accent-[#d42a2f]" />
                  <span><span className="block text-[14px] font-bold">{m.name}</span><span className="block text-[13px] text-[#6b6b73]">{m.note}</span></span>
                </label>
              ))}
            </div>
          </section>
          <section className={`${box} grid gap-4`}>
            <Field label="Greeting">{(id) => <textarea id={id} rows={2} value={a.greeting} onChange={(e) => set({ greeting: e.target.value })} className={`${input} h-auto py-3`} />}</Field>
            <Field label="Hand-over message" hint="Said when it can't answer, with a button to continue on WhatsApp.">{(id) => <textarea id={id} rows={2} value={a.escalation} onChange={(e) => set({ escalation: e.target.value })} className={`${input} h-auto py-3`} />}</Field>
            <Field label="About the dealership" hint="Background the assistant can use in answers.">{(id) => <textarea id={id} rows={3} value={a.info} onChange={(e) => set({ info: e.target.value })} className={`${input} h-auto py-3`} />}</Field>
            <Field label="FAQs" hint="Questions and answers it should give word for word.">{(id) => <textarea id={id} rows={8} value={a.faqs} onChange={(e) => set({ faqs: e.target.value })} className={`${input} h-auto py-3 font-mono text-[13px]`} />}</Field>
          </section>
        </div>
        <div className="grid content-start gap-4">
          <section className={box}>
            <h2 className="text-[16px] font-bold">Monthly cost</h2>
            <Field label="Replies a month" className="mt-4">{(id) => <input id={id} inputMode="numeric" value={chats} onChange={(e) => setChats(e.target.value)} className={input} />}</Field>
            <p className="mt-4 text-[34px] font-extrabold leading-none tracking-[-0.02em]">≈ ₹{cost.toLocaleString("en-IN")}<span className="text-[14px] font-medium text-[#6b6b73]"> a month</span></p>
            <p className="mt-2 text-[12px] leading-relaxed text-[#8a8a92]">An estimate at about ₹0.02 a reply. Car searches and common questions are answered on the page without the model, so they cost nothing.</p>
          </section>
          <section className={box}>
            <h2 className="text-[16px] font-bold">How it works</h2>
            <ul className="mt-3 grid gap-2.5 text-[13px] leading-relaxed text-[#3a3a40]">
              {["Reads the live inventory (available, reserved and coming soon) on every question.", "Prices, kilometres and features come straight from the inventory, so there is nothing extra to maintain.", "Car searches, timings, location and FAQs are answered instantly on the page; only other questions go to the model.", "Chats it hands over appear in Enquiries, marked AI assistant.", "The WhatsApp number comes from Settings."].map((t) => (
                <li key={t} className="flex gap-2.5"><CheckIcon size={16} className="mt-0.5 shrink-0 text-[#d42a2f]" />{t}</li>
              ))}
            </ul>
          </section>
          <a href="/" target="_blank" rel="noopener" className={`${box} flex items-center gap-3 transition hover:border-[#d42a2f]`}>
            <BotIcon size={18} className="text-[#d42a2f]" />
            <p className="text-[13px] text-[#3a3a40]">Try it on the website: tap the red chat button on any page.</p>
          </a>
        </div>
      </div>
    </>
  );
}
