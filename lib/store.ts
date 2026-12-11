import "server-only";
import { promises as fs } from "fs";
import path from "path";

/** Everything the admin panel writes lives under DATA_DIR (a Docker volume in production). */
export const DATA_DIR = process.env.DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

export type MediaType = "magazine" | "image" | "audio";

export type MediaItem = {
  id: string;
  type: MediaType;
  title: string;
  description?: string;
  date?: string; // issue / event date, YYYY-MM-DD
  file: string; // path under UPLOAD_DIR, e.g. "image/abc.jpg"
  cover?: string; // magazines: cover image under UPLOAD_DIR
  album?: string; // images: id of the album the photo belongs to
  mime: string;
  size: number;
  createdAt: string;
};

export type Album = {
  id: string;
  title: string;
  description?: string;
  date?: string; // event date, YYYY-MM-DD
  createdAt: string;
};

export type AlbumWithPhotos = Album & { photos: MediaItem[] };

type MediaDb = { items: MediaItem[]; albums?: Album[] };

const MEDIA_FILE = path.join(DATA_DIR, "media.json");

// Serialise writes so two uploads can't clobber each other.
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

export async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export async function writeJson(file: string, data: unknown) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 1));
  await fs.rename(tmp, file);
}

export async function listMedia(type?: MediaType): Promise<MediaItem[]> {
  const db = await readJson<MediaDb>(MEDIA_FILE, { items: [] });
  const items = type ? db.items.filter((i) => i.type === type) : db.items;
  return items.sort((a, b) => (b.date || b.createdAt).localeCompare(a.date || a.createdAt));
}

export function addMedia(item: MediaItem) {
  return serial(async () => {
    const db = await readJson<MediaDb>(MEDIA_FILE, { items: [] });
    db.items.push(item);
    await writeJson(MEDIA_FILE, db);
  });
}

export function removeMedia(id: string) {
  return serial(async () => {
    const db = await readJson<MediaDb>(MEDIA_FILE, { items: [] });
    const item = db.items.find((i) => i.id === id);
    if (!item) return null;
    db.items = db.items.filter((i) => i.id !== id);
    await writeJson(MEDIA_FILE, db);
    for (const f of [item.file, item.cover]) {
      if (f) await fs.rm(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, f), { force: true });
    }
    return item;
  });
}

// ---- albums (gallery) ----
const byDateDesc = (a: { date?: string; createdAt: string }, b: { date?: string; createdAt: string }) =>
  (b.date || b.createdAt).localeCompare(a.date || a.createdAt);

/** Albums newest first, each with its photos in upload order. */
export async function listAlbums(): Promise<AlbumWithPhotos[]> {
  const db = await readJson<MediaDb>(MEDIA_FILE, { items: [] });
  return (db.albums || [])
    .map((a) => ({
      ...a,
      photos: db.items.filter((i) => i.type === "image" && i.album === a.id).sort((x, y) => x.createdAt.localeCompare(y.createdAt)),
    }))
    .sort(byDateDesc);
}

export async function getAlbum(id: string): Promise<AlbumWithPhotos | null> {
  return (await listAlbums()).find((a) => a.id === id) || null;
}

/** Photos uploaded on their own (not in any album). */
export async function listLoosePhotos(): Promise<MediaItem[]> {
  const db = await readJson<MediaDb>(MEDIA_FILE, { items: [] });
  const ids = new Set((db.albums || []).map((a) => a.id));
  return db.items.filter((i) => i.type === "image" && !(i.album && ids.has(i.album))).sort(byDateDesc);
}

export async function albumExists(id: string) {
  const db = await readJson<MediaDb>(MEDIA_FILE, { items: [] });
  return (db.albums || []).some((a) => a.id === id);
}

export function addAlbum(album: Album) {
  return serial(async () => {
    const db = await readJson<MediaDb>(MEDIA_FILE, { items: [] });
    (db.albums ||= []).push(album);
    await writeJson(MEDIA_FILE, db);
  });
}

/** Deletes the album and every photo in it (files included). */
export function removeAlbum(id: string) {
  return serial(async () => {
    const db = await readJson<MediaDb>(MEDIA_FILE, { items: [] });
    const album = (db.albums || []).find((a) => a.id === id);
    if (!album) return null;
    const photos = db.items.filter((i) => i.album === id);
    db.albums = (db.albums || []).filter((a) => a.id !== id);
    db.items = db.items.filter((i) => i.album !== id);
    await writeJson(MEDIA_FILE, db);
    for (const p of photos) await fs.rm(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, p.file), { force: true });
    return { album, removed: photos.length };
  });
}

export const mediaUrl = (file: string) => `/media/${file}`;
