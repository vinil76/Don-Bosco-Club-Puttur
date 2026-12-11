import "server-only";
import crypto from "crypto";
import path from "path";
import { DATA_DIR, readJson, writeJson } from "./store";

/**
 * Privacy-friendly page-view counting, kept on our own server.
 * No cookies and no IP addresses are stored: a visitor is a daily-rotating hash.
 */
type Day = {
  views: number;
  visitors: string[];
  paths: Record<string, number>;
  refs: Record<string, number>;
  devices: Record<string, number>;
};
type Db = { days: Record<string, Day> };

const FILE = path.join(DATA_DIR, "analytics.json");
const KEEP_DAYS = 400;
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|curl|wget|python|node-fetch/i;

let db: Db | null = null;
let flushTimer: NodeJS.Timeout | null = null;

async function load() {
  if (!db) db = await readJson<Db>(FILE, { days: {} });
  return db;
}

function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(async () => {
    flushTimer = null;
    if (!db) return;
    const cutoff = dayKey(new Date(Date.now() - KEEP_DAYS * 86400_000));
    for (const k of Object.keys(db.days)) if (k < cutoff) delete db.days[k];
    await writeJson(FILE, db).catch((e) => console.error("analytics flush failed", e));
  }, 3000);
}

export const dayKey = (d: Date) => d.toISOString().slice(0, 10);

function device(ua: string) {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "Tablet";
  if (/mobi|iphone|android/i.test(ua)) return "Mobile";
  return "Desktop";
}

function refHost(ref: string, ownHost: string | null) {
  if (!ref) return "Direct";
  try {
    const h = new URL(ref).hostname.replace(/^www\./, "");
    if (ownHost && h === ownHost.replace(/^www\./, "").split(":")[0]) return null; // internal navigation
    return h;
  } catch {
    return "Direct";
  }
}

export async function recordView(opts: { path: string; referrer: string; ua: string; ip: string; host: string | null }) {
  if (!opts.ua || BOT.test(opts.ua)) return;
  if (opts.path.startsWith("/admin")) return;
  const p = opts.path.slice(0, 200) || "/";
  const d = await load();
  const key = dayKey(new Date());
  const day = (d.days[key] ||= { views: 0, visitors: [], paths: {}, refs: {}, devices: {} });
  const salt = process.env.AUTH_SECRET || "dbc";
  const vid = crypto.createHash("sha256").update(`${salt}|${key}|${opts.ip}|${opts.ua}`).digest("base64url").slice(0, 16);

  day.views += 1;
  day.paths[p] = (day.paths[p] || 0) + 1;
  if (!day.visitors.includes(vid)) {
    day.visitors.push(vid);
    const dev = device(opts.ua);
    day.devices[dev] = (day.devices[dev] || 0) + 1;
    const r = refHost(opts.referrer, opts.host);
    if (r) day.refs[r] = (day.refs[r] || 0) + 1;
  }
  scheduleFlush();
}

export type Stats = {
  series: { date: string; views: number; visitors: number }[];
  today: { views: number; visitors: number };
  last7: { views: number; visitors: number };
  last30: { views: number; visitors: number };
  prev30: { views: number; visitors: number };
  topPages: [string, number][];
  topRefs: [string, number][];
  devices: [string, number][];
};

export async function getStats(): Promise<Stats> {
  // Read from disk: the dashboard and /api/track are separate bundles and don't share memory.
  // (Views are flushed to disk within ~3 seconds.)
  const d = await readJson<Db>(FILE, { days: {} });
  const days: { date: string; views: number; visitors: number; day?: Day }[] = [];
  for (let i = 59; i >= 0; i--) {
    const key = dayKey(new Date(Date.now() - i * 86400_000));
    const day = d.days[key];
    days.push({ date: key, views: day?.views || 0, visitors: day?.visitors.length || 0, day });
  }
  const sum = (arr: typeof days) => ({
    views: arr.reduce((s, x) => s + x.views, 0),
    visitors: arr.reduce((s, x) => s + x.visitors, 0),
  });
  const last30 = days.slice(-30);
  const merge = (pick: (x: Day) => Record<string, number>) => {
    const m: Record<string, number> = {};
    for (const x of last30) if (x.day) for (const [k, v] of Object.entries(pick(x.day))) m[k] = (m[k] || 0) + v;
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  };
  return {
    series: last30.map(({ date, views, visitors }) => ({ date, views, visitors })),
    today: sum(days.slice(-1)),
    last7: sum(days.slice(-7)),
    last30: sum(last30),
    prev30: sum(days.slice(0, 30)),
    topPages: merge((x) => x.paths).slice(0, 8),
    topRefs: merge((x) => x.refs).slice(0, 8),
    devices: merge((x) => x.devices),
  };
}

export type ExportData = {
  from: string;
  to: string;
  daily: { date: string; views: number; visitors: number; desktop: number; mobile: number; tablet: number }[];
  pages: [string, number][];
  refs: [string, number][];
  devices: [string, number][];
};

/** Counts only (never the visitor hashes) for the admin CSV / Excel export. `days` = null → everything kept. */
export async function getExport(days: number | null): Promise<ExportData> {
  const d = await readJson<Db>(FILE, { days: {} });
  const keys = Object.keys(d.days).sort();
  const today = dayKey(new Date());
  const span = days ?? Math.max(1, keys.length ? Math.round((Date.parse(today) - Date.parse(keys[0])) / 86400_000) + 1 : 1);
  const daily: ExportData["daily"] = [];
  const pages: Record<string, number> = {}, refs: Record<string, number> = {}, devices: Record<string, number> = {};
  const add = (m: Record<string, number>, src: Record<string, number>) => { for (const [k, v] of Object.entries(src)) m[k] = (m[k] || 0) + v; };
  for (let i = span - 1; i >= 0; i--) {
    const key = dayKey(new Date(Date.now() - i * 86400_000));
    const day = d.days[key];
    daily.push({
      date: key,
      views: day?.views || 0,
      visitors: day?.visitors.length || 0,
      desktop: day?.devices.Desktop || 0,
      mobile: day?.devices.Mobile || 0,
      tablet: day?.devices.Tablet || 0,
    });
    if (day) { add(pages, day.paths); add(refs, day.refs); add(devices, day.devices); }
  }
  const sorted = (m: Record<string, number>) => Object.entries(m).sort((a, b) => b[1] - a[1]);
  return { from: daily[0].date, to: today, daily, pages: sorted(pages), refs: sorted(refs), devices: sorted(devices) };
}
