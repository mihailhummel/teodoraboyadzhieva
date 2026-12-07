import type { CSSProperties } from "react";

/* Deterministic pseudo-random, so server output is stable between renders. */
function prng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const leafPath = (len: number, width: number) =>
  `M0 0 C ${len * 0.25} ${-width}, ${len * 0.75} ${-width}, ${len} 0 C ${len * 0.75} ${width}, ${len * 0.25} ${width}, 0 0 Z`;

/** Small leaf glyph used as a separator or marker. */
export function LeafMark({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M3 21C3 11 9 4 21 3c0 11-7 17-18 18Z" fill="currentColor" opacity="0.9" />
      <path d="M4 20 16 8" stroke="var(--color-paper)" strokeOpacity="0.5" strokeWidth="1" fill="none" />
    </svg>
  );
}

/** Line-art fern frond that draws itself when revealed. */
export function Fern({
  className,
  style,
  leaflets = 13,
  seed = 7,
}: {
  className?: string;
  style?: CSSProperties;
  leaflets?: number;
  seed?: number;
}) {
  const rnd = prng(seed);
  const items = [];
  for (let i = 0; i < leaflets; i++) {
    const t = i / leaflets;
    const y = 380 - t * 340;
    const x = 100 + Math.sin(t * 2.4) * 22;
    const len = 78 * (1 - t * 0.78) + rnd() * 6;
    const w = len * 0.22;
    const angle = 28 + t * 18;
    items.push(
      <g key={`l${i}`} transform={`translate(${x} ${y}) rotate(${-180 + angle})`}>
        <path d={leafPath(len, w)} pathLength={1} style={{ "--d": `${300 + i * 90}ms` } as CSSProperties} />
      </g>,
      <g key={`r${i}`} transform={`translate(${x} ${y}) rotate(${-angle})`}>
        <path d={leafPath(len, w)} pathLength={1} style={{ "--d": `${340 + i * 90}ms` } as CSSProperties} />
      </g>,
    );
  }
  return (
    <svg
      viewBox="0 0 200 400"
      className={`draw ${className ?? ""}`}
      style={{ "--len": 1, ...style } as CSSProperties}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M100 395 C 118 300, 82 200, 112 40" pathLength={1} />
      {items}
    </svg>
  );
}

/** A soft branch silhouette for decorative corners. */
export function Branch({ className, style, seed = 3, leaves = 16 }: { className?: string; style?: CSSProperties; seed?: number; leaves?: number }) {
  const rnd = prng(seed);
  const shapes = [];
  for (let i = 0; i < leaves; i++) {
    const t = i / leaves;
    const x = 20 + t * 460;
    const y = 60 + Math.sin(t * 3.1) * 40 + t * 70;
    const side = i % 2 === 0 ? -1 : 1;
    const len = 60 + rnd() * 50 - t * 20;
    const rot = side * (35 + rnd() * 30) + t * 20;
    shapes.push(<path key={i} d={leafPath(len, len * 0.32)} transform={`translate(${x} ${y}) rotate(${rot})`} />);
  }
  return (
    <svg viewBox="0 0 520 260" className={className} style={style} aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M10 60 C 160 70, 300 120, 500 150" stroke="currentColor" strokeWidth="3" fill="none" />
      {shapes}
    </svg>
  );
}

/** Blurred leaf shadows that sway over the hero, like light through a canopy. */
export function Canopy({ className }: { className?: string }) {
  const rnd = prng(42);
  const clusters = [
    { cx: 140, cy: 60, n: 26, r: 170 },
    { cx: 980, cy: 30, n: 32, r: 210 },
    { cx: 1180, cy: 260, n: 18, r: 150 },
  ];
  const leaves = clusters.flatMap((c, ci) =>
    Array.from({ length: c.n }, (_, i) => {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * c.r;
      const x = c.cx + Math.cos(a) * d;
      const y = c.cy + Math.sin(a) * d * 0.7;
      const len = 46 + rnd() * 52;
      return <path key={`${ci}-${i}`} d={leafPath(len, len * 0.34)} transform={`translate(${x} ${y}) rotate(${rnd() * 360})`} />;
    }),
  );
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" focusable="false">
      <defs>
        <filter id="canopy-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <g filter="url(#canopy-blur)" fill="#06110a">
        {leaves}
      </g>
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
