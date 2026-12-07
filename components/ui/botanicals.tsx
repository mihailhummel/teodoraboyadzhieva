import type { CSSProperties } from "react";

/* Deterministic pseudo-random, so server output is stable between renders. */
function prng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Pt = [number, number];
const DEG = Math.PI / 180;
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Point and tangent on a cubic Bezier curve. */
function bez(a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
}
function bezAngle(a: Pt, b: Pt, c: Pt, d: Pt, t: number): number {
  const u = 1 - t;
  const dx = 3 * u * u * (b[0] - a[0]) + 6 * u * t * (c[0] - b[0]) + 3 * t * t * (d[0] - c[0]);
  const dy = 3 * u * u * (b[1] - a[1]) + 6 * u * t * (c[1] - b[1]) + 3 * t * t * (d[1] - c[1]);
  return Math.atan2(dy, dx);
}

/** A pointed leaf that starts at `base` and grows in direction `angle` (radians). */
function leafD(base: Pt, angle: number, len: number, half: number): string {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const p = (x: number, y: number) => `${r1(base[0] + x * cos - y * sin)} ${r1(base[1] + x * sin + y * cos)}`;
  return `M${p(0, 0)} C${p(len * 0.22, -half * 1.15)} ${p(len * 0.64, -half * 1.05)} ${p(len, 0)} C${p(len * 0.68, half * 0.95)} ${p(len * 0.26, half * 1.05)} ${p(0, 0)}Z`;
}

/** A stem that tapers from w0 to w1 along the curve, as a filled outline with the same winding as the leaves. */
function stemD(a: Pt, b: Pt, c: Pt, d: Pt, w0: number, w1: number, steps = 28): string {
  const one: Pt[] = [];
  const two: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = bez(a, b, c, d, t);
    const ang = bezAngle(a, b, c, d, t);
    const w = (w0 + (w1 - w0) * t) / 2;
    const nx = -Math.sin(ang) * w;
    const ny = Math.cos(ang) * w;
    one.push([x - nx, y - ny]);
    two.push([x + nx, y + ny]);
  }
  const pts = [...one, ...two.reverse()];
  return `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(" L")}Z`;
}

/** Small leaf glyph used as a separator or marker. */
export function LeafMark({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M3 21C3 11 9 4 21 3c0 11-7 17-18 18Z" fill="currentColor" opacity="0.9" />
      <path d="M4 20 16 8" stroke="var(--color-paper)" strokeOpacity="0.5" strokeWidth="1" fill="none" />
    </svg>
  );
}

/** Line-art fern frond that draws itself when revealed. Leaflets sit exactly on the curved stem. */
export function Fern({
  className,
  style,
  leaflets = 12,
  seed = 7,
}: {
  className?: string;
  style?: CSSProperties;
  leaflets?: number;
  seed?: number;
}) {
  const rnd = prng(seed);
  const A: Pt = [100, 396];
  const B: Pt = [114, 290];
  const C: Pt = [86, 160];
  const D: Pt = [106, 22];
  const items = [];
  for (let i = 0; i < leaflets; i++) {
    const t = 0.07 + (i / leaflets) * 0.85;
    const base = bez(A, B, C, D, t);
    const tan = bezAngle(A, B, C, D, t);
    const spread = (62 - t * 24) * DEG;
    const len = 76 * (1 - t * 0.72) * (0.94 + rnd() * 0.12);
    const half = len * 0.2;
    items.push(
      <path key={`l${i}`} d={leafD(base, tan - spread, len, half)} pathLength={1} style={{ "--d": `${300 + i * 90}ms` } as CSSProperties} />,
      <path key={`r${i}`} d={leafD(base, tan + spread, len, half)} pathLength={1} style={{ "--d": `${340 + i * 90}ms` } as CSSProperties} />,
    );
  }
  items.push(
    <path key="tip" d={leafD(D, bezAngle(A, B, C, D, 1), 26, 5.5)} pathLength={1} style={{ "--d": `${300 + leaflets * 90}ms` } as CSSProperties} />,
  );
  return (
    <svg
      viewBox="0 0 200 400"
      className={`draw ${className ?? ""}`}
      style={{ "--len": 1, ...style } as CSSProperties}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={`M${A.join(" ")} C${B.join(" ")} ${C.join(" ")} ${D.join(" ")}`} pathLength={1} />
      {items}
    </svg>
  );
}

/**
 * A leafy branch silhouette for decorative corners. Leaves alternate along a tapering stem and shrink
 * towards the tip. Everything is one path, so overlaps never darken when the colour is translucent.
 */
export function Branch({ className, style, seed = 3, leaves = 13 }: { className?: string; style?: CSSProperties; seed?: number; leaves?: number }) {
  const rnd = prng(seed);
  const A: Pt = [16, 70];
  const B: Pt = [170, 74];
  const C: Pt = [330, 126];
  const D: Pt = [500, 164];
  const parts = [stemD(A, B, C, D, 5, 1.4)];
  for (let i = 0; i < leaves; i++) {
    const t = 0.06 + (i / leaves) * 0.88 + (rnd() - 0.5) * 0.02;
    const base = bez(A, B, C, D, t);
    const tan = bezAngle(A, B, C, D, t);
    const side = i % 2 === 0 ? -1 : 1;
    const angle = tan + side * (38 + rnd() * 14) * DEG;
    const len = (80 - t * 36) * (0.88 + rnd() * 0.24);
    parts.push(leafD(base, angle, len, len * 0.29));
  }
  parts.push(leafD(D, bezAngle(A, B, C, D, 1) - 4 * DEG, 46, 13));
  return (
    <svg viewBox="0 -20 560 260" className={className} style={style} aria-hidden="true" focusable="false" fill="currentColor">
      <path d={parts.join(" ")} />
    </svg>
  );
}

/** A handful of leaves drifting down slowly. Pure CSS animation. */
export function FallingLeaves({ count = 6, className }: { count?: number; className?: string }) {
  const rnd = prng(11);
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const left = 8 + rnd() * 84;
        const delay = -(rnd() * 14);
        const duration = 13 + rnd() * 10;
        const size = 10 + rnd() * 12;
        return (
          <span
            key={i}
            className="absolute top-0 block animate-fall"
            style={{ left: `${left}%`, animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
          >
            <LeafMark style={{ width: size, height: size, color: i % 3 === 0 ? "var(--color-honey)" : "var(--color-moss-400)" }} />
          </span>
        );
      })}
    </div>
  );
}

/** Concentric tree-ring lines, a quiet background texture. */
export function TreeRings({ className }: { className?: string }) {
  const rnd = prng(5);
  const rings = Array.from({ length: 11 }, (_, i) => {
    const r = 30 + i * 26;
    const pts = Array.from({ length: 48 }, (_, k) => {
      const a = (k / 48) * Math.PI * 2;
      const wobble = 1 + (rnd() - 0.5) * 0.05;
      return `${200 + Math.cos(a) * r * wobble},${200 + Math.sin(a) * r * 0.9 * wobble}`;
    });
    return <polygon key={i} points={pts.join(" ")} />;
  });
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="0.8">
      {rings}
    </svg>
  );
}
