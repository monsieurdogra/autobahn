"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import {
  BotIcon, CalendarIcon, CameraIcon, CarIcon, CheckIcon, CogIcon, GridIcon, InboxIcon, LogoutIcon, MenuIcon, StarIcon, TagIcon, UploadIcon, XIcon,
} from "@/components/shared/icons";
import { SESSION, useAdmin } from "@/lib/admin-data";

export const NAV = [
  { href: "/admin/dashboard/", label: "Dashboard", icon: GridIcon },
  { href: "/admin/inventory/", label: "Inventory", icon: CarIcon },
  { href: "/admin/import/", label: "Import", icon: UploadIcon },
  { href: "/admin/photos/", label: "Photo import", icon: CameraIcon },
  { href: "/admin/test-drives/", label: "Test drives", icon: CalendarIcon },
  { href: "/admin/sell-leads/", label: "Sell leads", icon: TagIcon },
  { href: "/admin/enquiries/", label: "Enquiries", icon: InboxIcon },
  { href: "/admin/reviews/", label: "Reviews", icon: StarIcon },
  { href: "/admin/settings/", label: "Settings", icon: CogIcon },
  { href: "/admin/assistant/", label: "AI assistant", icon: BotIcon },
];

const Toast = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(Toast);

function Logo({ light }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="h-6 w-[5px] skew-x-[-14deg] rounded-[1px] bg-[#d42a2f]" />
      <span className={`text-[17px] font-extrabold tracking-[-0.01em] ${light ? "text-white" : ""}`}>AUTOBAHN</span>
      <span className={`text-[10px] font-semibold tracking-[0.3em] ${light ? "text-white/50" : "text-[#6b6b73]"}`}>ADMIN</span>
    </span>
  );
}
export { Logo as AdminLogo };

/** Sidebar, sign-in guard and toasts around every admin page. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { state } = useAdmin();
  const [user, setUser] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const u = sessionStorage.getItem(SESSION);
    if (!u) router.replace("/admin/");
    else setUser(u);
  }, [router]);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  if (!user || !state) return <div className="min-h-screen bg-[#f5f5f6]" />;

  const fresh = {
    "/admin/test-drives/": state.drives.filter((d) => d.status === "New").length,
    "/admin/sell-leads/": state.sells.filter((d) => d.status === "New").length,
    "/admin/enquiries/": state.enquiries.filter((d) => d.status === "New").length,
  } as Record<string, number>;

  const side = (
    <nav className="flex h-full flex-col bg-[#0b0b0c] px-3 pb-4 pt-5 text-white">
      <Link href="/admin/dashboard/" className="px-3"><Logo light /></Link>
      <ul className="mt-8 grid gap-0.5">
        {NAV.map((n) => {
          const on = path.startsWith(n.href);
          return (
            <li key={n.href}>
              <Link href={n.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition ${on ? "bg-[#d42a2f] text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}>
                <n.icon size={18} />{n.label}
                {!!fresh[n.href] && <span className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold ${on ? "bg-white/25" : "bg-[#d42a2f] text-white"}`}>{fresh[n.href]}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto border-t border-white/10 px-3 pt-4">
        <p className="text-[12px] text-white/45">Signed in as</p>
        <p className="truncate text-[13px] font-medium">{user}</p>
        <div className="mt-3 flex gap-2">
          <Link href="/" className="flex-1 rounded-lg border border-white/15 px-3 py-2 text-center text-[13px] text-white/80 hover:border-white/40">View site</Link>
          <button onClick={() => { sessionStorage.removeItem(SESSION); router.replace("/admin/"); }}
            className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-[13px] text-white/80 hover:border-white/40"><LogoutIcon size={15} />Log out</button>
        </div>
      </div>
    </nav>
  );

  return (
    <Toast.Provider value={setToast}>
      <div className="min-h-screen bg-[#f5f5f6] text-[#0b0b0c]">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] lg:block">{side}</aside>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#e6e6e9] bg-white px-4 lg:hidden">
          <Logo />
          <button onClick={() => setMenu(true)} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-lg border border-[#e6e6e9]"><MenuIcon size={18} /></button>
        </header>
        {menu && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setMenu(false)} />
            <div className="absolute inset-y-0 left-0 w-[260px]">{side}</div>
            <button onClick={() => setMenu(false)} aria-label="Close menu" className="absolute left-[272px] top-4 grid h-10 w-10 place-items-center rounded-full bg-white"><XIcon size={16} /></button>
          </div>
        )}
        <main className="px-4 pb-16 pt-6 md:px-8 md:pt-8 lg:ml-[248px]">
          <div className="mx-auto max-w-[1200px]">{children}</div>
        </main>
        {toast && (
          <div role="status" className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0b0b0c] px-4 py-2.5 text-[14px] font-medium text-white shadow-xl">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#16a34a]"><CheckIcon size={13} /></span>{toast}
          </div>
        )}
      </div>
    </Toast.Provider>
  );
}
