import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { FaqList } from "@/components/sections/FaqList";
import { CtaBand } from "@/components/sections/CtaBand";
import { JsonLd } from "@/components/ui/JsonLd";
import { faq, fillFaq } from "@/lib/content/faq";
import { href, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getSettings } from "@/lib/store/settings";
import { buildMetadata, faqJsonLd, pageAlternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/faq">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return buildMetadata({
    locale: lang,
    title: lang === "bg" ? "Въпроси за психотерапията и първата среща" : "Questions about therapy and the first session",
    description: t.faqPage.lead,
    path: href(lang, "faq"),
    alternates: pageAlternates("faq"),
  });
}

export default async function FaqPage({ params }: PageProps<"/[lang]/faq">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const settings = await getSettings();
  const items = faq.map((f) => fillFaq(f, settings));
  const crumbs = [
    { name: t.common.breadcrumbHome, path: href(lang, "home") },
    { name: t.nav.faq, path: href(lang, "faq") },
  ];
  return (
    <>
      <PageHero eyebrow={t.faqPage.eyebrow} title={t.faqPage.title} lead={t.faqPage.lead} crumbs={crumbs} compact />
      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-4xl px-5 sm:px-8" data-reveal>
          <FaqList items={items} locale={lang} />
        </div>
      </section>
      <CtaBand locale={lang} settings={settings} />
      <JsonLd data={faqJsonLd(items.map((i) => ({ q: i.q[lang], a: i.a[lang] })))} />
    </>
  );
}
