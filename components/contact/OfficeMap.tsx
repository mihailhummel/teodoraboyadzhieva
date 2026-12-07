"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

/** Live OpenStreetMap map with a custom leaf pin. Loads Leaflet only when the map scrolls near view. */
export function OfficeMap({ lat, lng, label, title }: { lat: number; lng: number; label: string; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !ref.current) return;
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    void import("leaflet").then((L) => {
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false, zoomControl: false, attributionControl: true }).setView([lat, lng], 16);
      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      const icon = L.divIcon({
        className: "",
        iconSize: [44, 56],
        iconAnchor: [22, 54],
        popupAnchor: [0, -50],
        html: `<svg width="44" height="56" viewBox="0 0 44 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M22 55C22 55 3 35 3 21.5 3 10.7 11.5 2 22 2s19 8.7 19 19.5C41 35 22 55 22 55Z" fill="#22502e"/><path d="M14 29c0-8 5-13 15-14-1 9-6 14-15 14Z" fill="#f6f2e9"/><path d="M15 28l9-9" stroke="#22502e" stroke-width="1"/></svg>`,
      });
      L.marker([lat, lng], { icon, title: label, alt: label, keyboard: true }).addTo(map).bindPopup(`<strong>${label.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`)}</strong>`);
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [visible, lat, lng, label]);

  return (
    <div className="map-tint relative h-full w-full">
      <div ref={ref} className="h-full min-h-[22rem] w-full" role="region" aria-label={title} />
      {!visible && <div className="absolute inset-0 animate-pulse bg-[#eef0ec]" aria-hidden="true" />}
    </div>
  );
}
