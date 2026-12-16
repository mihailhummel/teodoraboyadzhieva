# Launch guide

Everything needed to take the site from the Vercel preview to a working, live site: booking, calendar,
emails, admin panel, articles and search. Follow the steps in order; each one says what you need and how to
check it worked.

---

## 0. Read this first: what is not ready yet

**Data storage is the one blocker.** Right now the site saves bookings, contact messages, articles,
uploaded images and admin settings as JSON files in `./data`. That works on your computer, but **Vercel
does not allow writing files**. On the live Vercel site today:

| Feature | What happens on Vercel now |
| --- | --- |
| Booking | The Google Calendar event is created, then saving the booking fails. The visitor sees an error and **no emails are sent**. |
| Contact form | Works only if Resend is set up (the email is sent, the archive copy is lost). Without Resend the visitor sees "sent" but **nothing arrives anywhere**. |
| Admin: articles, settings, image upload | Saving fails with "Сървърът не позволява запис на файлове". |
| Prices, hours, texts | Fine (they come from the code). |

So the site must not be announced until **step 6 (Supabase)** is done. The Supabase connection is code that
still has to be written (about one working session); the account setup is described below so it is ready.

---

## 1. Decide these with the client first

1. **Domain name.** For example `teodorapsychology.bg` or `teodoraboyadzhieva.bg` (.bg domains are bought
   from Bulgarian registrars such as icn.bg or superhosting.bg; .com from Cloudflare, Namecheap or Porkbun).
   Emails are sent from this domain, so it is needed for Resend.
2. **Who owns the accounts.** Recommended: everything (Google Cloud, Vercel, Resend, Supabase, domain) in the
   client's name or with her as owner, you as a member. Then she never depends on your personal accounts.
3. **Which email receives notifications** about new bookings and messages (her Gmail or the Yahoo address).
4. **How online sessions get a video link.** See suggestion 2 in section 11.
5. **Vercel plan.** Vercel's free Hobby plan is for personal, non-commercial use. A private practice is
   commercial, so plan for **Vercel Pro (about $20/month)**, or ask me to move hosting elsewhere.

---

## 2. Put the approved version on `main`

Vercel builds the live site from `main`. All feedback rounds are on the `redesign` branch.

```powershell
git checkout main
git merge redesign
git push origin main
```

`main` keeps every older version in its history, and the tag `v1` still marks the very first version.

---

## 3. Domain and Vercel

1. Vercel → the project → **Settings → Domains → Add**: enter `www.yourdomain.bg` and `yourdomain.bg`.
   Make `www` redirect to the bare domain, or the other way round; just pick one.
2. Vercel shows the DNS records to add (an `A` record for the bare domain, a `CNAME` for `www`). Add them at
   the registrar. It takes from minutes to a few hours.
3. When Vercel shows both domains as **Valid**, continue.

**Check:** `https://yourdomain.bg` opens the site with a padlock.

---

## 4. Google Calendar (booking)

How it works: when someone opens the booking calendar, the site asks Google which hours in her calendar are
busy and hides them. When someone books, the site creates an event in her calendar (green, with a 30-minute
reminder) with the client's name, phone, email, reason and note. Anything she puts in her calendar (hospital
shifts, holidays, private plans) automatically blocks those hours.

The site talks to Google through a **service account**: a robot Google user that she shares her calendar
with. Nobody's password is stored in the site.

You need: her Google account (expect 2-step verification prompts on her phone).

### 4.1 Create the Google Cloud project

1. Sign in as her and open <https://console.cloud.google.com/>. Accept the terms if asked (no billing or
   card is needed for the Calendar API).
2. Top bar → project picker → **New project**. Name: `teodora-site`. Create, then select it.
3. Menu → **APIs & Services → Library** → search **Google Calendar API** → **Enable**.

### 4.2 Create the service account and its key

1. Menu → **IAM & Admin → Service Accounts → Create service account**.
   - Name: `booking`. Click **Create and continue**, skip the optional roles, **Done**.
2. Open the new service account → copy its email (looks like
   `booking@teodora-site.iam.gserviceaccount.com`).
3. **Keys** tab → **Add key → Create new key → JSON** → a `.json` file downloads.
   Keep it private: never commit it or send it by chat. Delete it from Downloads once the values are in
   Vercel.

### 4.3 Share her calendar with the service account

1. Open <https://calendar.google.com> as her → gear icon → **Settings**.
2. Left side, under **Settings for my calendars**, click her main calendar (her name).
3. **Share with specific people or groups → Add people and groups** (BG: „Споделяне с конкретни хора или
   групи“) → paste the service account email.
4. Permission: **Make changes to events** (BG: „Извършване на промени в събитията“). **Send**.
5. Further down on the same page, **Integrate calendar → Calendar ID**: for the main calendar it is her Gmail
   address. Copy it.

Tip: if she prefers bookings in a separate calendar, create one (e.g. "Записвания от сайта"), share that one
instead and use its Calendar ID. Note that then only that calendar blocks hours, unless her other
commitments are in it too. Using her main calendar is simpler.

### 4.4 Values for Vercel

From the JSON file:

| Vercel variable | Value |
| --- | --- |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `client_email` |
| `GOOGLE_PRIVATE_KEY` | `private_key`, the whole thing from `-----BEGIN PRIVATE KEY-----` to `-----END PRIVATE KEY-----\n`. Paste it as it is in the file (with the `\n` sequences); the site converts them. |
| `GOOGLE_CALENDAR_ID` | the Calendar ID from 4.3 |

**Check (after step 8):** `/adminpanel` → the dashboard shows **Google Календар** as connected. Put a test
event in her calendar for next Monday 14:00 to 15:00; the 14:30 slot on that day disappears from the site's
calendar.

---

## 5. Emails (Resend)

Used for: the client's booking confirmation (with a calendar file attached), her notification about each
booking and message (she can reply directly to the client), and the automatic reply to the contact form.

1. Sign up at <https://resend.com> (free plan: 3,000 emails/month, 100/day, plenty).
2. **Domains → Add domain** → enter the domain. Region: **Ireland (eu-west-1)**.
3. Resend lists DNS records (an MX and a TXT record for a `send` subdomain, plus a DKIM TXT record). Add
   each exactly as shown at the registrar. Click **Verify**; it usually turns green within an hour.
4. **API Keys → Create API key**, permission **Sending access**, domain: the one you added. Copy it once
   (`re_...`).
5. Vercel variables:
   - `RESEND_API_KEY` = the key
   - `EMAIL_FROM` = `Теодора Бояджиева <zapisvane@yourdomain.bg>` (any address on the verified domain; it
     does not need a real mailbox, because replies go to her own address).

**Check:** dashboard shows **Имейли (Resend)** as connected; then make a test booking (step 9).

Optional but recommended: a real mailbox on the domain (e.g. `office@yourdomain.bg`) through the
registrar's mail service, Zoho Mail (free) or Google Workspace. Not needed for the site to work.

---

## 6. Supabase (storage for bookings, messages, articles, images, settings)

> The code for this is **not written yet**. Do 6.1 now; I will connect it and then hand you the SQL for 6.2.

### 6.1 Account and project

1. Sign up at <https://supabase.com> (you can use her Google account; or yours, then invite her to the
   organisation as Owner).
2. **New project**:
   - Name: `teodora-site`
   - Database password: generate one and save it in a password manager (needed rarely).
   - Region: **Central EU (Frankfurt)**. Bookings contain health-related personal data, so keep it in the EU.
   - Plan: Free is enough to start (500 MB database, 1 GB files). Free projects **pause after 7 days with no
     activity**. Normal site traffic keeps it awake, but if that ever worries her, Pro is $25/month.
3. **Project Settings → API**: note the **Project URL** and the **service_role** secret key. These become
   `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel. The service key gives full access: it lives only
   in Vercel, never in the browser or in git.

### 6.2 What I will build (for your information)

- Tables: `settings` (one row), `articles`, `bookings`, `messages`. Row Level Security turned on with no
  public policies, so only the server (with the service key) can read or write them.
- A Storage bucket `media` (public read) for article images; uploads keep going through the admin panel,
  which resizes them to WEBP first.
- A unique constraint on booking start times, so two people can never get the same slot, even when two
  bookings arrive in the same second.
- A one-time import of the starting articles and settings.
- Only `lib/store/*` and the upload route change; the rest of the site stays the same.

---

## 7. Admin password

Generate two long random strings (PowerShell):

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

Run it twice:

- `ADMIN_PASSWORD`: one of them, or a long passphrase she can type. She signs in at
  `https://yourdomain.bg/adminpanel`.
- `ADMIN_SESSION_SECRET`: the other one. Changing it later signs everyone out.

Without `ADMIN_PASSWORD` the admin panel stays locked on the live site (the `teodora-admin` password works
only on your computer).

---

## 8. Enter everything in Vercel and redeploy

Vercel → project → **Settings → Environment Variables**. Add each one for **Production** (and Preview if
you want previews to work too):

| Variable | Required | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | `https://yourdomain.bg` (no slash at the end) |
| `ADMIN_PASSWORD` | yes | step 7 |
| `ADMIN_SESSION_SECRET` | yes | step 7 |
| `NOTIFY_EMAIL` | optional | where booking and message notifications go (can be changed in the admin panel) |
| `RESEND_API_KEY` | yes | step 5 |
| `EMAIL_FROM` | yes | step 5 |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | yes | step 4 |
| `GOOGLE_PRIVATE_KEY` | yes | step 4 |
| `GOOGLE_CALENDAR_ID` | yes | step 4 |
| `SUPABASE_URL` | yes, once built | step 6 |
| `SUPABASE_SERVICE_ROLE_KEY` | yes, once built | step 6 |
| `GOOGLE_SITE_VERIFICATION` | optional | step 10 (can also be set in the admin panel) |

Then **Deployments → the latest one → ⋯ → Redeploy**. Variables only take effect after a new deploy.

---

## 9. Test before announcing

Do this on the live domain, with your own phone/email as the "client":

1. `/adminpanel` → sign in → the dashboard shows all four services in green.
2. **Booking, in the office:** book an individual session next week.
   - The page shows the success message.
   - Your inbox: confirmation with date, time, address, price and a `.ics` attachment that adds to your calendar.
   - Her notification inbox: the booking notice; "Reply" goes to your address.
   - Her Google Calendar: a green event with your details.
   - Admin → **Часове**: the booking is listed.
   - The same slot is no longer offered on the site.
3. **Booking, online:** same checks, the event says "онлайн".
4. **Cancel** the test bookings in Admin → Часове and check the calendar events disappear.
5. **Contact form:** she receives the message, you receive the automatic reply, it shows in Admin →
   **Съобщения**.
6. **Article:** create a short test article with an image (section 12), check it on `/statii`, then delete it.
7. **Settings:** change something harmless (e.g. a blocked date) and see it on the site within a minute.
8. Phone check: home page, booking on a phone, menu.
9. Check the spam folder for the first emails; if they land there, mark them "Not spam" once.

---

## 10. After launch (search and Google)

1. **Google Search Console** (<https://search.google.com/search-console>) with her account → **Add property →
   Domain** → verify with the DNS TXT record (or: URL prefix → HTML tag → paste the code into Admin → Данни
   на сайта → Google). Then **Sitemaps** → submit `sitemap.xml`.
2. **Google Business Profile** (<https://business.google.com>): the most important thing for "психолог
   Шумен". Category **Psychologist**, same name, address, phone and hours as the site, website link, booking
   link (`https://yourdomain.bg/zapazi-chas`), photos of the office. Ask happy clients for reviews.
3. **Old WordPress site:** on teodorapsychology.wordpress.com add a clear link to the new site at the top of
   every page, or buy WordPress.com's "Site Redirect" so old links and Google rankings carry over.
4. **Same details everywhere:** Facebook page, superdoc.bg and similar directories: identical name, address,
   phone and website.
5. Update the Facebook page's website and "Book" button to the new domain.

---

## 11. Suggestions

Ranked by how much they would help her. Say which ones you want and I will build them.

1. **Supabase connection** (section 6). Required for launch.
2. **Video link for online sessions.** Right now the confirmation says she will send a link before the
   session, so she has to do that by hand every time. Option: she creates one permanent Google Meet or
   Zoom link, enters it in the admin panel, and online confirmations include it automatically.
3. **Reminder email the day before** each session (sent automatically every morning by a Vercel Cron job).
   Reduces no-shows.
4. **Cancel or move link in the confirmation email**, so clients can free the slot themselves (up to e.g.
   24 hours before) instead of calling.
5. **Two new service pages: EMDR and "Психологическа подкрепа при онкологично заболяване".** Both are now
   in her texts but have no page, and both are things people search for ("EMDR терапия Шумен",
   "психолог онкоболни"). She is also a member of the Bulgarian Psycho-Oncology Association, which supports
   the second one.
6. **Half-hour start times** (one setting in Admin → Данни на сайта → "Стъпка между часовете" = 30), so
   Tuesday to Thursday mornings also offer 11:30, and afternoons 14:00, 15:00, and so on. It shows more
   buttons, so it is her choice.
7. **Privacy-friendly visitor statistics** (Vercel Web Analytics or Plausible): she sees how many people
   visit and which pages, with no cookies and no cookie banner.
8. **Privacy policy review** for the final setup (Supabase in Frankfurt, Resend, Google Calendar), since
   booking reasons are health data under GDPR. I can update the text; a lawyer's read is worth it.
9. **Articles plan:** one article a month on topics people search for locally (anxiety, panic attacks,
   children's behaviour, EMDR, oncology support) helps the site rank for "психолог Шумен".

---

## 12. For the client: how to use the admin panel

Address: `https://yourdomain.bg/adminpanel` (not linked anywhere on the site, hidden from Google).

**Табло:** next bookings and whether the services are connected.

**Статии → Нова статия**
1. Title, short description (shown on the article cards and in Google) and tags (e.g.
   „тревожност, родителство“). The BG / EN tabs at the top switch the language being edited; the English
   version is optional.
2. Cover image: **upload** a JPG/PNG/WEBP (up to 8 MB; it is resized automatically) or paste an image address,
   and write a short image description (for blind visitors and Google).
3. Write the text in the editor: headings, bold, lists, quotes, links, images inside the text.
4. Status **Чернова** (draft, not visible on the site) to finish later, or **Публикувана**. Published
   articles appear on `/statii` and on the home page straight away. The date can be set too.
5. Edit or delete any article from the list, including the starting ones.

**Часове:** all bookings with contact details; cancel one (it is also removed from her Google Calendar,
and the slot is free again). To block time, she simply adds an event to her Google Calendar.

**Съобщения:** everything sent through the contact form, marked read/unread.

**Данни на сайта**
- Contacts: phone, emails, address, map position.
- Prices and session types: name, description, price, duration, whether it can be booked online.
- Online booking: working hours per weekday (several intervals per day are possible), step between start
  times, break between sessions, minimum notice (now 12 hours), how many days ahead (now 45), days off
  (holidays, vacation), turn office/online booking on or off, or stop online booking entirely.
- Reasons for visit shown in the booking form.
- Social networks and the Google Search Console code.

---

## 13. Running costs

| Service | Cost |
| --- | --- |
| Domain | about 15 to 40 €/year (.bg costs more than .com) |
| Vercel | Pro about $20/month (Hobby is non-commercial only) |
| Resend | free up to 3,000 emails/month |
| Supabase | free; Pro $25/month only if she wants no pausing and daily backups |
| Google Cloud (Calendar API) | free |
| Map (OpenStreetMap) | free |
