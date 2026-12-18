/**
 * One observer for the whole page. Elements with [data-reveal] and svg.draw start hidden in CSS
 * and are animated in with the Web Animations API when they enter the viewport.
 *
 * It runs as a small inline script at the end of <body>, so it starts as soon as the HTML has
 * arrived instead of waiting for the JavaScript bundle to download and hydrate. On a slow phone
 * connection that is the difference between sections appearing immediately and staying blank
 * for a second or two. Nothing is written to the DOM (only animations), so React hydration is
 * never disturbed. A MutationObserver picks up content added by client-side navigation.
 */
const script = `(() => {
  if (window.__reveal) return;
  window.__reveal = true;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  function delayOf(el) {
    var raw = getComputedStyle(el).getPropertyValue("--d").trim();
    var n = parseFloat(raw);
    if (isNaN(n)) return 0;
    return /ms$/.test(raw) ? n : /s$/.test(raw) ? n * 1000 : n;
  }
  function reveal(el) {
    if (el instanceof SVGSVGElement && el.classList.contains("draw")) {
      el.querySelectorAll("path, line, circle, ellipse").forEach(function (shape) {
        var start = getComputedStyle(shape).strokeDashoffset || "1";
        shape.animate([{ strokeDashoffset: start }, { strokeDashoffset: "0" }], { duration: 2000, delay: delayOf(shape), easing: EASE, fill: "forwards" });
      });
      return;
    }
    var v = el.getAttribute("data-reveal");
    var from = v === "fade"
      ? { opacity: 0, filter: "blur(5px)" }
      : v === "left"
        ? { opacity: 0, transform: "translate3d(-30px, 0, 0)", filter: "blur(5px)" }
        : { opacity: 0, transform: "translate3d(0, 26px, 0)", filter: "blur(5px)" };
    el.animate([from, { opacity: 1, transform: "none", filter: "none" }], { duration: 800, delay: delayOf(el) * 0.6, easing: EASE, fill: "forwards" });
  }
  var seen = new WeakSet();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting || seen.has(entry.target)) return;
      seen.add(entry.target);
      io.unobserve(entry.target);
      reveal(entry.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
  function watch(el) { if (!seen.has(el)) io.observe(el); }
  function scan(root) { root.querySelectorAll && root.querySelectorAll("[data-reveal], svg.draw").forEach(watch); }
  scan(document);
  new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      m.addedNodes.forEach(function (node) {
        if (node instanceof Element) {
          if (node.matches("[data-reveal], svg.draw")) watch(node);
          scan(node);
        }
      });
    });
  }).observe(document.body, { childList: true, subtree: true });
})();`;

export function RevealObserver() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
