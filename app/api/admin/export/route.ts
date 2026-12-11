import { NextResponse } from "next/server";
import { adminRequestOk } from "@/lib/auth";
import { getExport } from "@/lib/analytics";
import { buildXlsx, type Cell } from "@/lib/xlsx";

const RANGES: Record<string, number | null> = { "7": 7, "30": 30, "90": 90, "365": 365, all: null };

/** CSV cell: quoted, and text that Excel would treat as a formula (= + - @) is neutralised. */
const csvCell = (v: Cell) => {
  if (typeof v === "number") return String(v);
  const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${s.replace(/"/g, '""')}"`;
};
const csv = (rows: Cell[][]) => rows.map((r) => r.map(csvCell).join(",")).join("\r\n");

export async function GET(req: Request) {
  if (!(await adminRequestOk(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const range = url.searchParams.get("range") || "30";
  const format = url.searchParams.get("format") === "xlsx" ? "xlsx" : "csv";
  if (!(range in RANGES)) return NextResponse.json({ error: "Unknown range" }, { status: 400 });

  const x = await getExport(RANGES[range]);
  const total = x.daily.reduce((a, d) => ({ views: a.views + d.views, visitors: a.visitors + d.visitors }), { views: 0, visitors: 0 });
  const daily: Cell[][] = [
    ["Date", "Page views", "Visitors", "Desktop visitors", "Mobile visitors", "Tablet visitors"],
    ...x.daily.map((d) => [d.date, d.views, d.visitors, d.desktop, d.mobile, d.tablet]),
    ["Total", total.views, total.visitors, ...(["Desktop", "Mobile", "Tablet"].map((k) => x.devices.find(([n]) => n === k)?.[1] || 0))],
  ];
  const pages: Cell[][] = [["Page", "Views"], ...x.pages];
  const refs: Cell[][] = [["Source", "Visits"], ...x.refs];
  const devTotal = x.devices.reduce((a, [, v]) => a + v, 0);
  const devices: Cell[][] = [["Device", "Visitors", "Share"], ...x.devices.map(([k, v]) => [k, v, devTotal ? `${Math.round((v / devTotal) * 100)}%` : "0%"] as Cell[])];

  const name = `donbosco-visitors_${x.from}_to_${x.to}`;
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

  if (format === "xlsx") {
    const file = buildXlsx([
      { name: "Daily visitors", rows: daily, widths: [14, 12, 10, 15, 14, 14] },
      { name: "Top pages", rows: pages, widths: [40, 10] },
      { name: "Traffic sources", rows: refs, widths: [32, 10] },
      { name: "Devices", rows: devices, widths: [14, 10, 10] },
    ]);
    return new Response(new Uint8Array(file), {
      headers: { ...headers, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${name}.xlsx"` },
    });
  }

  // CSV: one file with the four tables one after another (UTF-8 BOM so Excel shows it correctly)
  const body = "﻿" + [
    csv([[`Don Bosco Club Puttur — website visitors, ${x.from} to ${x.to}`]]),
    csv(daily), csv([["Top pages"]]) + "\r\n" + csv(pages),
    csv([["Traffic sources"]]) + "\r\n" + csv(refs),
    csv([["Devices"]]) + "\r\n" + csv(devices),
  ].join("\r\n\r\n");
  return new Response(body, {
    headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"` },
  });
}
