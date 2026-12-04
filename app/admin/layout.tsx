import { f2 } from "@/lib/fonts-site";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${f2.variable} min-h-screen`} style={{ fontFamily: "var(--f-2), system-ui, sans-serif" }}>{children}</div>;
}
