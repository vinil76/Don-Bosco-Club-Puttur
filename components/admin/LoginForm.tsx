"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginForm({ problem }: { problem: string | null }) {
  const configured = !problem;
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="adm-login__form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const f = new FormData(e.currentTarget);
        const email = String(f.get("email") || "");
        const password = String(f.get("password") || "");
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        setBusy(false);
        if (res.ok) router.replace("/admin");
        else setError((await res.json().catch(() => ({}))).error || "Sign-in failed.");
      }}
    >
      {problem && <p className="adm-alert">Admin sign-in isn&apos;t set up: {problem} Fix it in the <code>.env</code> file, then restart the site.</p>}
      <label>
        Email
        <input type="email" name="email" required autoComplete="username" autoFocus disabled={!configured} />
      </label>
      <label>
        Password
        <input type="password" name="password" required autoComplete="current-password" disabled={!configured} />
      </label>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button className="btn btn--green" type="submit" disabled={busy || !configured}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
