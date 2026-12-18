-- Initial schema for the Teodora Boyadzhieva website.
-- Run once in Supabase: SQL Editor -> New query -> paste this file -> Run.
-- Safe to run again: every statement checks whether the object already exists.
--
-- The site connects with the database connection string (DATABASE_URL), as the "postgres" role, so it
-- is not affected by Row Level Security. RLS is still switched on with no policies, so nothing in these
-- tables can be read or changed through Supabase's public API keys.

-- Key/value store for site-wide data: the admin panel settings and one-time flags.
create table if not exists public.site_meta (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.articles (
  id              text primary key,
  slug            text not null unique,
  status          text not null check (status in ('draft', 'published')),
  published_at    timestamptz not null,
  updated_at      timestamptz not null default now(),
  cover_image     text not null default '',
  cover_alt       jsonb not null default '{"bg":"","en":""}',
  title           jsonb not null,
  excerpt         jsonb not null default '{"bg":"","en":""}',
  content         jsonb not null,
  seo_title       jsonb not null default '{"bg":"","en":""}',
  seo_description jsonb not null default '{"bg":"","en":""}',
  tags            text[] not null default '{}'
);
create index if not exists articles_status_published_idx on public.articles (status, published_at desc);

create table if not exists public.bookings (
  id                  text primary key,
  created_at          timestamptz not null default now(),
  start_at            timestamptz not null,
  end_at              timestamptz not null,
  type_id             text not null,
  type_label          text not null,
  format              text not null check (format in ('office', 'online')),
  reason_id           text not null,
  reason_label        text not null,
  name                text not null,
  phone               text not null,
  email               text not null,
  note                text not null default '',
  first_visit         boolean not null default false,
  locale              text not null default 'bg' check (locale in ('bg', 'en')),
  status              text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  -- Who cancelled: 'admin' (admin panel) or 'calendar' (the event was deleted in Google Calendar).
  cancelled_by        text check (cancelled_by in ('admin', 'calendar')),
  cancelled_at        timestamptz,
  google_event_id     text,
  -- Email delivery: 'sent', 'failed' or 'skipped' (emails not configured).
  client_email_status text,
  doctor_email_status text,
  check (end_at > start_at)
);
create index if not exists bookings_start_idx on public.bookings (start_at);

-- Two confirmed bookings can never overlap, even when two requests arrive at the same moment.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'bookings_no_overlap') then
    alter table public.bookings
      add constraint bookings_no_overlap
      exclude using gist (tstzrange(start_at, end_at, '[)') with &&)
      where (status = 'confirmed');
  end if;
end $$;

create table if not exists public.messages (
  id                  text primary key,
  created_at          timestamptz not null default now(),
  name                text not null,
  email               text not null,
  phone               text not null default '',
  message             text not null,
  locale              text not null default 'bg' check (locale in ('bg', 'en')),
  read                boolean not null default false,
  client_email_status text,
  doctor_email_status text
);
create index if not exists messages_created_idx on public.messages (created_at desc);

-- Images uploaded from the admin panel (already resized to WEBP, usually 100 to 400 KB each).
-- Served by the site at /media/<id>.webp with long-lived caching.
create table if not exists public.media (
  id           text primary key,
  content_type text not null default 'image/webp',
  bytes        bytea not null,
  size         integer not null,
  created_at   timestamptz not null default now()
);

alter table public.site_meta enable row level security;
alter table public.articles  enable row level security;
alter table public.bookings  enable row level security;
alter table public.messages  enable row level security;
alter table public.media     enable row level security;
