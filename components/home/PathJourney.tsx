"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const TRAIL = "M0 10 C 200 10, 260 50, 412 46 S 640 4, 826 16 S 1040 58, 1200 36";
/** Where the trail passes each column start, in rem from the top of the 4rem band (marker centred). */
const MARKER_TOP = ["0.05rem", "2.3rem", "0.42rem"];

/** A forest trail that draws itself with scroll and reveals the three steps of starting therapy. */
export function PathJourney({ steps }: { steps: Array<{ title: string; text: string }> }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.9 - rect.top) / (rect.height + vh * 0.25)));
      el.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="relative" style={{ "--p": 0 } as CSSProperties}>
      {/* Desktop trail: a winding path through the three markers, drawn by scroll */}
      <svg viewBox="0 0 1200 64" className="absolute left-0 top-0 hidden h-16 w-full md:block" preserveAspectRatio="none" aria-hidden="true">
        <path d={TRAIL} fill="none" stroke="rgba(182,205,163,0.28)" strokeWidth="1.5" strokeDasharray="2 8" />
        <path
          d={TRAIL}
          fill="none"
          stroke="var(--color-honey)"
          strokeWidth="1.5"
          pathLength={1}
          style={{ strokeDasharray: 1, strokeDashoffset: "calc(1 - var(--p))" }}
        />
      </svg>
      {/* Mobile trail */}
      <div className="absolute bottom-0 left-[0.55rem] top-2 w-px bg-sage-300/15 md:hidden" aria-hidden="true">
        <div className="h-full origin-top bg-honey" style={{ transform: "scaleY(var(--p))" }} />
      </div>
      <ol className="relative grid gap-12 md:grid-cols-3 md:gap-10">
        {steps.map((step, i) => {
          const threshold = (i + 0.4) / steps.length;
          return (
            <li
              key={step.title}
              className="relative pl-10 transition-all duration-700 md:pl-0 md:pt-20"
              style={{
                ["--mt" as string]: MARKER_TOP[i] ?? "0rem",
                opacity: `clamp(0.25, calc((var(--p) - ${threshold - 0.25}) * 4), 1)`,
                transform: `translateY(clamp(0px, calc((${threshold} - var(--p)) * 80px), 24px))`,
              }}
            >
              <span
                className="absolute left-0 top-1.5 block h-[1.15rem] w-[1.15rem] rounded-[0_70%_0_70%] border border-honey bg-forest-800 md:top-[var(--mt)]"
                aria-hidden="true"
              />
              <h3 className="font-display text-[1.65rem] leading-tight text-paper">{step.title}</h3>
              <p className="mt-3 max-w-sm text-[1.05rem] leading-relaxed text-sage-100">{step.text}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
