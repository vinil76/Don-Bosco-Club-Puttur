import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { adminConfigProblem, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin sign in — Don Bosco Club Puttur", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="adm-login">
      <div className="adm-login__card">
        <Image src="/img/crest.png" alt="" width={254} height={275} className="adm-login__crest" priority />
        <h1>Admin panel</h1>
        <p>Don Bosco Club Puttur (Regd.)</p>
        <LoginForm problem={adminConfigProblem()} />
      </div>
    </main>
  );
}
