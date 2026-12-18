"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { checkPassword, clearSessionCookie, requireAdmin, setSessionCookie } from "@/lib/auth/session";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { ARTICLES_TAG, deleteArticle, hasTranslation, readArticles, upsertArticle } from "@/lib/store/articles";
import { pingIndexNow } from "@/lib/indexnow";
import { articleHref, href } from "@/lib/i18n/config";
import { absoluteUrl } from "@/lib/site";
import { SETTINGS_TAG, readSettings, saveSettings } from "@/lib/store/settings";
import { deleteBooking, deleteMessage, getBooking, updateBooking, updateMessage } from "@/lib/store/records";
import { newId, storageErrorMessage } from "@/lib/store/json";
import { deleteCalendarEvent } from "@/lib/booking/google";
import { sanitizeArticleHtml, plainText } from "@/lib/sanitize";
import { slugify } from "@/lib/format";
import { WEEKDAYS, type Article, type Settings } from "@/lib/types";

export type ActionState = { ok?: boolean; error?: string; message?: string } | null;

/* ---------------- Auth ---------------- */

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const ip = clientIp(await headers());
  if (!rateLimit(`login:${ip}`, 8, 15 * 60_000)) {
    return { error: "Твърде много опити. Опитайте отново след 15 минути." };
  }
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    return { error: "Грешна парола." };
  }
  await setSessionCookie();
  redirect("/adminpanel");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/adminpanel/login");
}

/* ---------------- Articles ---------------- */

const localized = (max: number) => z.object({ bg: z.string().max(max), en: z.string().max(max) });

const articleSchema = z.object({
  id: z.string().max(60).optional().default(""),
  slug: z.string().max(90),
  status: z.enum(["draft", "published"]),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  coverImage: z
    .string()
    .max(500)
    .refine((v) => !v || v.startsWith("/media/") || /^https:\/\//.test(v), "Невалиден адрес на изображение"),
  coverAlt: localized(200),
  title: localized(200),
  excerpt: localized(400),
  content: localized(200_000),
  seoTitle: localized(120),
  seoDescription: localized(200),
  tags: z.string().max(300).optional().default(""),
});

export async function saveArticleAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("payload") ?? "{}"));
  } catch {
    return { error: "Невалидни данни." };
  }
  const parsed = articleSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Невалидни данни." };
  const input = parsed.data;
  if (!input.title.bg.trim()) return { error: "Заглавието на български е задължително." };
  const contentBg = sanitizeArticleHtml(input.content.bg);
  if (!plainText(contentBg).trim()) return { error: "Текстът на статията на български е задължителен." };

  const slug = slugify(input.slug || input.title.bg);
  if (!slug) return { error: "Невалиден адрес (slug)." };

  const all = await readArticles();
  const existing = input.id ? all.find((a) => a.id === input.id) : undefined;
  if (all.some((a) => a.slug === slug && a.id !== existing?.id)) {
    return { error: "Вече има статия с този адрес. Изберете друг." };
  }

  const now = new Date().toISOString();
  const publishedAt = existing && existing.publishedAt.slice(0, 10) === input.publishedAt ? existing.publishedAt : `${input.publishedAt}T09:00:00.000Z`;
  const clean = (v: string, max: number) => plainText(v, max);
  const article: Article = {
    id: existing?.id ?? newId("a_"),
    slug,
    status: input.status,
    publishedAt,
    updatedAt: now,
    coverImage: input.coverImage.trim(),
    coverAlt: { bg: clean(input.coverAlt.bg, 200), en: clean(input.coverAlt.en, 200) },
    title: { bg: clean(input.title.bg, 200), en: clean(input.title.en, 200) },
    excerpt: { bg: clean(input.excerpt.bg, 400), en: clean(input.excerpt.en, 400) },
    content: { bg: contentBg, en: sanitizeArticleHtml(input.content.en) },
    seoTitle: { bg: clean(input.seoTitle.bg, 120), en: clean(input.seoTitle.en, 120) },
    seoDescription: { bg: clean(input.seoDescription.bg, 200), en: clean(input.seoDescription.en, 200) },
    tags: input.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12),
  };

  try {
    await upsertArticle(article);
  } catch (error) {
    return { error: storageErrorMessage(error) };
  }
  updateTag(ARTICLES_TAG);
  // A published (or unpublished) article changes the article page, the list and the home page.
  if (article.status === "published" || existing?.status === "published") {
    const paths = [articleHref("bg", article.slug), href("bg", "articles"), href("bg", "home")];
    if (hasTranslation(article, "en")) paths.push(articleHref("en", article.slug), href("en", "articles"));
    if (existing && existing.slug !== article.slug) paths.push(articleHref("bg", existing.slug));
    after(() => pingIndexNow(paths.map((p) => absoluteUrl(p))));
  }
  if (!existing) redirect(`/adminpanel/articles/${article.id}?created=1`);
  return { ok: true, message: article.status === "published" ? "Статията е запазена и публикувана." : "Черновата е запазена." };
}

export async function deleteArticleAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) {
    const removed = (await readArticles()).find((a) => a.id === id);
    await deleteArticle(id);
    updateTag(ARTICLES_TAG);
    if (removed?.status === "published") {
      after(() => pingIndexNow([absoluteUrl(articleHref("bg", removed.slug)), absoluteUrl(href("bg", "articles"))]));
    }
  }
  redirect("/adminpanel/articles");
}

/* ---------------- Bookings ---------------- */

export async function cancelBookingAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const booking = await getBooking(id);
  if (!booking) return;
  if (booking.googleEventId) {
    try {
      await deleteCalendarEvent(booking.googleEventId);
    } catch (error) {
      console.error("[admin] could not delete calendar event", error);
    }
  }
  await updateBooking(id, { status: "cancelled", cancelledBy: "admin", cancelledAt: new Date().toISOString() });
  redirect("/adminpanel/bookings");
}

export async function deleteBookingAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await deleteBooking(id);
  redirect("/adminpanel/bookings");
}

/* ---------------- Messages ---------------- */

export async function toggleMessageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const read = formData.get("read") === "1";
  if (id) await updateMessage(id, { read });
  redirect("/adminpanel/messages");
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await deleteMessage(id);
  redirect("/adminpanel/messages");
}

/* ---------------- Settings ---------------- */

const hm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const timeWindow = z.object({ start: hm, end: hm }).refine((w) => w.start < w.end, "Началният час трябва да е преди крайния.");
const url = z.string().max(300).refine((v) => !v || /^https:\/\//.test(v), "Линковете към социални мрежи трябва да започват с https://");
const loc = (max: number) => z.object({ bg: z.string().trim().max(max), en: z.string().trim().max(max) });

const settingsSchema = z.object({
  contact: z.object({
    phone: z.string().trim().min(6).max(30),
    email: z.email(),
    notifyEmail: z
      .string()
      .trim()
      .max(300)
      .refine((v) => {
        const parts = v.split(/[\s,;]+/).filter(Boolean);
        return parts.length >= 1 && parts.length <= 5 && parts.every((p) => z.email().safeParse(p).success);
      }, "Имейлите за известия трябва да са валидни адреси, разделени със запетая (до 5)."),
    street: loc(120),
    office: loc(120),
    city: loc(60),
    postalCode: z.string().trim().max(10),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  social: z.object({ facebook: url, instagram: url, linkedin: url, youtube: url, tiktok: url }),
  currency: z.string().trim().min(1).max(5),
  prices: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(40),
        name: loc(80),
        note: loc(240),
        price: z.number().min(0).max(10000),
        durationMin: z.number().int().min(15).max(480),
        bookable: z.boolean(),
      }),
    )
    .max(20),
  booking: z.object({
    enabled: z.boolean(),
    timezone: z.string().min(3).max(60),
    slotStepMin: z.number().int().min(15).max(240),
    bufferMin: z.number().int().min(0).max(120),
    minNoticeHours: z.number().int().min(0).max(720),
    horizonDays: z.number().int().min(1).max(365),
    nightAfter: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/),
    morningFrom: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/),
    weekly: z.object(Object.fromEntries(WEEKDAYS.map((d) => [d, z.array(timeWindow).max(6)])) as Record<(typeof WEEKDAYS)[number], z.ZodArray<typeof timeWindow>>),
    blockedDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(400),
    allowOnline: z.boolean(),
    allowOffice: z.boolean(),
  }),
  reasons: z.array(z.object({ id: z.string().trim().min(1).max(40), label: loc(120) })).max(40),
  seo: z.object({ googleVerification: z.string().trim().max(120) }),
});

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("payload") ?? "{}"));
  } catch {
    return { error: "Невалидни данни." };
  }
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: `${issue?.message ?? "Невалидни данни"} (${issue?.path.join(" / ")})` };
  }
  const data = parsed.data as Settings;
  const ids = new Set<string>();
  for (const p of data.prices) {
    if (ids.has(p.id)) return { error: `Повтарящ се идентификатор на цена: ${p.id}` };
    ids.add(p.id);
    if (!p.name.bg) return { error: "Всяка цена трябва да има име на български." };
  }
  for (const r of data.reasons) if (!r.label.bg) return { error: "Всяка причина трябва да има текст на български." };
  data.booking.blockedDates = [...new Set(data.booking.blockedDates)].sort();
  const current = await readSettings();
  try {
    await saveSettings({ ...current, ...data });
  } catch (error) {
    return { error: storageErrorMessage(error) };
  }
  updateTag(SETTINGS_TAG);
  return { ok: true, message: "Промените са запазени и вече се виждат в сайта." };
}
