import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { privacySections, privacyUpdated } from "@/lib/content/privacy";
import { href, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getSettings } from "@/lib/store/settings";
import { buildMetadata, pageAlternates } from "@/lib/seo";
import { formatDate, formatPhone } from "@/lib/format";
import { SITE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return buildMetadata({
    locale: lang,
    title: t.privacy.title,
    description:
      lang === "bg"
        ? "Как се събират, използват и пазят личните данни при записване на час и при контакт през сайта."
        : "How personal data is collected, used and protected when you book or get in touch through this website.",
    path: href(lang, "privacy"),
    alternates: pageAlternates("privacy"),
  });
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const settings = await getSettings();
  const c = settings.contact;
  const fill = (s: string) =>
    s
      .replace("{controller}", SITE.fullName[lang])
      .replace("{address}", `${c.street[lang]}, ${c.office[lang]}, ${c.postalCode} ${c.city[lang]}`)
      .replace("{email}", c.email)
      .replace("{phone}", formatPhone(c.phone, lang));
  const crumbs = [
    { name: t.common.breadcrumbHome, path: href(lang, "home") },
    { name: t.privacy.title, path: href(lang, "privacy") },
  ];
  return (
    <>
      <PageHero title={t.privacy.title} crumbs={crumbs} compact />
      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <p className="text-[0.92rem] text-muted">
            {lang === "bg" ? "Последна актуализация" : "Last updated"}: {formatDate(privacyUpdated, lang)}
          </p>
          <div className="prose-leaf mt-8">
            {privacySections.map((s) => (
              <section key={s.title.bg} id={s.id} className={s.id ? "scroll-mt-28" : undefined}>
                <h2>{s.title[lang]}</h2>
                {s.paragraphs[lang].map((p, i) => (
                  <p key={i} className="mt-4">
                    {fill(p)}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
