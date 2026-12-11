import { NextResponse } from "next/server";
import crypto from "crypto";
import { adminRequestOk } from "@/lib/auth";
import { addAlbum, listAlbums, type Album } from "@/lib/store";

export async function GET(req: Request) {
  if (!(await adminRequestOk(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ albums: await listAlbums() });
}

export async function POST(req: Request) {
  if (!(await adminRequestOk(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { title?: unknown; description?: unknown; date?: unknown };
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 160) : "";
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 1000) : "";
  const date = typeof body.date === "string" ? body.date.trim() : "";
  if (!title) return NextResponse.json({ error: "Please give the album a name." }, { status: 400 });
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "Date must be YYYY-MM-DD." }, { status: 400 });
  const album: Album = { id: crypto.randomUUID(), title, description: description || undefined, date: date || undefined, createdAt: new Date().toISOString() };
  await addAlbum(album);
  return NextResponse.json({ album });
}
