import type { Settings } from "@/lib/types";

/**
 * Initial values used until the psychologist saves her own settings from /adminpanel.
 * Prices and working hours as confirmed by the psychologist (December 2026).
 */
export const defaultSettings: Settings = {
  contact: {
    phone: "+359886040920",
    email: "teodora.boyadzhieva@yahoo.com",
    notifyEmail: process.env.NOTIFY_EMAIL || "teodora.boyadzhieva@yahoo.com",
    street: { bg: "ул. „Цар Освободител“ 97", en: "97 Tsar Osvoboditel Str." },
    office: { bg: "ет. 2, кабинет 35", en: "2nd floor, office 35" },
    city: { bg: "Шумен", en: "Shumen" },
    postalCode: "9700",
    lat: 43.272282,
    lng: 26.9278911,
  },
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61554430032031",
    instagram: "",
    linkedin: "",
    youtube: "",
    tiktok: "",
  },
  currency: "€",
  prices: [
    {
      id: "individual",
      name: { bg: "Индивидуална консултация", en: "Individual session" },
      note: {
        bg: "Психологично консултиране или психотерапия за възрастни, деца и юноши. На място или онлайн.",
        en: "Counselling or psychotherapy for adults, children and teenagers. In person or online.",
      },
      price: 40,
      durationMin: 60,
      bookable: true,
    },
    {
      id: "family",
      name: { bg: "Семейна консултация", en: "Family session" },
      note: {
        bg: "За двойки и семейства: среща с партньорите или с родители и деца заедно. На място или онлайн.",
        en: "For couples and families: a session with both partners or with parents and children together. In person or online.",
      },
      price: 70,
      durationMin: 90,
      bookable: true,
    },
  ],
  booking: {
    enabled: true,
    timezone: "Europe/Sofia",
    slotStepMin: 60,
    bufferMin: 0,
    minNoticeHours: 12,
    horizonDays: 45,
    nightAfter: "21:00",
    morningFrom: "10:00",
    weekly: {
      mon: [{ start: "13:30", end: "18:00" }],
      tue: [{ start: "09:00", end: "12:30" }, { start: "16:30", end: "18:00" }],
      wed: [{ start: "09:00", end: "12:30" }, { start: "16:30", end: "18:00" }],
      thu: [{ start: "09:00", end: "12:30" }, { start: "16:30", end: "18:00" }],
      fri: [{ start: "13:30", end: "18:00" }],
      sat: [],
      sun: [],
    },
    blockedDates: [],
    allowOnline: true,
    allowOffice: true,
  },
  reasons: [
    { id: "anxiety", label: { bg: "Тревожност, страхове или паник атаки", en: "Anxiety, fears or panic attacks" } },
    { id: "depression", label: { bg: "Депресия или ниско настроение", en: "Depression or low mood" } },
    { id: "stress", label: { bg: "Стрес, прегаряне, проблеми на работното място", en: "Stress, burnout or work problems" } },
    { id: "crisis", label: { bg: "Житейска криза, загуба или голяма промяна", en: "Life crisis, loss or major change" } },
    { id: "relationship", label: { bg: "Трудности във връзката", en: "Relationship difficulties" } },
    { id: "family", label: { bg: "Семейни отношения и възпитание на деца", en: "Family relationships and parenting" } },
    { id: "child", label: { bg: "Поведение и емоции при дете или тийнейджър", en: "A child's or teenager's behaviour and emotions" } },
    { id: "selfesteem", label: { bg: "Самооценка и увереност", en: "Self-esteem and confidence" } },
    { id: "eating", label: { bg: "Хранене, тяло и психосоматика", en: "Eating, body and psychosomatic symptoms" } },
    { id: "addiction", label: { bg: "Зависимости", en: "Addictions" } },
    { id: "hypnotherapy", label: { bg: "Хипнотерапия", en: "Hypnotherapy" } },
    { id: "other", label: { bg: "Друго или предпочитам да споделя на място", en: "Something else, or I prefer to share in person" } },
  ],
  seo: {
    googleVerification: process.env.GOOGLE_SITE_VERIFICATION || "",
  },
};
