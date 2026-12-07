import type { Locale } from "@/lib/i18n/config";

export type Localized<T = string> = Record<Locale, T>;

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export const WEEKDAYS: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export type TimeWindow = { start: string; end: string };

export type PriceItem = {
  id: string;
  name: Localized;
  note: Localized;
  price: number;
  durationMin: number;
  /** Shown as a session type in the booking panel */
  bookable: boolean;
};

export type BookingReason = { id: string; label: Localized };

export type Settings = {
  contact: {
    phone: string;
    email: string;
    /** Where booking and contact notifications are delivered */
    notifyEmail: string;
    street: Localized;
    office: Localized;
    city: Localized;
    postalCode: string;
    lat: number;
    lng: number;
  };
  social: {
    facebook: string;
    instagram: string;
    linkedin: string;
    youtube: string;
    tiktok: string;
  };
  prices: PriceItem[];
  currency: string;
  booking: {
    enabled: boolean;
    timezone: string;
    slotStepMin: number;
    bufferMin: number;
    minNoticeHours: number;
    horizonDays: number;
    weekly: Record<Weekday, TimeWindow[]>;
    blockedDates: string[];
    allowOnline: boolean;
    allowOffice: boolean;
  };
  reasons: BookingReason[];
  seo: {
    googleVerification: string;
  };
};

export type ArticleStatus = "draft" | "published";

export type Article = {
  id: string;
  slug: string;
  status: ArticleStatus;
  publishedAt: string;
  updatedAt: string;
  coverImage: string;
  coverAlt: Localized;
  title: Localized;
  excerpt: Localized;
  /** Sanitised HTML */
  content: Localized;
  seoTitle: Localized;
  seoDescription: Localized;
  tags: string[];
};

export type BookingFormat = "office" | "online";

export type Booking = {
  id: string;
  createdAt: string;
  start: string;
  end: string;
  typeId: string;
  typeLabel: string;
  format: BookingFormat;
  reasonId: string;
  reasonLabel: string;
  name: string;
  phone: string;
  email: string;
  note: string;
  firstVisit: boolean;
  locale: Locale;
  status: "confirmed" | "cancelled";
  googleEventId?: string;
};

export type ContactMessage = {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  locale: Locale;
  read: boolean;
};
