import { INDEXABLE, SITE_URL } from "@/lib/site";

/**
 * IndexNow (https://www.indexnow.org): tells Bing, Yandex, Seznam and Naver about a changed page
 * right away instead of waiting for the next crawl. Google does not take part; it reads the
 * sitemap and the RSS feed. The key is public by design and is served from public/<key>.txt.
 */
export const INDEXNOW_KEY = "7ecc7c5d1b372d742042aba92b247d30";

export async function pingIndexNow(urls: string[]): Promise<void> {
  // Only the live deployment on Vercel: preview and local builds must not announce their URLs.
  if (!INDEXABLE || process.env.VERCEL_ENV !== "production" || !urls.length) return;
  const host = new URL(SITE_URL).host;
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: urls }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok && res.status !== 202) console.warn(`IndexNow answered ${res.status}`);
  } catch (error) {
    console.warn("IndexNow ping failed", error);
  }
}
