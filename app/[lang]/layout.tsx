import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";
import "../globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { JsonLd } from "@/components/ui/JsonLd";
import { getSettings } from "@/lib/store/settings";
import { isLocale, locales, htmlLang } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { businessJsonLd, websiteJsonLd } from "@/lib/seo";
import { SITE, SITE_URL } from "@/lib/site";

const display = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#122318",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const settings = await getSettings();
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.homeTitle, template: `%s | ${t.meta.titleSuffix}` },
    description: t.meta.homeDescription,
    applicationName: SITE.brand[lang],
    authors: [{ name: lang === "bg" ? "Теодора Бояджиева" : "Teodora Boyadzhieva" }],
    creator: lang === "bg" ? "Теодора Бояджиева" : "Teodora Boyadzhieva",
    formatDetection: { telephone: true, email: true, address: true },
    manifest: "/manifest.webmanifest",
    verification: settings.seo.googleVerification ? { google: settings.seo.googleVerification } : undefined,
    other: {
      "geo.region": "BG-27",
      "geo.placename": lang === "bg" ? "Шумен" : "Shumen",
      "geo.position": `${settings.contact.lat};${settings.contact.lng}`,
      ICBM: `${settings.contact.lat}, ${settings.contact.lng}`,
    },
  };
}

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [settings, year] = await Promise.all([getSettings(), currentYear()]);
  const t = getDictionary(lang);

  return (
    <html lang={htmlLang[lang]} className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen bg-paper antialiased">
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}.draw path{stroke-dashoffset:0!important}`}</style>
        </noscript>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-paper focus:px-4 focus:py-2 focus:text-forest-900"
        >
          {t.nav.skip}
        </a>
        <Header locale={lang} settings={settings} />
        <main id="main">{children}</main>
        <Footer locale={lang} settings={settings} year={year} />
        <RevealObserver />
        <JsonLd data={[businessJsonLd(settings, lang), websiteJsonLd(lang)]} />
      </body>
    </html>
  );
}
