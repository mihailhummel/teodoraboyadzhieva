import { NextResponse, type NextRequest } from "next/server";
import { readSettings } from "@/lib/store/settings";
import { bookableTypes, monthAvailability } from "@/lib/booking/availability";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type") ?? "";
  const month = request.nextUrl.searchParams.get("month") ?? "";
  if (!rateLimit(`avail:${clientIp(request.headers)}`, 120, 60_000)) {
    return NextResponse.json({ error: "rate-limited" }, { status: 429 });
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return NextResponse.json({ error: "invalid-month" }, { status: 400 });
  }
  const settings = await readSettings();
  if (!settings.booking.enabled) return NextResponse.json({ error: "disabled" }, { status: 503 });
  const item = bookableTypes(settings).find((p) => p.id === type);
  if (!item) return NextResponse.json({ error: "invalid-type" }, { status: 400 });

  try {
    const data = await monthAvailability(settings, item, month);
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[booking] availability failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
