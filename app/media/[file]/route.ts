import { MEDIA_NAME, readMedia } from "@/lib/store/media";

/** Serves images uploaded from the admin panel. Names are random and never reused, so they cache forever. */
export async function GET(_request: Request, { params }: RouteContext<"/media/[file]">) {
  const { file } = await params;
  if (!MEDIA_NAME.test(file)) return new Response("Not found", { status: 404 });
  try {
    const data = await readMedia(file);
    if (!data) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[media] read failed", error);
    return new Response("Error", { status: 500 });
  }
}
