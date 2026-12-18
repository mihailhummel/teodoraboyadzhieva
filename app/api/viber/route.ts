import { getSettings } from "@/lib/store/settings";
import { formatPhone, viberHref } from "@/lib/format";
import { escapeHtml } from "@/lib/email/templates";

/**
 * Opens a Viber chat with the practice. Used from the confirmation emails: many email apps remove
 * viber:// links, so the email links here (https) and this page hands over to the Viber app,
 * with the number visible in case Viber is not installed.
 */
export async function GET() {
  const settings = await getSettings();
  const href = viberHref(settings.contact.phone);
  const phone = formatPhone(settings.contact.phone, "bg");
  const html = `<!doctype html><html lang="bg"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Viber | Теодора Бояджиева</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f1e8;font-family:Arial,Helvetica,sans-serif;color:#1e3a2c">
<main style="max-width:420px;padding:32px;text-align:center">
<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:28px;margin:0 0 12px">Отваряне на Viber</h1>
<p style="font-size:17px;line-height:1.6;margin:0 0 24px">Ако Viber не се отвори сам, натиснете бутона или потърсете номера ${escapeHtml(phone)} във Viber.</p>
<a href="${escapeHtml(href)}" style="display:inline-block;background:#665cac;color:#fff;padding:14px 26px;border-radius:2px 18px 2px 18px;font-weight:bold;font-size:16px;text-decoration:none">Отвори Viber</a>
</main>
<script>location.href=${JSON.stringify(href)};</script>
</body></html>`;
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "public, max-age=3600" },
  });
}
