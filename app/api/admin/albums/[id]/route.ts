import { NextResponse } from "next/server";
import { adminRequestOk } from "@/lib/auth";
import { removeAlbum } from "@/lib/store";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await adminRequestOk(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const res = await removeAlbum((await params).id);
  if (!res) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, removed: res.removed });
}
