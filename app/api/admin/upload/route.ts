import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { isAdmin } from "@/lib/auth/session";
import { DATA_DIR, newId, storageErrorMessage } from "@/lib/store/json";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Нямате достъп." }, { status: 401 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Не е избран файл." }, { status: 400 });
  if (!ALLOWED.has(file.type)) return NextResponse.json({ error: "Позволени са само JPG, PNG и WEBP снимки." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Снимката е твърде голяма (максимум 8 MB)." }, { status: 400 });

  try {
    const input = Buffer.from(await file.arrayBuffer());
    const output = await sharp(input, { failOn: "error" })
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    const name = `${newId("img_")}.webp`;
    const dir = path.join(DATA_DIR, "uploads");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), output);
    return NextResponse.json({ url: `/media/${name}` });
  } catch (error) {
    console.error("[upload] failed", error);
    const code = (error as NodeJS.ErrnoException)?.code;
    return NextResponse.json({ error: code ? storageErrorMessage(error) : "Файлът не е валидна снимка." }, { status: 500 });
  }
}
