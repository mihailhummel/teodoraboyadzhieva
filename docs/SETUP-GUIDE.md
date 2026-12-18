# Complete setup guide: Теодора Бояджиева website

This guide takes the site from "code on GitHub" to "a live site where people book sessions and Teodora gets
them in her calendar and inbox". Follow the parts in order. Every step says what you need, what to click,
and how to check that it worked.

Google, Vercel, Resend and Supabase change their menus from time to time. If a button has moved, look for
the same words nearby; the order of the steps stays the same.

## Contents

- [Part 0. The big picture](#part-0-the-big-picture)
- [Part 1. Prepare: decisions, the practice Google account, the notepad](#part-1-prepare)
- [Part 2. Domain](#part-2-domain)
- [Part 3. Vercel (hosting)](#part-3-vercel-hosting)
- [Part 4. How the booking system works](#part-4-how-the-booking-system-works)
- [Part 5. Google Calendar connection](#part-5-google-calendar-connection)
- [Part 6. Preparing Teodora's Google Calendar](#part-6-preparing-teodoras-google-calendar)
- [Part 7. Emails with Resend](#part-7-emails-with-resend)
- [Part 8. Supabase (database and image storage)](#part-8-supabase)
- [Part 9. Admin password](#part-9-admin-password)
- [Part 10. All environment variables in Vercel](#part-10-all-environment-variables-in-vercel)
- [Part 11. Booking settings in the admin panel](#part-11-booking-settings-in-the-admin-panel)
- [Part 12. Full test before launch](#part-12-full-test-before-launch)
- [Part 13. Going live: Google Search, Business Profile, old site](#part-13-going-live)
- [Part 14. Teodora's manual: daily use](#part-14-teodoras-manual)
- [Part 15. Troubleshooting](#part-15-troubleshooting)
- [Part 16. Maintenance, security and costs](#part-16-maintenance-security-and-costs)
- [Part 17. Suggestions for later](#part-17-suggestions-for-later)
- [Appendix: full checklist](#appendix-full-checklist)

---

## Part 0. The big picture

### What the site needs to work

| Piece | What it does | Service | Cost |
| --- | --- | --- | --- |
| Code | The site itself | GitHub (`mihailhummel/teodoraboyadzhieva`, branch `main`) | free |
| Hosting | Runs the site, rebuilds on every push to `main` | Vercel | Pro about $20/month |
| Domain | `yourdomain.bg` | a registrar | 15 to 40 €/year |
| Calendar | Shows free hours, receives each booking | Google Calendar + Google Cloud | free |
| Emails | Confirmations, notifications, auto-replies | Resend | free up to 3,000/month |
| Database | Stores bookings, messages, articles, images, settings | Supabase | free (Pro $25/month optional) |

### Until the database is connected

The code for the database (Supabase) is built and tested. Until Part 8 is done on the live site, though, the
site falls back to saving bookings, messages, articles, images and settings as files, and Vercel does not allow
a site to write files. So before Part 8:

| Feature | On the live Vercel site before Part 8 |
| --- | --- |
| Pages, prices, hours, texts | Work (they come from the code) |
| Booking calendar (seeing free hours) | Works |
| Making a booking | Fails: the visitor sees an error |
| Contact form | With Resend: Teodora gets the email, the archive copy is lost. Without Resend: fails |
| Admin: articles, images, settings | Fails with „Сървърът не позволява запис на файлове“ |

Announce the site only after Parts 1 to 11 are done and the test in Part 12 passes.

### Recommended order and time needed

| Part | Who needs to be there | Time |
| --- | --- | --- |
| 1 Prepare | you + Teodora (decisions) | 30 min |
| 2 Domain | you (her payment details or yours) | 15 min + waiting |
| 3 Vercel | you | 20 min |
| 5 + 6 Google | you, signed in to the practice account; her phone for sign-in codes | 45 min |
| 7 Resend | you | 20 min + DNS waiting |
| 8 Supabase | you | 20 min |
| 9, 10 Passwords and variables | you | 20 min |
| 11 Booking settings | you + Teodora | 20 min |
| 12 Test | you, with your own phone and email | 45 min |
| 13 Going live | you, signed in to the practice account | 1 hour |

---

## Part 1. Prepare

### 1.1 Decisions to make with Teodora

Write the answers down; later steps use them.

1. **Domain name.** Ideas: `teodoraboyadzhieva.bg`, `psiholog-shumen.bg`, `teodorapsychology.bg`. Short,
   easy to say on the phone, no hyphens if possible. `.bg` is ideal for a local practice; `.com` is cheaper.
2. **The practice Google account.** A new Gmail address made only for the practice (Part 1.4), e.g.
   `dorchebg@gmail.com`. Pick the address with her: it appears on calendar invites and may become
   the public email. Everything else is created with it, so it belongs to her: if you ever stop working
   together, she keeps the whole setup by keeping this one account.
3. **Notification email.** Where she wants "new booking" and "new message" emails: the practice Gmail
   (recommended: same account as the booking calendar, on her phone anyway) or the Yahoo address on the site.
4. **Public email on the site.** Currently `teodora.boyadzhieva@yahoo.com`. Keep it, or switch to Gmail or to
   an address on the new domain.
5. **Online sessions.** How clients get the video link. Today the confirmation email says she will send the
   link before the session, so she has to send it by hand (Viber, email). See suggestion 1 in Part 17.
6. **Booking rules** (Part 11): how many hours in advance people must book (now 12), how far ahead (now 45
   days), whether to allow half-hour start times, breaks between sessions.
7. **Cancellation policy.** What should clients do to cancel? Currently: call as early as possible. This is
   written in the confirmation email and in the FAQ.

### 1.2 Accounts you will create or use

Everything is wired through **one new Google account** for the practice. Wherever a service offers
"Continue with Google", use it with that account; there is then only one password to look after for all of
them.

| Account | Created with | Used for |
| --- | --- | --- |
| Google (new practice account, Part 1.4) | new Gmail address | Calendar, Google Cloud, Search Console, Business Profile |
| Domain registrar | practice Gmail | domain, DNS records |
| Vercel | already exists (yours) | hosting; later invite the practice Gmail or transfer the project |
| Resend | "Continue with Google", practice account | emails |
| Supabase | "Continue with Google", practice account | database |
| GitHub (code) | yours | the code; Vercel deploys from it |

### 1.3 The notepad

All secrets go into **one text file**, e.g. `teodora-site-secrets.txt`. Rules:

- Keep it **outside the project folder** (e.g. `Documents\Teodora`), so it can never end up in git or on
  GitHub. Keep the Google key file from Part 5.5 in the same folder.
- Keep **one backup copy** on a USB stick. If the laptop dies, the copy is the only way back in.
- Never send it, or anything from it, over Viber, Messenger, email or chat. Never paste it into the code.
- Teodora gets a **printed or handwritten copy** of the two lines she needs: the Google account password and
  the admin panel password. Hand it over in person.
- When something changes (a password, a new key), update the file and the USB copy the same day.

Template to start the file with:

```
=== Teodora Boyadzhieva site: secrets (do not send, do not put in git) ===

PRACTICE GOOGLE ACCOUNT
  email:
  password:
  recovery phone: Teodora's mobile
  backup codes (2-step verification):

DOMAIN REGISTRAR
  site / login:
  domain:            renews on:

VERCEL         project: teodoraboyadzhieva
SUPABASE       login: Continue with Google
  database password:
  DATABASE_URL:
RESEND         login: Continue with Google
  RESEND_API_KEY:
  EMAIL_FROM:

GOOGLE CALENDAR (service account)
  GOOGLE_SERVICE_ACCOUNT_EMAIL:
  key file: teodora-site-xxxx.json (same folder)
  GOOGLE_CALENDAR_ID:

ADMIN PANEL
  ADMIN_PASSWORD:
  ADMIN_SESSION_SECRET:

NEXT_PUBLIC_SITE_URL:
NOTIFY_EMAIL:
```

### 1.4 Create the practice Google account

1. In Chrome, make a **separate profile** for it (profile icon top right → **Add**), so it never mixes with
   your own accounts. Do all practice work in that profile.
2. <https://accounts.google.com/signup> → **For my personal use**.
3. Name: Теодора Бояджиева. Birthday: hers (Google uses it to decide whether the account is an adult's).
4. Address: the one chosen in 1.1. Password: long and random; write it in the notepad straight away.
5. **Phone number: Teodora's mobile.** Google uses it for sign-in codes and account recovery, and the Business
   Profile verification may also go to it. **Recovery email:** her Yahoo address.
6. Turn on **2-step verification**: <https://myaccount.google.com/security> → 2-Step Verification → with her
   phone. Then **Backup codes** → copy them into the notepad. With those you can sign in when she isn't
   reachable.
7. <https://calendar.google.com> → gear → **Settings → General → Time zone: (GMT+02:00) Sofia**. Language as
   she prefers.
8. New accounts sometimes ask for extra verification during the first days, especially when used from
   several places. Ask her to be reachable by phone while you set things up.

**Her other calendar.** The site reads only the practice account's calendar. If she keeps hospital shifts or
private commitments in another Google account, she should from now on put work commitments (or at least a
Busy block) into the practice calendar. On her phone she sees both calendars side by side (Part 6.3), and
when creating an event she picks which calendar it goes into.

---

## Part 2. Domain

1. Check availability and buy it:
   - `.bg`: Bulgarian registrars such as icn.bg, superhosting.bg, home.bg. A `.bg` domain may require the
     owner's details (name, address); use Teodora's.
   - `.com` / `.eu`: Cloudflare Registrar (cheapest, no markup), Porkbun or Namecheap.
2. Turn on auto-renewal and use a card that won't expire soon. A lapsed domain takes the site and the emails
   down.
3. Find the **DNS management** page at the registrar (often "DNS", "Зона", "DNS записи"). You will add
   records there in Parts 3 and 7.
4. Do not buy hosting, email packages or "website builders" the registrar offers. Hosting is Vercel.

---

## Part 3. Vercel (hosting)

### 3.1 Check the project

1. Sign in at <https://vercel.com> → open the `teodoraboyadzhieva` project.
2. **Settings → Git**: the connected repository is `mihailhummel/teodoraboyadzhieva` and the
   **Production Branch** is `main`. Every push to `main` now updates the live site.
3. **Deployments**: the latest deployment of `main` should be **Ready**.

### 3.2 Plan

Vercel's free **Hobby** plan is for personal, non-commercial use. A private practice is commercial, so
upgrade to **Pro** (about $20/month) before launch: **Settings → Billing**. Pro also allows adding
Teodora as a team member.

### 3.3 Add the domain

1. **Settings → Domains → Add Domain** → type `yourdomain.bg` → Add. Then also add `www.yourdomain.bg`.
2. Vercel suggests redirecting one to the other. Choose the bare domain (`yourdomain.bg`) as the main one and
   let `www` redirect to it.
3. Vercel shows the DNS records needed, typically:
   - `A` record, name `@` (the bare domain), value `76.76.21.21`
   - `CNAME` record, name `www`, value `cname.vercel-dns.com`
   Use exactly the values **Vercel shows you**, they may differ.
4. At the registrar's DNS page, add those records. Delete any old `A` record for `@` or `CNAME` for `www`
   that points somewhere else (often the registrar's parking page).
5. Back in Vercel, wait until both domains show **Valid Configuration** (minutes to a few hours). Vercel
   issues the HTTPS certificate automatically.

**Check:** `https://yourdomain.bg` opens the site with a padlock; `https://www.yourdomain.bg` jumps to it.

---

## Part 4. How the booking system works

Read this once before setting it up; it explains why each step matters.

### 4.1 What the visitor sees

1. On the home page (green booking band), on `/zapazi-chas`, and on each service page, the visitor picks:
   - **Type**: individual (60 min, 40 €) or family (90 min, 70 €). These come from Admin → Данни на сайта →
     Цени.
   - **Format**: in the office (Шумен) or online (video call).
2. A month calendar shows which days have free times (a small dot under the date). Clicking a day lists the
   free start times, all in Bulgarian time.
3. After choosing a time, the visitor fills in: name, phone, email, reason for the visit (a list you
   control in the admin panel), an optional note, "first consultation" yes/no, and agrees to the privacy
   policy.
4. On submit, the site checks once more that the time is still free, then confirms.

### 4.2 How free times are calculated

For each day in the booking window, the site:

1. Skips the day if it is in **days off** (Admin → blocked dates).
2. Takes the **working hours** for that weekday. Currently:
   - Monday 13:30 to 18:00
   - Tuesday, Wednesday, Thursday 09:00 to 12:30 and 16:30 to 18:00
   - Friday 13:30 to 18:00
   - Saturday, Sunday: none
3. Walks through each interval in **steps** (now 60 minutes) from its start: 13:30, 14:30, 15:30, ...
   A start time is offered only if the **whole session fits** before the interval ends. Example for
   Monday 13:30 to 18:00: a 60-minute session can start at 13:30, 14:30, 15:30, 16:30 (16:30 ends 17:30;
   17:30 would end 18:30, too late). A 90-minute family session: 13:30, 14:30, 15:30, 16:30 (ends 18:00).
4. Removes times earlier than **minimum notice** (now 12 hours from the current moment).
5. Removes times that overlap anything **busy in her Google Calendar**, plus the **break between sessions**
   (now 0 minutes) on each side.
6. Removes times that overlap bookings already made through the site.
7. Only shows days from today up to **horizon** (now 45 days ahead).
8. **Evening rule:** from **21:00** until **10:00** the next morning, the earliest time offered is **10:00**
   of that morning. Someone booking at 22:30 on Monday cannot take Tuesday 09:00, only 10:00 or later.
   Both times are in Admin → Данни на сайта („Вечер след“, „На сутринта най-рано от“); empty switches it off.

### 4.3 What happens when someone books

1. The site first applies any changes she made in Google Calendar for that day (Part 4.6), then re-checks
   the slot (calendar + existing bookings). If someone took it a moment earlier, the visitor is told the time
   was just taken and asked to pick another.
2. The booking is **saved in the database**. The database itself refuses two overlapping confirmed bookings,
   so even two people pressing "book" at the same second cannot both get the same time (tested: in every
   attempt one got the booking and the other was told the time was taken).
3. An **event is created in her Google Calendar**:
   - Title: `Client Name, Индивидуална консултация` (with "(онлайн)" for online sessions)
   - Description: reason, phone, email, first consultation yes/no, note, "Записано от сайта."
   - Location: the office address, or "Онлайн"
   - Colour: green-ish (Google colour 2, "Sage"), marked **Busy**
   - A pop-up reminder 30 minutes before
4. Two emails are sent, every time:
   - **To the client**: "Потвърждение на час: date, time", with type, duration, format, address, price, her
     phone, cancellation note, and a `.ics` file that adds the session to the client's own calendar. Replies
     go to her public email.
   - **To Teodora** (notification email): all the client's details. Pressing "Reply" writes to the client.
   Whether each email was delivered is saved with the booking and shown in the admin panel: „изпратен“
   (sent), „неуспешен“ (failed) or „не е изпратен (имейлите не са настроени)“ (emails not set up).
5. The booking appears in Admin → **Часове**.

The **contact form** works the same way: the message is saved, Teodora receives it by email (Reply goes to
the sender), the sender receives a confirmation with a copy of their message, and both delivery statuses are
shown in Admin → **Съобщения**. If the message could be neither saved nor emailed to her, the visitor is told
to call instead, so a message is never silently lost.

### 4.4 Safety rules built in

- **If Google Calendar is set up but not answering**, booking stops and visitors are asked to call. This
  prevents double bookings when the calendar cannot be checked.
- **If Google is not set up at all**, free times come only from the working hours and site bookings. Fine
  for testing, not for launch.
- **If creating the Google event fails** during a booking, the booking is still saved, still blocks the time,
  and the email still reaches her. The admin panel marks it „не е в Google Календар, добавете го ръчно“.
- A hidden field catches spam bots; each visitor can make at most 6 booking attempts per 10 minutes.
- The admin panel is hidden from Google and protected by a password.

### 4.5 What counts as "busy" in Google Calendar

This matters for Part 6. The site asks Google for **busy times** in **one calendar** (her main one). Google
counts an event as busy when:

- it is a normal timed event (e.g. 08:00 to 15:00) and its "Show as" is **Busy** (the default for timed
  events);
- she has **not declined** it.

Google does **not** count as busy:

- **All-day events**: they default to "Free". A vacation entered as an all-day event does **not** block
  booking unless she changes "Show as" to **Busy**, or adds the days in Admin → days off.
- Events marked **Free**.
- Events in **other calendars** (a separate "Болница" calendar, a shared family calendar, birthdays, holidays).
  Only the calendar connected in Part 5 is checked.

### 4.6 Google Calendar and the admin panel stay in step

Her Google Calendar is the source of truth. Each time the admin panel (Табло or Часове) is opened, and right
before every new booking, the site checks each upcoming website booking against its calendar event:

| She does this in Google Calendar | What the site does |
| --- | --- |
| Deletes a booking's event | Marks the booking „отменен (изтрит от Google Календар)“ and offers the time again |
| Drags the event to another time or day | Moves the booking to the new time; the old time becomes free |
| Adds any other Busy event | That time is no longer offered (as always) |

So she can manage sessions entirely from her phone's calendar. The client is not emailed automatically in
either case; she lets them know herself.

---

## Part 5. Google Calendar connection

The site connects through a **service account**: a robot Google user that only exists for this site. She
shares her calendar with it, like sharing with a colleague. No password is stored in the site, and she can
revoke access at any time by removing the share.

You need: signed in to the practice account (Part 1.4), about 30 minutes.

### 5.1 Open Google Cloud

1. Go to <https://console.cloud.google.com/>.
2. First time: accept the Terms of Service, choose country **Bulgaria**. **Do not** start a free trial and do
   not add a card; the Calendar API is free and does not need billing.

### 5.2 Create a project

1. Top bar → the project picker (it may say "Select a project") → **New project**.
2. Project name: `teodora-site`. Location: **No organization** (normal for a Gmail account). **Create**.
3. Wait for the notification, then make sure `teodora-site` is selected in the top bar.

### 5.3 Turn on the Calendar API

1. Menu (☰) → **APIs & Services → Library**.
2. Search **Google Calendar API** → open it → **Enable**.
3. You land on the API's overview page; that's it.

### 5.4 Create the service account

1. Menu → **IAM & Admin → Service Accounts** → **+ Create service account**.
2. **Service account name:** `booking`. The ID fills in by itself. Description: `Website booking`.
3. **Create and continue**.
4. "Grant this service account access to project": **leave empty** → **Continue**.
5. "Grant users access": **leave empty** → **Done**.
6. In the list, copy the account's **email**: something like
   `booking@teodora-site.iam.gserviceaccount.com` (the middle part may have numbers). Save it in the
   notepad.

### 5.5 Create the key

1. Click the service account → **Keys** tab → **Add key → Create new key**.
2. Key type **JSON** → **Create**. A file like `teodora-site-1a2b3c4d5e6f.json` downloads.
3. Open it with Notepad. It contains, among others:
   ```json
   {
     "type": "service_account",
     "project_id": "teodora-site",
     "private_key": "-----BEGIN PRIVATE KEY-----\nMIIE...lots of characters...\n-----END PRIVATE KEY-----\n",
     "client_email": "booking@teodora-site.iam.gserviceaccount.com",
     ...
   }
   ```
4. Move the file from Downloads into the notepad folder (Part 1.3) and copy it to the USB backup. Delete it
   from Downloads and empty the Recycle Bin. Anyone with this file can edit her calendar.

If Google says key creation is disabled by an organisation policy: that only happens with Google Workspace
accounts. Tell me and I'll walk you through the alternative.

### 5.6 Share her calendar with the service account

1. Open <https://calendar.google.com> (still in the practice account), on a computer.
2. Gear icon (top right) → **Settings** (BG: „Настройки“).
3. Left column, under **Settings for my calendars** („Настройки за моите календари“), click the main calendar:
   the one with her name.
4. Scroll to **Share with specific people or groups** („Споделяне с конкретни хора или групи“) →
   **+ Add people and groups** („Добавяне на хора и групи“).
5. Paste the service account email from 5.4.
6. Permissions: **Make changes to events** („Извършване на промени в събитията“). This is needed so the site
   can create and delete booking events; "See all event details" is not enough.
7. **Send**. (No invitation email is actually delivered to a robot account; that's normal.)
8. Scroll down to **Integrate calendar** („Интегриране на календара“) → copy the **Calendar ID**. For the main
   calendar this is simply the practice Gmail address, e.g. `dorchebg@gmail.com`.

### 5.7 Note the three values

| Variable | Where it comes from |
| --- | --- |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `client_email` in the JSON (same as 5.4) |
| `GOOGLE_PRIVATE_KEY` | `private_key` in the JSON |
| `GOOGLE_CALENDAR_ID` | Calendar ID from 5.6 |

They go into Vercel in Part 10.

### 5.8 (Optional) Test on your computer first

You can test the connection locally before touching Vercel:

1. In the project folder, create `.env.local` (it is ignored by git) with:
   ```
   GOOGLE_SERVICE_ACCOUNT_EMAIL=booking@teodora-site.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
   GOOGLE_CALENDAR_ID=dorchebg@gmail.com
   ```
   Copy the key exactly as it appears in the JSON, between double quotes, with the `\n` sequences.
2. Run `npm run dev`, open <http://localhost:3000/adminpanel> (password `teodora-admin` locally). The
   dashboard shows **Google Календар** as connected.
3. In her Google Calendar, add a test event next Monday 13:00 to 15:00. On <http://localhost:3000/zapazi-chas>,
   that Monday should no longer offer 13:30 (it overlaps). Delete the test event.
4. A local test booking will appear in her real calendar. Delete it afterwards (cancel it in the local admin
   panel, which also removes the calendar event).

---

## Part 6. Preparing Teodora's Google Calendar

The booking system is only as good as her calendar. Go through this with her.

### 6.1 One calendar for everything that blocks time

Everything that means "I can't see clients then" must be in her **main** calendar as a timed, Busy event:
hospital shifts, other jobs, appointments, travel.

- If she keeps hospital shifts in a **separate** calendar, either move them to the main one, or set up a
  repeating event in the main calendar covering her hospital hours.
- Her working hours on the site already exclude most of her hospital time, so this mainly matters for
  exceptions (a late shift, a doctor's appointment, a seminar).

### 6.2 Vacations and days off

Two options, both work:

- **Admin panel → Данни на сайта → Онлайн записване → Нова почивна дата**: add each day. Simplest.
- **Google Calendar**: create the vacation as an event; if it is **all-day**, open it → **Show as: Busy**
  („Показване като: Зает“). Otherwise it won't block anything (Part 4.5).

National holidays in the "Holidays in Bulgaria" calendar do **not** block booking. Add the ones she doesn't
work as days off in the admin panel at the start of each year.

### 6.3 On her phone

1. Add the **practice account** to her phone, next to her own accounts: Android: Settings → Accounts → Add
   account → Google; iPhone: install **Google Calendar** from the App Store and add the account there, or
   Settings → Calendar → Accounts → Add → Google. Her other calendars stay; both show in one view.
2. In the Calendar app, make sure the practice calendar is ticked (visible), and give it a colour she will
   recognise.
3. Notifications on, so she sees the 30-minute reminders.
4. If the practice Gmail is the notification email, add it to her phone's mail app too (Gmail app → profile
   icon → Add another account).
5. Each booking appears as a green event; tapping it shows phone and email, so she can call or message
   directly.

### 6.4 Rules to explain to her

- **Cancelling a session**: either delete the event in Google Calendar, or press „Отмени“ in Admin → Часове
  (that deletes the calendar event too). Both free the time on the site. Then let the client know.
- **Moving a session**: drag the event to the new time in Google Calendar; the booking moves with it. Tell
  the client the new time.
- **Sessions booked by phone**: just add them to Google Calendar as normal events; the site will hide those
  times automatically.

---

## Part 7. Emails with Resend

### 7.1 Account

1. Sign up at <https://resend.com> with **Continue with Google**, using the practice account.
2. Free plan: 3,000 emails/month, 100/day, one domain. A practice sends a few per booking, so this is ample.

### 7.2 Verify the domain

1. **Domains → Add Domain** → enter `yourdomain.bg` → Region **Ireland (eu-west-1)** → Add.
2. Resend shows several DNS records, typically:
   - an **MX** record for `send.yourdomain.bg` (to receive bounce reports),
   - a **TXT** record for `send.yourdomain.bg` with `v=spf1 include:amazonses.com ~all` (SPF),
   - a **TXT** record named like `resend._domainkey` with a long `p=...` value (DKIM).
3. At the registrar's DNS page, add each record **exactly** as shown: type, name, value, priority (for MX).
   Many registrars add the domain automatically, so enter `send` rather than `send.yourdomain.bg` if
   the name field already ends in your domain. Look at how existing records are written there.
4. Back in Resend, **Verify DNS Records**. It can take from a few minutes to several hours. All records must
   be green. **Until the domain is verified, Resend only delivers to the email address of the Resend account
   owner**: confirmations to clients show as „неуспешен“ in the admin panel. That is expected until this step
   is finished.
5. Recommended: also add a **DMARC** record at the registrar: TXT, name `_dmarc`, value
   `v=DMARC1; p=none;`. It improves delivery to Gmail and Yahoo.

### 7.3 API key

1. **API Keys → Create API Key**. Name `website`, permission **Sending access**, domain: yours.
2. Copy the key (`re_...`) into the notepad. Resend shows it only once.

### 7.4 Sender address

`EMAIL_FROM` is the "From" of every email the site sends. Format:

```
Теодора Бояджиева <zapisvane@yourdomain.bg>
```

Booking and contact notifications go to `teodora.boyadzhieva@yahoo.com` only (the notification list,
changeable in Admin → Данни на сайта; several addresses can be separated by commas).

The address does not need a real mailbox: every email sets "Reply-To" to the first notification address
(`teodora.boyadzhieva@yahoo.com`, for clients) or to the client (for her notifications), so replies always reach a
person, and everything ends up in the practice inbox.

### 7.5 (Optional) A real mailbox on the domain

For a professional address such as `office@yourdomain.bg`: the registrar's email service, Zoho Mail (free
plan), or Google Workspace (paid). Their setup adds MX records for the bare domain; these don't conflict with
Resend's records on `send.`.

---

## Part 8. Supabase

The site uses Supabase as a normal Postgres database through one connection string (`DATABASE_URL`). It stores:

| Table | Contents |
| --- | --- |
| `bookings` | every website booking, its status, who cancelled it, its Google event, email delivery |
| `messages` | contact form messages, read/unread, email delivery |
| `articles` | all articles, including the starting ones |
| `media` | images uploaded in the admin panel (as WEBP, served at `/media/...`) |
| `site_meta` | the admin panel settings (prices, hours, contacts, ...) and one-time flags |

All tables have Row Level Security switched on with no public access, so nothing can be read through
Supabase's public API keys; only the site's server, with the connection string, can read or write.

### 8.1 Create the project

1. Sign up at <https://supabase.com> ("Continue with GitHub" or with Google). If it's your account, invite
   Teodora later: **Organization → Team → Invite** as Owner.
2. **New project**:
   - Organization: create one, e.g. `Teodora Boyadzhieva`; plan **Free**.
   - Project name: `teodora-site`.
   - Database password: **Generate a password**, copy it and save it in the notepad **now**. It is
     part of the connection string and Supabase doesn't show it again (it can be reset later).
   - Region: **Central EU (Frankfurt)** (`eu-central-1`). Bookings include health-related details, so the
     data should stay in the EU (GDPR).
3. Wait about two minutes until the project is ready.

### 8.2 Create the tables (run the migration)

1. Open the file `supabase/migrations/20261218120000_initial_schema.sql` from the GitHub repository (or the
   project folder) and copy its entire content.
2. Supabase → your project → **SQL Editor** (left menu) → **New query** → paste → **Run**.
3. It should say **Success. No rows returned**. The script is safe to run again; it skips anything that
   already exists.
4. Check: **Table Editor** shows five tables: `articles`, `bookings`, `media`, `messages`, `site_meta`.

The four starting articles are imported automatically the first time the site reads articles (on the first
deployment after Part 10). Nothing to do by hand.

### 8.3 Get the connection string

1. Project page → **Connect** button (top bar).
2. Choose **Transaction pooler** (port **6543**). This is the right one for Vercel, where many short-lived
   functions connect and disconnect all the time. Do not use "Direct connection" (it is IPv6-only and has a
   low connection limit).
3. Copy the URI. It looks like:
   ```
   postgresql://postgres.abcdefghijklmnop:[YOUR-PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres
   ```
4. Replace `[YOUR-PASSWORD]` (including the brackets) with the database password from 8.1. If the password
   contains characters such as `@`, `#`, `/`, `?` or `%`, either reset it in **Project Settings → Database**
   to one with only letters and numbers, or URL-encode those characters.
5. This full string is `DATABASE_URL` (Part 10). It gives full access to the data: only in the password
   manager and in Vercel, never in git or a chat.

### 8.4 (Optional) Use the real database on your computer

Put the same `DATABASE_URL` in the local `.env` file and restart `npm run dev`. Without it, the local site
keeps using JSON files in `./data`, which is fine for design work. Careful: with it, local tests create real
bookings and messages in the live database; delete them afterwards in the admin panel.

### 8.5 Free plan, backups and limits

- Free projects pause after **7 days without activity**. Every visit to the booking calendar counts, so a
  live site normally stays awake. If it ever pauses: Supabase dashboard → **Restore project**. While paused,
  booking and the admin panel don't work.
- Free has no downloadable backups. **Pro ($25/month)** never pauses and keeps daily backups; worth it once
  she relies on online booking.
- Space: 500 MB on Free. Text data is tiny; images are about 100 to 400 KB each after upload, so even hundreds
  of article images fit.

---

## Part 9. Admin password

The admin panel is at `https://yourdomain.bg/adminpanel`.

1. Generate a session secret (PowerShell):
   ```powershell
   [Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
   ```
   The result goes into `ADMIN_SESSION_SECRET`. Changing it later signs everyone out.
2. Choose the **admin password** with Teodora: something long that she can type, e.g. four unrelated words
   (`липа-облак-чаша-сутрин-27`). It goes into `ADMIN_PASSWORD`. Write it in the notepad and give it to her
   in person, on paper.
3. Without `ADMIN_PASSWORD`, the live admin panel stays locked. The development password `teodora-admin` works
   only on a local computer.

---

## Part 10. All environment variables in Vercel

Vercel → project → **Settings → Environment Variables**. For each row: **Key**, **Value**, Environments:
tick **Production** (and **Preview** if you want preview links to work the same way). **Save**.

| Key | Value | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | the domain, no slash at the end | `https://yourdomain.bg` |
| `ADMIN_PASSWORD` | Part 9 | |
| `ADMIN_SESSION_SECRET` | Part 9 | |
| `NOTIFY_EMAIL` | where booking and message notifications go; several addresses separated by commas | `teodora.boyadzhieva@yahoo.com` |
| `RESEND_API_KEY` | Part 7.3 | `re_...` |
| `EMAIL_FROM` | Part 7.4 | `Теодора Бояджиева <zapisvane@yourdomain.bg>` |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Part 5.4 | `booking@teodora-site.iam.gserviceaccount.com` |
| `GOOGLE_PRIVATE_KEY` | Part 5.5 | `-----BEGIN PRIVATE KEY-----\nMII...` |
| `GOOGLE_CALENDAR_ID` | Part 5.6 | the practice Gmail address |
| `DATABASE_URL` | Part 8.3 | `postgresql://postgres.abc...:password@aws-0-eu-central-1.pooler.supabase.com:6543/postgres` |
| `GOOGLE_SITE_VERIFICATION` | optional, Part 13.1 | |

**The private key in Vercel:** paste the `private_key` value **without** the surrounding double quotes, from
`-----BEGIN PRIVATE KEY-----` to `-----END PRIVATE KEY-----\n`, keeping the `\n` sequences as they are. The site
turns `\n` into real line breaks. Pasting it with real line breaks also works.

**Then redeploy:** **Deployments** → the latest Production deployment → **⋯ → Redeploy**. Variables only
take effect in a new deployment. The `NEXT_PUBLIC_SITE_URL` value is built into the pages, so it always
needs a redeploy after changing.

**Check:** sign in at `/adminpanel`. Under **Свързани услуги** on the dashboard, Google Календар, Имейли
(Resend), Собствена парола and Адрес на сайта should all be green.

---

## Part 11. Booking settings in the admin panel

Admin → **Данни на сайта**. Go through it with Teodora. Every change is live within about a minute after
**Save**.

### 11.1 Контакти

- Phone, public email ("Имейл за клиенти"), **Имейл за известия** (where notifications go; overrides
  `NOTIFY_EMAIL`), address in BG and EN, postal code, map coordinates.

### 11.2 Цени и видове консултации

Each row is one session type:

| Field | Meaning |
| --- | --- |
| Име (BG/EN) | shown in price lists and the booking form |
| Описание (BG/EN) | the line under the name in price lists |
| Цена | number only, e.g. `40` |
| Продължителност (мин.) | session length; determines which start times fit |
| Checkbox (bookable) | whether this type can be booked online |

Currently: Индивидуална консултация 40 €, 60 min; Семейна консултация 70 €, 90 min. Each service page is tied
to one of these (individual, online, children → individual; couples, family → family).

### 11.3 Онлайн записване

| Setting | Now | What it does |
| --- | --- | --- |
| Online booking on/off | on | Off hides the calendar and shows "call to book" everywhere |
| In the office / Online | both on | Turn one off to hide that format |
| Working hours per weekday | see Part 4.2 | One or more intervals per day; "Добави интервал" adds a second one |
| Стъпка между часовете (мин.) | 60 | Distance between offered start times. 30 offers e.g. 9:00, 9:30, 10:00 |
| Почивка между срещи (мин.) | 0 | Free gap kept before and after every busy time (including her own calendar events) |
| Най-рано след (часа) | 12 | Minimum notice. 12 means a 9:00 slot disappears at 21:00 the evening before |
| Записване до (дни напред) | 45 | How far ahead the calendar opens |
| Почивни дати | none | Specific days with no booking (vacations, holidays) |

Recommendations to discuss:

- **Step 30** if she wants Tuesday to Thursday mornings to offer 11:30 (now the last morning start is 11:00
  for a 60-minute session). Downside: twice as many buttons.
- **Break 10 or 15 minutes** if she needs time between clients. With a 15-minute break and step 60, back-to-back
  sessions are still possible only if her hours allow it; test a day after changing it.
- **Minimum notice 24 hours** if she doesn't want to discover a booking for the next morning late at night.

### 11.4 Причини за посещение

The list in the booking form ("Тревожност, страхове или паник атаки", "Депресия...", ...). Add, rename or
remove entries; each has BG and EN text.

### 11.5 Социални мрежи and Google

Facebook and other links shown in the footer and contact page; the Search Console code (Part 13.1).

---

## Part 12. Full test before launch

Do this on the live domain after Parts 3 to 11 are done. Use **your** name, phone and email as the client.
Tick each line.

### 12.1 Admin

- [ ] `/adminpanel` signs in with the new password; the dashboard shows four green services.
- [ ] `/adminpanel` with a wrong password is refused.

### 12.2 Calendar reading

- [ ] Add an event in her calendar next Tuesday 10:00 to 11:00 (Busy). On `/zapazi-chas`, that Tuesday offers
      9:00 but not 10:00 (and not 9:30 or 10:30 if step is 30). Delete the event; 10:00 comes back within a minute.
- [ ] Add an **all-day** event next Wednesday: Wednesday stays bookable (expected, Part 4.5). Change it to
      Busy: Wednesday disappears. Delete it.
- [ ] Add a day off in the admin panel: that day has no dot. Remove it.

### 12.3 Booking in the office

- [ ] Book an individual session next week, in the office, with a note.
- [ ] Success message on the page.
- [ ] Your inbox (check spam too): "Потвърждение на час: ...", correct date, time, 60 min, address, 40 €;
      the `.ics` attachment adds the event to your phone's calendar.
- [ ] Her notification inbox: the booking notice with your details; "Reply" goes to your address.
- [ ] Her Google Calendar: a green event "Your Name, Индивидуална консултация" with your phone, email, reason
      and note; reminder 30 minutes before.
- [ ] Admin → Часове lists the booking.
- [ ] The same time is no longer offered on the site (refresh).

### 12.4 Booking online and family

- [ ] Book a family session (90 min), online. Title has "(онлайн)", location "Онлайн", price 70 €, 90 min.

### 12.5 Same time twice

- [ ] Open the booking page in two browsers, pick the same free time in both, submit one, then the other:
      the second must say the time was just taken.

### 12.6 Cancelling

- [ ] Admin → Часове → cancel one test booking. Its calendar event disappears; the time is offered again.
- [ ] Delete the other test booking's event **in Google Calendar**. Open Admin → Часове: it shows
      „отменен (изтрит от Google Календар)“ and the time is offered again on the site.
- [ ] Make one more test booking, then drag its event to another hour in Google Calendar. Admin → Часове
      shows the new time. Cancel it.
- [ ] Each test booking shows „Имейл до клиента: изпратен“ and „Известие до вас: изпратен“.

### 12.7 Contact form

- [ ] Send a message from `/kontakti`. She receives it (Reply goes to you), you receive a confirmation with a
      copy of your message, and it appears in Admin → Съобщения with both emails „изпратен“.

### 12.8 Articles

- [ ] Create a test article with a cover image and an image in the text; publish; check it on `/statii` and
      on the home page; delete it.

### 12.9 English and phones

- [ ] Repeat one booking on `/en/book` in English: emails arrive in English.
- [ ] Book once from a phone; check the menu, the booking steps and the confirmation.

### 12.10 Email delivery

- [ ] If any email landed in spam, mark it "Not spam" and check the DNS records in Part 7.2 (all green, DMARC
      added).

---

## Part 13. Going live

### 13.1 Google Search Console

1. In the practice account, open <https://search.google.com/search-console> → **Add property**.
2. **Domain** property → enter `yourdomain.bg` → Google shows a TXT record → add it at the registrar → **Verify**.
   (Alternative: **URL prefix** → **HTML tag** → copy only the `content="..."` value into Admin → Данни на
   сайта → Google Search Console → Save.)
3. **Sitemaps** → enter `sitemap.xml` → **Submit**.
4. **URL Inspection** → paste the home page address → **Request indexing**. Repeat for `/uslugi` and `/za-men`.

What the site already does for search engines, so you don't need to:

- `robots.txt` and `sitemap.xml` are generated automatically. New articles appear in the sitemap the moment
  they are published; deleted ones disappear.
- Every page has its own title, description, canonical address, Bulgarian/English language links (hreflang),
  social preview tags and image, and structured data for Google (practice, person, services, articles,
  FAQ, breadcrumbs).
- The admin panel, the API and 404 pages are excluded from indexing.
- Vercel preview deployments (every branch has its own address) are blocked from indexing.
- Once `NEXT_PUBLIC_SITE_URL` is the real domain, the `teodoraboyadzhieva.vercel.app` address forwards
  every visitor and crawler to it, so Google sees one site, not two copies.

After a few days, Search Console → **Pages** shows what is indexed. "Alternate page with proper canonical
tag" and "Excluded by noindex" entries are normal (they are the `/bg` and English copies without a
translation).

### 13.1a Google Analytics (through Tag Manager)

The site loads Google Tag Manager container `GTM-56M58S59` (set in `lib/site.ts`; `NEXT_PUBLIC_GTM_ID` in
Vercel overrides it), and only after the visitor presses „Разрешавам“ in the cookie prompt. Nothing from
Google loads before that, in development, or on preview deployments. Visitors can change their choice with
the „Бисквитки“ link in the footer; the privacy policy describes it.

What has to exist on Google's side, in the practice account:

1. <https://analytics.google.com> → create a **GA4 property** (time zone Bulgaria, currency EUR) → **Web**
   data stream for the domain. Copy the **Measurement ID** (`G-XXXXXXXXXX`).
2. In the stream, keep **Enhanced measurement** on, including **Page changes based on browser history
   events**: the site changes pages without full reloads, and this is what counts those page views.
3. <https://tagmanager.google.com> → container `GTM-56M58S59` → **Tags → New → Google Tag** → Tag ID = the
   Measurement ID → trigger **Initialization: All Pages** → Save → **Submit / Publish**. Nothing is measured
   until the container is published.
4. GA4 **Admin → Data collection and modification → Data retention**: 14 months. **Google signals**: off.
   No link to Google Ads. These keep the setup in line with the privacy policy ("not used for advertising").
5. Check: open the live site in a private window → „Разрешавам“ → GA4 **Reports → Realtime** shows you
   within a minute. Tag Manager's **Preview** mode works too, after allowing in the prompt.

 (most important for "психолог Шумен")

1. <https://business.google.com> in the practice account. First search Google Maps for her name: if a profile
   already exists (created by her or by Google), don't make a second one. Request access to it with the
   practice account (**Claim this business** / **Request access**), or, if she manages it from her old
   account, have her add the practice Gmail under **Business Profile settings → People and access** as
   **Owner**. Two profiles for one practice hurt local ranking.
2. Business name: exactly as on the site. Category: **Psychologist** (Психолог); secondary: Psychotherapist.
3. Address: ул. „Цар Освободител“ 97, ет. 2, кабинет 35, 9700 Шумен. Phone and website as on the site.
4. Hours: the same as the site (Part 4.2). Add special hours for holidays.
5. **Booking link** / "Appointment URL": `https://yourdomain.bg/zapazi-chas`.
6. Verification: Google offers a postcard, phone, or video. Follow its instructions.
7. Photos: the office, the entrance, her portrait. Description: a short version of the "За мен" text.
8. Ask satisfied clients (who are comfortable with it) for a Google review.

### 13.3 The old WordPress site

At `teodorapsychology.wordpress.com`:

- Best: WordPress.com's paid **Site Redirect** upgrade sends every old address to the new domain, keeping
  Google rankings.
- At least: add a clear notice and link to the new site at the top of the home page and in the menu.

### 13.4 Consistent details everywhere

Facebook page (website link and "Book now" button → `/zapazi-chas`), superdoc.bg and other directories,
the Bulgarian Psychological Society's register if it lists websites: same name, address, phone and website
everywhere. Google uses this consistency for local ranking.

---

## Part 14. Teodora's manual

### 14.1 Signing in

`https://yourdomain.bg/adminpanel` → password → **Влезте**. Bookmark it on her phone and computer. It is not
linked anywhere on the site.

### 14.2 Табло

Upcoming bookings, and the status of the connected services. If anything there turns red, tell the developer.

### 14.3 Часове (bookings)

- Every booking with date, time, type, format, name, phone, email, reason, note, and whether the
  confirmation to the client and the notification to her were delivered.
- The list is synchronised with her Google Calendar each time it opens (Part 4.6): sessions she deleted or
  moved there show up here as cancelled or at their new time.
- **Отмени** (cancel): removes the event from her Google Calendar and frees the time on the site. The client
  is **not** emailed automatically; she should call or write to them.
- Phone bookings: add them only to Google Calendar.

### 14.4 Съобщения

Messages from the contact form; unread ones are marked with a small dot. She also receives each one by email.

### 14.5 Статии (articles)

1. **Нова статия**.
2. BG / EN tabs at the top switch the language being written. Bulgarian is required; English is optional.
3. Fill in:
   - **Заглавие**: the title.
   - Short description: shown on article cards and in Google results (one or two sentences).
   - Tags: e.g. `тревожност, родителство`.
   - **Снимка**: upload a JPG, PNG or WEBP (up to 8 MB; resized automatically), or paste an image address.
   - **Описание на снимката**: a few words describing the photo, for blind visitors and Google.
4. Write the text in the editor: headings (H2, H3), bold, lists, quotes, links, images in the text.
5. Status: **Чернова** keeps it hidden; **Публикувана** shows it on `/statii` and on the home page right away.
   **Дата** sets the date shown.
6. **Save**. Open the site to check it.
7. Editing and deleting: from the article list, including the starting articles.

Tips: one article a month helps Google; titles that match what people search ("Как да разпознаем паник атака",
"Какво е EMDR терапия"); always add an image description; don't use photos without permission (free sources:
Unsplash, Pexels).

### 14.6 Данни на сайта

See Part 11. Things she will change most: days off, working hours, prices.

---

## Part 15. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Dashboard: Google Календар red | One of the three Google variables missing, or no redeploy | Part 10, redeploy |
| Booking page: "please call" / calendar unavailable | Google refuses: wrong key, calendar not shared, Calendar API off | Vercel → project → **Logs**, search `Google Calendar`. `403`/`404` → redo 5.6 sharing with the exact service account email and "Make changes to events"; `401`/`invalid_grant` → the key was pasted wrongly or deleted, create a new key (5.5) |
| Hours she blocked are still offered | Event in another calendar, all-day, marked Free, or declined | Part 4.5 and 6.1 |
| A cancelled time is still unavailable | Deleted in Google Calendar but not cancelled in the admin panel | Cancel it in Admin → Часове |
| No emails at all | Resend not set, domain not verified, `EMAIL_FROM` not on the verified domain | Part 7; dashboard status; Vercel logs `[email` |
| Emails land in spam | Missing DKIM/SPF/DMARC | Part 7.2, all records green |
| "Сървърът не позволява запис на файлове" | `DATABASE_URL` missing in Vercel, or no redeploy | Part 8.3, Part 10 |
| Dashboard: База данни red | Wrong connection string or password, migration not run, project paused | Vercel logs `[db]`; recheck 8.2 and 8.3; restore the project in Supabase |
| Booking marked „отменен (изтрит от Google Календар)“ unexpectedly | The event was deleted or moved to another calendar | Expected behaviour (Part 4.6); re-create the event or ask the client to book again |
| Emails show „неуспешен“ | Domain not verified in Resend yet, or wrong `EMAIL_FROM` | Part 7.2 |
| Admin password not accepted | Typo, or variable not redeployed | Check `ADMIN_PASSWORD`, redeploy |
| Changes in admin not visible | Cache refresh | Wait a minute, hard refresh (Ctrl+F5) |
| Wrong times (one hour off) | Her calendar's time zone | Google Calendar → Settings → General → Time zone: **(GMT+02:00) Eastern European Time, Sofia** |
| Site down after a push | Build error | Vercel → Deployments → the failed one → read the log; **Promote** the previous deployment to restore the site instantly |

Vercel logs: project → **Logs** (or a deployment → **Runtime Logs**). Booking messages start with
`[booking]`, contact with `[contact]`, emails with `[email`.

---

## Part 16. Maintenance, security and costs

### 16.1 Regular tasks

| When | Task |
| --- | --- |
| Every January | Add the year's public holidays she doesn't work as days off |
| Before vacations | Add the days off |
| Monthly | Glance at Admin → Табло; publish an article |
| Yearly | Domain renewal (auto), review prices and texts |
| Every 1 to 2 years | Rotate the Google key: create a new key (5.5), update Vercel, redeploy, then delete the old key in Google Cloud |

### 16.2 Security

- Secrets only in the notepad (plus its USB copy) and in Vercel.
- If a secret leaks: Google key → delete it in Google Cloud and create a new one; Resend key → revoke and
  create; admin password and session secret → change both in Vercel and redeploy.
- If the laptop with the notepad is lost or stolen: change the practice Google password first (it opens
  Resend and Supabase), then the admin password, the Resend key, the Google key and the database password.
- To cut the site's access to her calendar instantly: Google Calendar → Settings → her calendar → remove the
  service account from sharing.
- Turn on 2-step verification on every account (Google, Vercel, Resend, Supabase, registrar, GitHub).

### 16.3 GDPR

- Booking data (including the reason for the visit) is personal health-related data. The privacy policy at
  `/poveritelnost` describes what is collected; update it once Supabase, Resend and Google are final
  (I can draft the wording; a lawyer's review is worth it).
- Keep data in the EU (Supabase Frankfurt, Resend Ireland).
- Delete old bookings and messages that are no longer needed (e.g. older than two years) from the admin panel.

### 16.4 Monthly costs

| Item | Cost |
| --- | --- |
| Domain | 15 to 40 €/year |
| Vercel Pro | about $20/month |
| Resend | free (up to 3,000 emails/month) |
| Supabase | free; Pro $25/month optional |
| Google Cloud, Calendar API | free |
| Map (OpenStreetMap) | free |

---

## Part 17. Suggestions for later

1. **Automatic video link for online sessions.** She creates one permanent Google Meet or Zoom link, enters it
   in the admin panel, and online confirmations include it. No more sending links by hand.
2. **Reminder email the day before**, sent automatically every morning. Fewer no-shows.
3. **Cancel or reschedule link in the confirmation email**, allowed up to e.g. 24 hours before. Frees the slot
   without a phone call, and she gets notified.
4. **Cancellation email to the client** when she cancels in the admin panel.
5. **Service pages for EMDR and for psychological support during cancer treatment**: both are in her texts now
   but have no page, and both are searched for locally.
6. **Privacy-friendly statistics** (Vercel Web Analytics or Plausible): visits and popular pages, no cookies,
   no banner.
7. **Privacy policy update** for the final setup.

---

## Appendix: full checklist

**Prepare**
- [ ] Decisions in 1.1 written down
- [ ] Notepad file outside the project folder, USB copy made
- [ ] Practice Google account created, her phone and Yahoo as recovery, 2-step on, backup codes saved
- [ ] Separate Chrome profile for the practice account
- [ ] Teodora has the Google and admin passwords on paper

**Domain and hosting**
- [ ] Domain bought, auto-renew on
- [ ] Vercel Pro, production branch `main`
- [ ] Domain and `www` added, both Valid, HTTPS works

**Google Calendar**
- [ ] Cloud project `teodora-site`, Calendar API enabled
- [ ] Service account `booking` created, JSON key saved
- [ ] Main calendar shared with the service account, "Make changes to events"
- [ ] Calendar ID noted
- [ ] Her time zone is Sofia
- [ ] Hospital shifts and other commitments in the main calendar as Busy events
- [ ] Practice account on her phone, calendar visible, notifications on

**Email**
- [ ] Resend account, domain verified (all records green), DMARC added
- [ ] API key created and saved
- [ ] `EMAIL_FROM` decided

**Database**
- [ ] Supabase project in Frankfurt, database password saved
- [ ] Migration SQL run, five tables visible
- [ ] Transaction pooler connection string saved as `DATABASE_URL`

**Vercel**
- [ ] All variables from Part 10 added for Production
- [ ] Redeployed
- [ ] Dashboard: four services green

**Settings**
- [ ] Contacts, notification email
- [ ] Prices and durations
- [ ] Working hours, step, break, notice, horizon, days off
- [ ] Reasons for visit

**Test (Part 12)**
- [ ] All boxes ticked, test bookings cancelled, test article deleted

**Going live**
- [ ] Search Console verified, sitemap submitted
- [ ] Google Business Profile with booking link
- [ ] Old WordPress site redirects or links to the new one
- [ ] Facebook and directories updated
- [ ] Teodora shown how to use the admin panel (Part 14)
