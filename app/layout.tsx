import type { Metadata, Viewport } from "next";
import { Analytics } from "@/components/shared/analytics";
import { DEFAULT_IMAGE, HOME } from "@/lib/seo";
import { INDEXABLE, SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: HOME.title, template: "%s | Autobahn Cars" },
  description: HOME.description,
  applicationName: SITE.name,
  openGraph: { siteName: SITE.name, type: "website", locale: "en_IN", images: [DEFAULT_IMAGE] },
  twitter: { card: "summary_large_image", images: [DEFAULT_IMAGE.url] },
  // Indexed only on autobahncars.in (see INDEXABLE); test addresses stay out of search results.
  robots: INDEXABLE ? { index: true, follow: true, googleBot: { "max-image-preview": "large" } } : { index: false, follow: false },
  // Google Search Console's HTML-tag check, if the domain isn't verified through DNS.
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } } : {}),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0a0a0b" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
