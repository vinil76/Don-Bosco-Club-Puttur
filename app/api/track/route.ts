import { recordView } from "@/lib/analytics";
import { clientIp } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = JSON.parse((await req.text()).slice(0, 2000)) as { p?: string; r?: string };
    if (typeof body.p === "string" && body.p.startsWith("/")) {
      await recordView({
        path: body.p,
        referrer: typeof body.r === "string" ? body.r : "",
        ua: req.headers.get("user-agent") || "",
        ip: clientIp(req),
        host: req.headers.get("host"),
      });
    }
  } catch {
    /* ignore malformed beacons */
  }
  return new Response(null, { status: 204 });
}
