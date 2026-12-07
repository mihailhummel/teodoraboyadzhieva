import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { isLocale } from "@/lib/i18n/config";

export async function generateStaticParams() {
  return [{ lang: "bg" }, { lang: "en" }];
}

const copy = {
  bg: {
    eyebrow: "ПСИХОЛОГ И ПСИХОТЕРАПЕВТ",
    name: "Теодора Бояджиева",
    line: "Реални решения за реален живот",
    place: "Шумен и онлайн",
  },
  en: {
    eyebrow: "PSYCHOLOGIST AND PSYCHOTHERAPIST",
    name: "Teodora Boyadzhieva",
    line: "Real solutions for real life",
    place: "Shumen, Bulgaria and online",
  },
};

export async function GET(_request: Request, { params }: RouteContext<"/api/og/[lang]">) {
  const { lang } = await params;
  const t = copy[isLocale(lang) ? lang : "bg"];
  const dir = join(process.cwd(), "assets", "fonts");
  const [serifCyr, serifLat, sansCyr, sansLat, logo] = await Promise.all([
    readFile(join(dir, "cormorant-garamond-cyrillic-600-normal.woff")),
    readFile(join(dir, "cormorant-garamond-latin-600-normal.woff")),
    readFile(join(dir, "manrope-cyrillic-500-normal.woff")),
    readFile(join(dir, "manrope-latin-500-normal.woff")),
    readFile(join(process.cwd(), "public", "images", "logo.png")),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(150deg, #0d1912 0%, #163020 55%, #1d3a28 100%)",
          color: "#f6f2e9",
          fontFamily: "Manrope",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -140,
            top: -180,
            width: 620,
            height: 620,
            borderRadius: 620,
            background: "radial-gradient(circle, rgba(231,207,156,0.28), rgba(231,207,156,0) 65%)",
          }}
        />
        <svg width="520" height="630" viewBox="0 0 520 630" style={{ position: "absolute", right: -40, top: 0 }}>
          <g fill="none" stroke="rgba(180,195,166,0.22)" strokeWidth="2">
            <path d="M260 640 C 290 470, 220 300, 300 40" />
            {Array.from({ length: 11 }, (_, i) => {
              const y = 600 - i * 52;
              const x = 262 + Math.sin(i / 2.2) * 26;
              const len = 150 - i * 9;
              return (
                <g key={i}>
                  <path d={`M${x} ${y} C ${x - len * 0.3} ${y - 40}, ${x - len * 0.8} ${y - 50}, ${x - len} ${y - 70}`} />
                  <path d={`M${x} ${y} C ${x + len * 0.3} ${y - 40}, ${x + len * 0.8} ${y - 50}, ${x + len} ${y - 70}`} />
                </g>
              );
            })}
          </g>
        </svg>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={72} height={85} alt="" />
            <div style={{ display: "flex", fontSize: 22, letterSpacing: 5, color: "#b4c3a6" }}>{t.eyebrow}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: 104, lineHeight: 1, letterSpacing: -2 }}>{t.name}</div>
            <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: 54, color: "#e7cf9c", marginTop: 22 }}>{t.line}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 26, color: "#d2dbc6" }}>
            <div style={{ width: 48, height: 2, background: "#d1a95e" }} />
            {t.place}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Cormorant", data: serifCyr, weight: 600, style: "normal" },
        { name: "Cormorant", data: serifLat, weight: 600, style: "normal" },
        { name: "Manrope", data: sansCyr, weight: 500, style: "normal" },
        { name: "Manrope", data: sansLat, weight: 500, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" },
    },
  );
}
