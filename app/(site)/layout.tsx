import { MotionRoot } from "@/components/night/motion-root";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { ChatWidget } from "@/components/shared/chat";
import { RouteLoader } from "@/components/shared/route-loader";
import { Switcher } from "@/components/shared/switcher";
import { siteFonts } from "@/lib/fonts-site";
import { THEME_JS } from "@/lib/theme";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`theme-site ${siteFonts} min-h-screen overflow-x-clip bg-bg text-fg`} style={{ fontFamily: "var(--body)" }}>
      {/* picks the home's look before the first paint */}
      <script dangerouslySetInnerHTML={{ __html: THEME_JS }} />
      <MotionRoot>
        <SiteHeader />
        {children}
        <SiteFooter />
        <Switcher />
        <RouteLoader />
        <ChatWidget carBase="/buy" />
      </MotionRoot>
    </div>
  );
}
