import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Autobahn Cars — pre-owned cars in BTM Layout, Bengaluru", template: "%s | Autobahn Cars" },
  description: "Hand-picked pre-owned cars, from everyday hatchbacks to Mercedes-Benz and BMW. Visit our BTM Layout showroom or ask us on WhatsApp.",
  // Prototypes: keep them out of search results until one is chosen.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
