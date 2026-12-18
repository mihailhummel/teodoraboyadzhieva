import { getSettings } from "@/lib/store/settings";
import { getPublishedArticles, localizeArticle } from "@/lib/store/articles";
import { services } from "@/lib/content/services";
import { about } from "@/lib/content/about";
import { articleHref, href, serviceHref } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { formatPhone, formatPrice, scheduleRows } from "@/lib/format";
import { absoluteUrl, SITE } from "@/lib/site";

/**
 * /llms.txt (https://llmstxt.org): a plain summary of the practice for AI assistants, so that
 * answers about "psychologist in Shumen" quote correct facts and link to the right pages.
 * Built from the same settings, services and articles as the site, so it never goes stale.
 */
export async function GET() {
  const [settings, articles] = await Promise.all([getSettings(), getPublishedArticles()]);
  const c = settings.contact;
  const bg = getDictionary("bg");
  const url = (path: string) => (path === "/" ? absoluteUrl("/").replace(/\/$/, "") : absoluteUrl(path));
  const hours = scheduleRows(settings.booking.weekly, bg.weekdays, "bg")
    .filter((r) => r.hours)
    .map((r) => `- ${r.label}: ${r.hours.replace(/, /g, " и ")}`);
  const prices = settings.prices.map(
    (p) => `- ${p.name.bg}, ${p.durationMin} мин.: ${formatPrice(p.price, settings, "bg")}${p.note.bg ? ` (${p.note.bg})` : ""}`,
  );

  const lines = [
    `# ${SITE.brand.bg}`,
    "",
    `> ${SITE.fullName.bg} е ${SITE.role.bg.toLowerCase()} в Шумен, България. Консултации в кабинета в Шумен и онлайн, за възрастни, двойки, семейства, деца и тийнейджъри. Членува в Дружеството на психолозите в България (рег. № ${SITE.dpbNumber}). Часове се запазват онлайн на ${url(href("bg", "book"))}.`,
    "",
    `English summary: ${SITE.fullName.en} is a ${SITE.role.en.toLowerCase()} in Shumen, Bulgaria, offering sessions in her office and online, in Bulgarian. Sessions can be booked online at ${url(href("en", "book"))}.`,
    "",
    "## Контакти",
    "",
    `- Адрес: ${c.street.bg}, ${c.office.bg}, ${c.postalCode} ${c.city.bg}`,
    `- Телефон и Viber: ${formatPhone(c.phone, "bg")}`,
    `- Имейл: ${c.email}`,
    `- Онлайн записване: ${url(href("bg", "book"))}`,
    `- Карта: https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`,
    "",
    "## Работно време",
    "",
    ...hours,
    "",
    "## Цени",
    "",
    ...prices,
    "",
    "## Услуги",
    "",
    ...services.map((s) => `- [${s.title.bg}](${url(serviceHref("bg", s.id))}): ${s.short.bg}`),
    "",
    "## Подходи",
    "",
    ...about.methods.map((m) => `- ${m.bg}`),
    "",
    "## Членства",
    "",
    ...about.memberships.map((m) => `- ${m.href ? `[${m.bg}](${m.href})` : m.bg}`),
    "",
    "## Основни страници",
    "",
    `- [Начало](${url(href("bg", "home"))})`,
    `- [За мен](${url(href("bg", "about"))}): образование, опит и подход`,
    `- [Услуги и цени](${url(href("bg", "services"))})`,
    `- [Запазете час](${url(href("bg", "book"))}): свободните часове в реално време`,
    `- [Въпроси](${url(href("bg", "faq"))}): първата среща, продължителност, конфиденциалност`,
    `- [Контакти](${url(href("bg", "contact"))})`,
    `- [Статии](${url(href("bg", "articles"))})`,
    "",
    "## Статии",
    "",
    ...articles.map((a) => {
      const t = localizeArticle(a, "bg").t;
      return `- [${t.title}](${url(articleHref("bg", a.slug))}): ${t.excerpt}`;
    }),
    "",
    "## Optional",
    "",
    `- [English version of the site](${url(href("en", "home"))})`,
    `- [Политика за поверителност](${url(href("bg", "privacy"))})`,
    "",
    "При спешна ситуация или мисли за самонараняване: телефон 112.",
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
