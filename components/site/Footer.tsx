import Image from "next/image";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/site/Analytics";
import { href, serviceHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { services } from "@/lib/content/services";
import { SITE } from "@/lib/site";
import { formatPhone, scheduleRows, telHref } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { Branch } from "@/components/ui/botanicals";

const socialNames: Record<keyof Settings["social"], string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  tiktok: "TikTok",
};

export function SocialLinks({ settings, className = "" }: { settings: Settings; className?: string }) {
  const entries = (Object.keys(socialNames) as Array<keyof Settings["social"]>).filter((k) => settings.social[k]);
  if (!entries.length) return null;
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {entries.map((k) => (
        <li key={k}>
          <a href={settings.social[k]} target="_blank" rel="noopener noreferrer me" className="vine-link text-[0.95rem]">
            {socialNames[k]}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Footer({ locale, settings, year }: { locale: Locale; settings: Settings; year: number }) {
  const t = getDictionary(locale);
  const c = settings.contact;
  const rows = scheduleRows(settings.booking.weekly, t.weekdays, locale).filter((r) => r.hours);
  return (
    <footer className="on-dark grain relative isolate overflow-x-clip bg-night text-sage-100">
      {/*
        A leafy sprig that grows out of the green call-to-action band, sweeps along its lower-left corner and ends in
        the footer's top margin. Shown only on laptops and only when that band ends the page (see globals.css).
        One translucent colour, so the same leaves read correctly on both backgrounds.
      */}
      <div className="footer-branch pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden" aria-hidden="true">
        <Branch className="footer-branch__sprig absolute w-[28rem] max-w-none rotate-[6deg] text-forest-600/65" seed={4} leaves={18} />
      </div>
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 md:pt-20">
        <div className="grid gap-12 border-b border-sage-300/15 pb-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-4">
              <Image src={SITE.logo} alt="" width={309} height={364} className="h-16 w-auto" sizes="64px" />
              <div>
                <p className="font-display text-2xl text-paper">{SITE.name[locale]}</p>
                <p className="mt-1 text-[0.95rem] text-sage-200">{SITE.role[locale]}</p>
              </div>
            </div>
            <p className="mt-7 max-w-sm font-display text-[1.45rem] leading-snug text-paper/90">{t.footer.tagline}</p>
          </div>

          <nav aria-label={t.footer.navTitle}>
            <h2 className="font-display text-[1.3rem] text-paper">{t.footer.navTitle}</h2>
            <ul className="mt-5 space-y-2 text-[1rem]">
              {(
                [
                  ["home", t.nav.home],
                  ["about", t.nav.about],
                  ["services", t.nav.services],
                  ["articles", t.nav.articles],
                  ["faq", t.nav.faq],
                  ["contact", t.nav.contact],
                  ["book", t.nav.book],
                ] as const
              ).map(([key, label]) => (
                <li key={key}>
                  <Link href={href(locale, key)} className="transition-colors hover:text-paper">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t.footer.servicesTitle}>
            <h2 className="font-display text-[1.3rem] text-paper">{t.footer.servicesTitle}</h2>
            <ul className="mt-5 space-y-2 text-[1rem]">
              {services.map((s) => (
                <li key={s.id}>
                  <Link href={serviceHref(locale, s.id)} className="transition-colors hover:text-paper">
                    {s.menuTitle[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-display text-[1.3rem] text-paper">{t.footer.contactTitle}</h2>
            <address className="mt-5 space-y-4 text-[1rem] not-italic">
              <a href={telHref(c.phone)} className="block font-display text-[1.7rem] leading-none text-paper transition-colors hover:text-honey-soft">
                {formatPhone(c.phone, locale)}
              </a>
              <a href={`mailto:${c.email}`} className="block break-all transition-colors hover:text-paper">
                {c.email}
              </a>
              <p>
                {c.street[locale]}, {c.office[locale]}
                <br />
                {c.postalCode} {c.city[locale]}
              </p>
              {rows.length > 0 && (
                <dl className="space-y-1 text-[0.95rem]">
                  {rows.map((r) => (
                    <div key={r.label} className="flex justify-between gap-4 border-b border-sage-300/10 pb-1">
                      <dt>{r.label}</dt>
                      <dd className="text-right tabular-nums text-paper/90">
                      {r.hours.split(", ").map((h) => (
                        <span key={h} className="block whitespace-nowrap">
                          {h}
                        </span>
                      ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </address>
            <SocialLinks settings={settings} className="mt-6 text-paper" />
          </div>
        </div>

        <p className="mt-8 max-w-3xl text-[0.92rem] leading-relaxed text-sage-200/90">{t.footer.emergency}</p>
        <div className="mt-6 flex flex-col gap-3 text-[0.9rem] text-sage-200/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.fullName[locale]}. {t.footer.rights}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={href(locale, "privacy")} className="transition-colors hover:text-paper">
              {t.footer.privacy}
            </Link>
            <CookieSettingsButton label={t.consent.settings} className="cursor-pointer transition-colors hover:text-paper" />
            <Link href="/adminpanel" rel="nofollow" prefetch={false} className="transition-colors hover:text-paper">
              {t.footer.login}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
