import { MotionRoot } from "@/components/night/motion-root";
import { geist, geistMono } from "@/lib/fonts-feed";

export default function FeedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`theme-feed ${geist.variable} ${geistMono.variable} min-h-screen bg-bg text-fg`}
      style={{ "--display": "var(--f-geist)", "--body": "var(--f-geist)", fontFamily: "var(--body)" } as React.CSSProperties}>
      <MotionRoot>{children}</MotionRoot>
    </div>
  );
}
