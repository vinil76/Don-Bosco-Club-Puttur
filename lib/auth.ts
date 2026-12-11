import "server-only";
import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "dbc_admin";
const SESSION_HOURS = 12;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET must be set (16+ characters)");
  return s;
}

const adminEmail = () => (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const adminPassword = () => process.env.ADMIN_PASSWORD || "";

/** What's wrong with the admin settings in .env, or null when sign-in can work. */
export function adminConfigProblem(): string | null {
  if (!adminEmail().includes("@")) return "ADMIN_EMAIL is missing or not an email address.";
  if (adminPassword().length < 10) return "ADMIN_PASSWORD must be at least 10 characters.";
  if ((process.env.AUTH_SECRET || "").length < 16) return "AUTH_SECRET must be at least 16 characters.";
  return null;
}

/** Sign-in needs an email, a password of 10+ characters and a signing secret. */
export const adminConfigured = () => adminConfigProblem() === null;

const digest = (s: string) => crypto.createHash("sha256").update(s).digest();

/** Constant-time check of both fields, so a wrong email and a wrong password look identical. */
export function checkCredentials(email: string, password: string) {
  if (!adminConfigured()) return false;
  const emailOk = crypto.timingSafeEqual(digest(email.trim().toLowerCase()), digest(adminEmail()));
  const passOk = crypto.timingSafeEqual(digest(password), digest(adminPassword()));
  return emailOk && passOk;
}

// Key depends on the credentials too: changing ADMIN_EMAIL or ADMIN_PASSWORD signs everyone out.
const sign = (payload: string) =>
  crypto.createHmac("sha256", secret()).update(`${adminEmail()}\n${adminPassword()}\n${payload}`).digest("base64url");

export function createSession() {
  const exp = Date.now() + SESSION_HOURS * 3600_000;
  const payload = `admin.${exp}`;
  return { value: `${payload}.${sign(payload)}`, maxAge: SESSION_HOURS * 3600 };
}

export function verifySession(token?: string) {
  if (!token || !adminConfigured()) return false;
  const i = token.lastIndexOf(".");
  if (i < 0) return false;
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const good = sign(payload);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return false;
  const exp = Number(payload.split(".")[1]);
  return Number.isFinite(exp) && exp > Date.now();
}

export async function isAdmin() {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** For admin pages: bounce to the login screen when not signed in. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** For admin API routes: signed in AND the request comes from this site (CSRF guard). */
export async function adminRequestOk(req: Request) {
  if (!(await isAdmin())) return false;
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches from older browsers may omit it; cookie is SameSite=Strict
  const host = (await headers()).get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// ---- login throttle (in memory) ----
// Per IP: 5 wrong tries → 10 minute lock. Overall: 30 wrong tries in 15 minutes → everyone waits,
// so changing IP addresses or spoofing X-Forwarded-For doesn't allow unlimited guessing.
const attempts = new Map<string, { n: number; until: number }>();
let globalFails: number[] = [];
export function loginBlocked(ip: string) {
  const now = Date.now();
  globalFails = globalFails.filter((t) => t > now - 15 * 60_000);
  if (globalFails.length >= 30) return true;
  const a = attempts.get(ip);
  return Boolean(a && a.until > now);
}
export function loginFailed(ip: string) {
  globalFails.push(Date.now());
  if (attempts.size > 5000) attempts.clear();
  const a = attempts.get(ip) || { n: 0, until: 0 };
  a.n += 1;
  if (a.n >= 5) {
    a.until = Date.now() + 10 * 60_000;
    a.n = 0;
  }
  attempts.set(ip, a);
}
export function loginSucceeded(ip: string) {
  attempts.delete(ip);
}

export function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
}
