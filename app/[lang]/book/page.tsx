import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { Booking } from "@/components/booking/BookingSection";
import { Prices } from "@/components/sections/Prices";
import { FaqList } from "@/components/sections/FaqList";
import { faq, fillFaq } from "@/lib/content/faq";
import { href, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getSettings } from "@/lib/store/settings";
import { buildMetadata, pageAlternates } from "@/lib/seo";
import { formatPhone, telHref } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/[lang]/book">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildMetadata({
    locale: lang,
    title: lang === "bg" ? "Запазете час при психолог в Шумен онлайн" : "Book a session with a psychologist in Shumen",
    description:
      lang === "bg"
        ? "Изберете вид консултация, ден и свободен час. Записването отнема минута, а потвърждението идва веднага по имейл. Присъствено в Шумен или онлайн."
        : "Choose the type of session, a day and a free time. Booking takes a minute and the confirmation arrives straight away by email. In Shumen or online.",
    path: href(lang, "book"),
    alternates: pageAlternates("book"),
  });
}

export default async function BookPage({ params }: PageProps<"/[lang]/book">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const settings = await getSettings();
  const crumbs = [
    { name: t.common.breadcrumbHome, path: href(lang, "home") },
    { name: t.nav.book, path: href(lang, "book") },
  ];
  const questions = [faq[0], faq[1], faq[faq.length - 1]].filter(Boolean).map((f) => fillFaq(f, settings));

  return (
    <>
      <PageHero title={t.home.bookingTitle} lead={t.home.bookingLead} crumbs={crumbs} compact>
        <a href={telHref(settings.contact.phone)} className="group inline-block">
          <span className="block text-[0.95rem] text-muted">{t.common.callUs}</span>
          <span className="mt-1 block font-display text-[1.8rem] leading-none text-forest-900 transition-colors group-hover:text-moss-500">
            {formatPhone(settings.contact.phone, lang)}
          </span>
        </a>
      </PageHero>
      <section id="booking" className="bg-paper-2 py-12 lg:py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Booking locale={lang} settings={settings} />
        </div>
      </section>
      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-16 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
          <div data-reveal>
            <h2 className="display-md text-forest-900">{t.services.pricesTitle}</h2>
            <div className="mt-8">
              <Prices locale={lang} settings={settings} />
            </div>
          </div>
          <div data-reveal>
            <h2 className="display-md text-forest-900">{t.home.faqTitle}</h2>
            <div className="mt-8">
              <FaqList items={questions} locale={lang} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
