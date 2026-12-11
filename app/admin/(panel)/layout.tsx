import type { Metadata } from "next";
import Image from "next/image";
import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin — Don Bosco Club Puttur", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="adm">
      <aside className="adm-side">
        <a href="/admin" className="adm-brand">
          <Image src="/img/crest.png" alt="" width={254} height={275} />
          <span>Don Bosco Club<br /><small>Admin panel</small></span>
        </a>
        <AdminNav />
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
