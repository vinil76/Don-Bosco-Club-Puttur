import { NextResponse } from "next/server";
import {
  SESSION_COOKIE, adminConfigProblem, checkCredentials, clientIp, createSession, loginBlocked, loginFailed, loginSucceeded,
} from "@/lib/auth";

export async function POST(req: Request) {
  const problem = adminConfigProblem();
  if (problem) return NextResponse.json({ error: `Admin login isn't set up: ${problem} Fix it in the .env file and restart.` }, { status: 503 });
  const ip = clientIp(req);
  if (loginBlocked(ip)) return NextResponse.json({ error: "Too many attempts. Please wait 10–15 minutes and try again." }, { status: 429 });

  const { email, password } = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  if (typeof email !== "string" || typeof password !== "string" || !checkCredentials(email, password)) {
    loginFailed(ip);
    return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
  }
  loginSucceeded(ip);
  const s = createSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, s.value, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: s.maxAge,
  });
  return res;
}
