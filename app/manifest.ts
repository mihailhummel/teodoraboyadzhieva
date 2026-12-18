import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Психолог Теодора Бояджиева, Шумен",
    short_name: "Т. Бояджиева",
    description: "Психолог и психотерапевт в Шумен и онлайн. Запазете час онлайн.",
    id: "/",
    start_url: "/",
    scope: "/",
    categories: ["health", "medical"],
    display: "standalone",
    background_color: "#f6f2e9",
    theme_color: "#1c4326",
    lang: "bg",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
