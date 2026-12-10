import { MotionRoot } from "@/components/shared/motion-root";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { ChatWidget } from "@/components/shared/chat";
import { RouteLoader } from "@/components/shared/route-loader";
import { siteFonts } from "@/lib/fonts-site";
import { JsonLd } from "@/components/shared/json-ld";
import { dealerLd } from "@/lib/seo";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`theme-site ${siteFonts} min-h-screen overflow-x-clip bg-bg text-fg`} style={{ fontFamily: "var(--body)" }}>
      <MotionRoot>
        <SiteHeader />
        {children}
        <SiteFooter />
        <JsonLd data={dealerLd()} />
        <RouteLoader />
        <ChatWidget carBase="/buy" />
      </MotionRoot>
    </div>
  );
}
