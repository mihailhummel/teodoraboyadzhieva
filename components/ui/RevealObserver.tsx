"use client";

import { useEffect } from "react";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function delayOf(el: Element): number {
  const raw = getComputedStyle(el).getPropertyValue("--d").trim();
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return 0;
  return raw.endsWith("ms") ? n : raw.endsWith("s") ? n * 1000 : n;
}

function reveal(el: Element) {
  if (el instanceof SVGSVGElement && el.classList.contains("draw")) {
    el.querySelectorAll("path, line, circle, ellipse").forEach((shape) => {
      const start = getComputedStyle(shape).strokeDashoffset || "1";
      shape.animate([{ strokeDashoffset: start }, { strokeDashoffset: "0" }], {
        duration: 2400,
        delay: delayOf(shape),
        easing: EASE,
        fill: "forwards",
      });
    });
    return;
  }
  const variant = el.getAttribute("data-reveal");
  const from =
    variant === "fade"
      ? { opacity: 0, filter: "blur(5px)" }
      : variant === "left"
        ? { opacity: 0, transform: "translate3d(-30px, 0, 0)", filter: "blur(5px)" }
        : { opacity: 0, transform: "translate3d(0, 26px, 0)", filter: "blur(5px)" };
  el.animate([from, { opacity: 1, transform: "none", filter: "none" }], {
    duration: 1100,
    delay: delayOf(el),
    easing: EASE,
    fill: "forwards",
  });
}

/**
 * One observer for the whole page. Elements with [data-reveal] and svg.draw start hidden in CSS
 * and are animated in with the Web Animations API when they enter the viewport.
 * Nothing is written to the DOM, so React hydration is never disturbed.
 */
export function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || seen.has(entry.target)) continue;
          seen.add(entry.target);
          io.unobserve(entry.target);
          reveal(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    const watch = (el: Element) => {
      if (!seen.has(el)) io.observe(el);
    };
    const scan = (root: ParentNode) => root.querySelectorAll?.("[data-reveal], svg.draw").forEach(watch);
    scan(document);
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node instanceof Element) {
            if (node.matches("[data-reveal], svg.draw")) watch(node);
            scan(node);
          }
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
