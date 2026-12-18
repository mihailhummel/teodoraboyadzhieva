import type { Locale } from "@/lib/i18n/config";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type Row = [string, string];

/** A simple, client-friendly HTML layout that renders well in Gmail, Outlook and Apple Mail. */
export function emailLayout(opts: {
  preheader: string;
  heading: string;
  intro: string;
  rows?: Row[];
  outro?: string;
  button?: { label: string; href: string };
  footer: string;
}) {
  const rows = (opts.rows ?? [])
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #e3e0d6;color:#5a6a5f;font-size:13px;width:38%;vertical-align:top">${escapeHtml(k)}</td><td style="padding:10px 0;border-bottom:1px solid #e3e0d6;color:#17221c;font-size:15px;vertical-align:top">${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f1e8;font-family:Arial,Helvetica,sans-serif">
<span style="display:none;max-height:0;overflow:hidden">${escapeHtml(opts.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f1e8;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:2px 28px 2px 28px;overflow:hidden">
<tr><td style="background:#1e3a2c;padding:28px 32px;color:#f5f1e8;font-family:Georgia,'Times New Roman',serif;font-size:22px">Теодора Бояджиева<div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#b9c6ae;margin-top:6px">Психолог · Шумен</div></td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:26px;color:#1e3a2c">${escapeHtml(opts.heading)}</h1>
<p style="margin:0 0 20px;color:#2c3a31;font-size:15px;line-height:1.6">${escapeHtml(opts.intro)}</p>
${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>` : ""}
${opts.outro ? `<p style="margin:24px 0 0;color:#2c3a31;font-size:15px;line-height:1.6">${escapeHtml(opts.outro).replace(/\n/g, "<br>")}</p>` : ""}
${opts.button ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 0"><tr><td style="background:#665cac;border-radius:2px 18px 2px 18px"><a href="${escapeHtml(opts.button.href)}" style="display:inline-block;padding:13px 24px;color:#ffffff;font-size:15px;font-weight:bold;text-decoration:none">${escapeHtml(opts.button.label)}</a></td></tr></table>` : ""}
</td></tr>
<tr><td style="padding:20px 32px;background:#eef1e8;color:#5a6a5f;font-size:12px;line-height:1.6">${escapeHtml(opts.footer).replace(/\n/g, "<br>")}</td></tr>
</table></td></tr></table></body></html>`;
}

export function emailText(heading: string, intro: string, rows: Row[] = [], outro = "", footer = ""): string {
  return [heading, "", intro, "", ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), "", outro, "", footer]
    .filter((l, i, arr) => !(l === "" && arr[i - 1] === ""))
    .join("\n");
}

export type BookingEmailData = {
  name: string;
  email: string;
  phone: string;
  dateLabel: string;
  timeLabel: string;
  typeLabel: string;
  formatLabel: string;
  reasonLabel: string;
  note: string;
  firstVisit: boolean;
  priceLabel: string;
  location: string;
  practicePhone: string;
  practiceEmail: string;
  /** https link that opens a Viber chat with the practice */
  viberLink: string;
};

function viberButton(locale: Locale, href: string) {
  return { label: locale === "bg" ? "Пишете ми във Viber" : "Message me on Viber", href };
}

export function bookingClientEmail(locale: Locale, d: BookingEmailData) {
  const t =
    locale === "bg"
      ? {
          subject: `Потвърждение на час: ${d.dateLabel}, ${d.timeLabel}`,
          heading: "Часът ви е запазен",
          intro: `Здравейте, ${d.name}! Благодаря, че ми се доверихте. Ето детайлите за срещата ни.`,
          rows: [
            ["Дата", d.dateLabel],
            ["Час", d.timeLabel],
            ["Консултация", d.typeLabel],
            ["Формат", d.formatLabel],
            ["Място", d.location],
            ["Цена", d.priceLabel],
          ] as Row[],
          outro:
            "Ако не можете да дойдете или искате да преместите часа, моля, обадете ми се възможно най-рано.\nЗа онлайн консултация ще получите връзка за видео разговор преди срещата.\nМожете да ми пишете и във Viber на същия номер.",
          footer: `Теодора Бояджиева, психолог\nТелефон: ${d.practicePhone}\nИмейл: ${d.practiceEmail}`,
        }
      : {
          subject: `Booking confirmed: ${d.dateLabel}, ${d.timeLabel}`,
          heading: "Your session is booked",
          intro: `Hello ${d.name}, thank you for your trust. Here are the details of our session.`,
          rows: [
            ["Date", d.dateLabel],
            ["Time", d.timeLabel],
            ["Session", d.typeLabel],
            ["Format", d.formatLabel],
            ["Location", d.location],
            ["Fee", d.priceLabel],
          ] as Row[],
          outro:
            "If you cannot attend or would like to move the appointment, please call me as early as possible.\nFor an online session you will receive a video call link beforehand.\nYou can also message me on Viber at the same number.",
          footer: `Teodora Boyadzhieva, psychologist\nPhone: ${d.practicePhone}\nEmail: ${d.practiceEmail}`,
        };
  return {
    subject: t.subject,
    html: emailLayout({ preheader: t.subject, heading: t.heading, intro: t.intro, rows: t.rows, outro: t.outro, button: viberButton(locale, d.viberLink), footer: t.footer }),
    text: emailText(t.heading, t.intro, t.rows, `${t.outro}\nViber: ${d.viberLink}`, t.footer),
  };
}

export function bookingDoctorEmail(d: BookingEmailData) {
  const subject = `Нов час: ${d.name}, ${d.dateLabel} ${d.timeLabel}`;
  const rows: Row[] = [
    ["Дата", d.dateLabel],
    ["Час", d.timeLabel],
    ["Консултация", d.typeLabel],
    ["Формат", d.formatLabel],
    ["Причина", d.reasonLabel],
    ["Първа консултация", d.firstVisit ? "Да" : "Не"],
    ["Име", d.name],
    ["Телефон", d.phone],
    ["Имейл", d.email],
    ["Бележка", d.note],
  ];
  const intro = "Има ново онлайн записване от сайта. Часът е добавен в Google Календар.";
  const footer = "Това съобщение е изпратено автоматично от сайта. Отговорът на него отива директно при клиента.";
  return {
    subject,
    html: emailLayout({ preheader: subject, heading: "Нов запазен час", intro, rows, footer }),
    text: emailText("Нов запазен час", intro, rows, "", footer),
  };
}

export function contactDoctorEmail(d: { name: string; email: string; phone: string; message: string; locale: Locale }) {
  const subject = `Ново съобщение от сайта: ${d.name}`;
  const rows: Row[] = [
    ["Име", d.name],
    ["Имейл", d.email],
    ["Телефон", d.phone],
    ["Език", d.locale === "bg" ? "Български" : "Английски"],
    ["Съобщение", d.message],
  ];
  const intro = "Получено е ново съобщение чрез формата за контакт. Можете да отговорите директно на този имейл.";
  const footer = "Съобщението е запазено и в администраторския панел.";
  return {
    subject,
    html: emailLayout({ preheader: subject, heading: "Ново съобщение", intro, rows, footer }),
    text: emailText("Ново съобщение", intro, rows, "", footer),
  };
}

export function contactAutoReply(locale: Locale, d: { name: string; message: string; practicePhone: string; practiceEmail: string; viberLink: string }) {
  const t =
    locale === "bg"
      ? {
          subject: "Получих съобщението ви",
          heading: "Благодаря за съобщението",
          intro: `Здравейте, ${d.name}! Получих съобщението ви и ще ви отговоря възможно най-скоро, обикновено до един работен ден.`,
          outro: "Ако въпросът е спешен, обадете ми се по телефона или ми пишете във Viber.",
          footer: `Теодора Бояджиева, психолог\nТелефон: ${d.practicePhone}\nИмейл: ${d.practiceEmail}`,
        }
      : {
          subject: "I have received your message",
          heading: "Thank you for your message",
          intro: `Hello ${d.name}, I have received your message and will reply as soon as possible, usually within one working day.`,
          outro: "If your question is urgent, please call me or message me on Viber.",
          footer: `Teodora Boyadzhieva, psychologist\nPhone: ${d.practicePhone}\nEmail: ${d.practiceEmail}`,
        };
  const rows: Row[] = [[locale === "bg" ? "Вашето съобщение" : "Your message", d.message]];
  return {
    subject: t.subject,
    html: emailLayout({ preheader: t.subject, heading: t.heading, intro: t.intro, rows, outro: t.outro, button: viberButton(locale, d.viberLink), footer: t.footer }),
    text: emailText(t.heading, t.intro, rows, `${t.outro}\nViber: ${d.viberLink}`, t.footer),
  };
}
