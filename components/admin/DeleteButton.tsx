"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteButton({ id, title, compact }: { id: string; title: string; compact?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={compact ? "adm-del adm-del--x" : "adm-del"}
      aria-label={compact ? `Delete ${title}` : undefined}
      title={compact ? "Delete photo" : undefined}
      disabled={busy}
      onClick={async () => {
        if (!confirm(`Delete "${title}"? This removes it from the website and can't be undone.`)) return;
        setBusy(true);
        const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
        setBusy(false);
        if (res.ok) router.refresh();
        else alert("Couldn't delete — please try again.");
      }}
    >
      {compact ? (busy ? "…" : "×") : busy ? "Deleting…" : "Delete"}
    </button>
  );
}
