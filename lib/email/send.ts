import "server-only";
import type { EmailStatus } from "@/lib/types";

export type EmailAttachment = { filename: string; content: string; contentType?: string };

export type EmailMessage = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
};

export type SendResult = { ok: boolean; skipped?: boolean; error?: string };

/** What to record and show in the admin panel for one email. */
export function emailStatus(result: SendResult): EmailStatus {
  if (result.skipped) return "skipped";
  return result.ok ? "sent" : "failed";
}

/** Splits a list like "a@x.com, b@y.com" (commas, semicolons or spaces) into unique addresses. */
export function emailList(value: string | undefined): string[] {
  const seen = new Set<string>();
  for (const part of (value ?? "").split(/[\s,;]+/)) {
    const v = part.trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && !seen.has(v.toLowerCase())) seen.add(v.toLowerCase());
  }
  return [...seen];
}

/** Every address that receives booking and contact notifications; falls back to the public email. */
export function notifyRecipients(contact: { notifyEmail: string; email: string }): string[] {
  const list = emailList(contact.notifyEmail);
  return list.length ? list : [contact.email];
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

/**
 * Sends an email through the Resend HTTP API.
 * Without RESEND_API_KEY / EMAIL_FROM the message is only logged, so the site works in development.
 */
export async function sendEmail(message: EmailMessage): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.info(`[email:skipped] to=${String(message.to)} subject="${message.subject}" (RESEND_API_KEY or EMAIL_FROM not set)`);
    return { ok: true, skipped: true };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: Array.isArray(message.to) ? message.to : [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        reply_to: message.replyTo,
        attachments: message.attachments?.map((a) => ({
          filename: a.filename,
          content: Buffer.from(a.content, "utf8").toString("base64"),
          content_type: a.contentType,
        })),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const error = await res.text();
      console.error(`[email:error] ${res.status} ${error}`);
      return { ok: false, error };
    }
    return { ok: true };
  } catch (error) {
    console.error("[email:error]", error);
    return { ok: false, error: String(error) };
  }
}
