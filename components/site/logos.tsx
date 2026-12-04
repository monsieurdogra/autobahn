import LOGOS from "@/lib/brand-logos.json";

/*
 * Make logos for "Popular brands". Most come from Simple Icons (CC0 artwork; the marks belong to the makers).
 * Mercedes-Benz, Land Rover, Lexus and Jaguar aren't in that set, so they're simple stand-ins here:
 * swap in the makers' official artwork before launch.
 */
const SI = LOGOS as Record<string, { path: string; hex: string }>;
const CUSTOM: Record<string, { hex: string; view: string; body: React.ReactNode }> = {
  "Mercedes-Benz": {
    hex: "#1f1f1f", view: "0 0 24 24",
    body: (
      <>
        <path fillRule="evenodd" d="M12 .6a11.4 11.4 0 1 0 0 22.8A11.4 11.4 0 1 0 12 .6Zm0 1.4a10 10 0 1 1 0 20 10 10 0 1 1 0-20Z" />
        <path d="M12 2 13.8 10.95 20.66 17 12 14.1 3.34 17 10.2 10.95Z" />
      </>
    ),
  },
  "Land Rover": {
    hex: "#005a2b", view: "0 0 48 24",
    body: (
      <>
        <path fillRule="evenodd" d="M24 1C11.3 1 1.5 6.1 1.5 12S11.3 23 24 23s22.5-5.1 22.5-11S36.7 1 24 1Zm0 1.6c11.9 0 20.9 4.5 20.9 9.4s-9 9.4-20.9 9.4S3.1 16.9 3.1 12 12.1 2.6 24 2.6Z" />
        <text x="24" y="14.2" textAnchor="middle" fontSize="5.6" fontWeight="800" letterSpacing=".2" fontFamily="system-ui, sans-serif">LAND ROVER</text>
      </>
    ),
  },
  Lexus: {
    hex: "#1f1f1f", view: "0 0 32 24",
    body: (
      <>
        <path fillRule="evenodd" d="M16 1.5C7.4 1.5.8 6.2.8 12S7.4 22.5 16 22.5 31.2 17.8 31.2 12 24.6 1.5 16 1.5Zm0 1.5c7.8 0 13.7 4.1 13.7 9s-5.9 9-13.7 9S2.3 16.9 2.3 12 8.2 3 16 3Z" />
        <path d="M14.6 4.4h1.9l-5 12.4h14.2c-1 1.2-2.3 2.1-3.8 2.6H7.9Z" />
      </>
    ),
  },
  Mahindra: {
    hex: "#dd052b", view: "0 0 64 24",
    body: <text x="32" y="16.5" textAnchor="middle" fontSize="13" fontWeight="800" letterSpacing="0.6" fontFamily="system-ui, sans-serif">mahindra</text>,
  },
  Jaguar: {
    hex: "#1f1f1f", view: "0 0 64 24",
    body: <text x="32" y="16.5" textAnchor="middle" fontSize="13" fontWeight="700" letterSpacing="3.2" fontFamily="system-ui, sans-serif">JAGUAR</text>,
  },
};

export const hasLogo = (brand: string) => brand in SI || brand in CUSTOM;

/** A make's logo; `tint="brand"` uses the maker's colour, otherwise it follows the text colour. */
export function BrandLogo({ brand, className = "h-8", tint = "mono" }: { brand: string; className?: string; tint?: "mono" | "brand" }) {
  const c = CUSTOM[brand];
  const si = c ? undefined : SI[brand];
  const fill = tint === "brand" ? (si?.hex ?? c?.hex) : "currentColor";
  if (si) return <svg viewBox="0 0 24 24" className={className} fill={fill} role="img" aria-label={brand}><path d={si.path} /></svg>;
  if (c) return <svg viewBox={c.view} className={className} fill={fill} role="img" aria-label={brand}>{c.body}</svg>;
  return <span className={`grid place-items-center font-bold ${className}`}>{brand}</span>;
}
