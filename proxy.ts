import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, routeSegments, type RouteKey } from "@/lib/i18n/config";
import { ADMIN_COOKIE } from "@/lib/auth/constants";

const internalKeys = Object.keys(routeSegments) as RouteKey[];
const bgToInternal = new Map(internalKeys.map((k) => [routeSegments[k].bg as string, k as string]));

function redirect(request: NextRequest, pathname: string, status: 307 | 308 = 308) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = status === 307 ? "" : url.search;
  return NextResponse.redirect(url, status);
}

const canonicalHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).host : "";
  } catch {
    return "";
  }
})();

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Once the site has its own domain, the production *.vercel.app address forwards to it,
  // so search engines see one site instead of two copies.
  const host = request.headers.get("host") ?? "";
  if (
    process.env.VERCEL_ENV === "production" &&
    canonicalHost &&
    host !== canonicalHost &&
    host.endsWith(".vercel.app")
  ) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL!.replace(/\/+$/, "")}${pathname}${request.nextUrl.search}`, 308);
  }

  // Admin panel: optimistic check only. Every admin page and action verifies the session itself.
  if (pathname === "/adminpanel" || pathname.startsWith("/adminpanel/")) {
    if (pathname.startsWith("/adminpanel/login")) return NextResponse.next();
    if (!request.cookies.get(ADMIN_COOKIE)?.value) {
      // Temporary: a permanent redirect would be cached by the browser and break the panel after login.
      return redirect(request, "/adminpanel/login", 307);
    }
    return NextResponse.next();
  }

  // Trailing slash normalisation
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return redirect(request, pathname.replace(/\/+$/, ""));
  }

  const segments = pathname.split("/").filter(Boolean);

  // English lives under /en and maps 1:1 to the internal folders.
  if (segments[0] === "en") return NextResponse.next();

  // The internal /bg prefix is never public: send it to the canonical Bulgarian URL.
  if (segments[0] === defaultLocale) {
    const rest = segments.slice(1);
    if (rest[0] && (internalKeys as string[]).includes(rest[0])) {
      rest[0] = routeSegments[rest[0] as RouteKey].bg;
    }
    return redirect(request, "/" + rest.join("/"));
  }

  // English segment names used without prefix (e.g. /about) redirect to the Bulgarian slug.
  if (segments[0] && (internalKeys as string[]).includes(segments[0]) && !bgToInternal.has(segments[0])) {
    const rest = [...segments];
    rest[0] = routeSegments[rest[0] as RouteKey].bg;
    return redirect(request, "/" + rest.join("/"));
  }

  // Bulgarian public URL: rewrite to the internal /bg route.
  const internal = [...segments];
  if (internal[0] && bgToInternal.has(internal[0])) internal[0] = bgToInternal.get(internal[0])!;
  const url = request.nextUrl.clone();
  url.pathname = "/" + [defaultLocale, ...internal].join("/");
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!_next/|api/|media/|favicon.ico|icon|apple-icon|manifest.webmanifest|robots.txt|llms.txt|sitemap.xml|sitemap.xsl|feed.xml|7ecc7c5d1b372d742042aba92b247d30.txt|opengraph-image|images/|icon-).*)",
  ],
};
