import { NextResponse } from "next/server";
import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { adminRequestOk } from "@/lib/auth";
import { UPLOAD_DIR, addMedia, albumExists, listMedia, type MediaItem, type MediaType } from "@/lib/store";

const MB = 1024 * 1024;
const RULES: Record<MediaType, { exts: Record<string, string>; max: number; label: string }> = {
  image: { exts: { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" }, max: 15 * MB, label: "JPG, PNG or WebP up to 15 MB" },
  audio: { exts: { mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", ogg: "audio/ogg" }, max: 150 * MB, label: "MP3, M4A, WAV or OGG up to 150 MB" },
  magazine: { exts: { pdf: "application/pdf" }, max: 150 * MB, label: "PDF up to 150 MB" },
};
const COVER = RULES.image;

const extOf = (name: string) => name.toLowerCase().split(".").pop() || "";

async function save(file: File, type: string, allowed: Record<string, string>, max: number) {
  const ext = extOf(file.name);
  if (!allowed[ext]) return { error: "type" as const };
  if (file.size > max) return { error: "size" as const };
  const name = `${crypto.randomUUID()}.${ext}`;
  const rel = `${type}/${name}`;
  await fs.mkdir(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, type), { recursive: true });
  await fs.writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, rel), Buffer.from(await file.arrayBuffer()));
  return { rel, mime: allowed[ext], size: file.size };
}

export async function GET(req: Request) {
  if (!(await adminRequestOk(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ items: await listMedia() });
}

export async function POST(req: Request) {
  if (!(await adminRequestOk(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const type = String(form.get("type") || "") as MediaType;
  const rule = RULES[type];
  if (!rule) return NextResponse.json({ error: "Unknown content type." }, { status: 400 });

  const album = type === "image" ? String(form.get("album") || "").trim() : "";
  if (album && !(await albumExists(album))) return NextResponse.json({ error: "That album no longer exists." }, { status: 400 });
  // photos in an album don't need their own title: the album's title is used as the caption
  const title = String(form.get("title") || "").trim().slice(0, 160);
  const description = String(form.get("description") || "").trim().slice(0, 1000);
  const date = String(form.get("date") || "").trim();
  if (!title && !album) return NextResponse.json({ error: "Please add a title." }, { status: 400 });
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "Date must be YYYY-MM-DD." }, { status: 400 });

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Please choose a file." }, { status: 400 });

  const saved = await save(file, type, rule.exts, rule.max);
  if ("error" in saved) return NextResponse.json({ error: `File must be ${rule.label}.` }, { status: 400 });

  let cover: string | undefined;
  const coverFile = form.get("cover");
  if (type === "magazine" && coverFile instanceof File && coverFile.size > 0) {
    const c = await save(coverFile, "cover", COVER.exts, COVER.max);
    if ("error" in c) {
      await fs.rm(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, saved.rel), { force: true });
      return NextResponse.json({ error: `Cover must be ${COVER.label}.` }, { status: 400 });
    }
    cover = c.rel;
  }

  const item: MediaItem = {
    id: crypto.randomUUID(),
    type,
    title,
    description: description || undefined,
    date: date || undefined,
    file: saved.rel,
    cover,
    album: album || undefined,
    mime: saved.mime,
    size: saved.size,
    createdAt: new Date().toISOString(),
  };
  await addMedia(item);
  return NextResponse.json({ item });
}
