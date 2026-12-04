/*
 * Headlights first, then a spotlight on the car. Built on one bright photo (Pexels, a red BMW M4
 * front-on with its angel eyes on, 2800×2100), which starts dimmed almost to black. Nothing is ever
 * brightened past the photo itself, so it stays clean.
 *   1. Dark: the photo at a fraction of its brightness.
 *   2. The LED brows sweep outward from the grille, the angel eyes draw round and glow.
 *   3. A spotlight strikes and opens out over the car; the edges stay in shadow.
 *   4. One band of light passes across the paint.
 * The brows and rings are windows onto a lights-only copy of the photo (only its near-white, brightest
 * pixels, on black), so the light is the car's own and no box of red paint shows round it.
 */
const SRC = "/stock/m4-2800.webp";
const SRCSET = "/stock/m4-1400.webp 1400w, /stock/m4-2800.webp 2800w";
const LIT = "/stock/m4-lights-2800.webp";
const LITSET = "/stock/m4-lights-1400.webp 1400w, /stock/m4-lights-2800.webp 2800w";
const W = 2800, H = 2100;

// Measured on the photo, in pixels.
const R = 88;
const RINGS = [
  { x: 680, y: 1182, d: 0.75, from: 90 },   // inner left
  { x: 2120, y: 1182, d: 0.75, from: 270 }, // inner right
  { x: 515, y: 1168, d: 0.95, from: 90 },   // outer left
  { x: 2287, y: 1162, d: 0.95, from: 270 }, // outer right
];
const BROWS = [
  { x: 370, y: 1040, w: 410, h: 100, dir: "to left" },
  { x: 1960, y: 1030, w: 465, h: 105, dir: "to right" },
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const vars = (v: Record<string, string>) => v as React.CSSProperties;

/** A window onto the lights-only photo, lined up with the photo underneath. */
function Lit({ x, y, w, h, className, style }: { x: number; y: number; w: number; h: number; className: string; style: React.CSSProperties }) {
  return (
    <div className={`hl-part ${className}`} style={{ left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H), ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LIT} srcSet={LITSET} sizes="200vw" alt="" style={{ width: `${(W / w) * 100}%`, height: `${(H / h) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
    </div>
  );
}

export function Headlights({ className = "" }: { className?: string }) {
  const img = (cls: string, extra?: object) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={cls} src={SRC} srcSet={SRCSET} sizes="(max-aspect-ratio: 1/1) 120vw, 100vw" alt="" {...extra} />
  );
  return (
    <div className={`hl-stage ${className}`}>
      <div className="hl-frame" aria-hidden>
        {img("hl-off", { fetchPriority: "high" })}
        {img("hl-on")}
        <div className="hl-vig" />
        <div className="hl-pass"><div /></div>
        {BROWS.map((b, i) => (
          <Lit key={i} x={b.x} y={b.y} w={b.w} h={b.h} className="hl-brow" style={vars({ "--d": "0.45s", "--dir": b.dir })} />
        ))}
        {RINGS.map((r, i) => (
          <Lit key={i} x={r.x - R} y={r.y - R} w={R * 2} h={R * 2} className="hl-ring" style={vars({ "--d": `${r.d}s`, "--from": `${r.from}deg` })} />
        ))}
        {[[598, 1170], [2203, 1165]].map(([x, y], i) => (
          <div key={i} className="hl-bloom" style={vars({ left: pct(x, W), top: pct(y, H), "--d": "1.5s" })} />
        ))}
        <div className="hl-flare" style={{ top: pct(1168, H) }} />
      </div>
    </div>
  );
}
