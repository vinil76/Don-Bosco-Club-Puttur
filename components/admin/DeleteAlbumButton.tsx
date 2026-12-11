"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteAlbumButton({ id, title, count }: { id: string; title: string; count: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="adm-del"
      disabled={busy}
      onClick={async () => {
        const what = count ? ` and its ${count} ${count === 1 ? "photo" : "photos"}` : "";
        if (!confirm(`Delete the album "${title}"${what}? This removes it from the website and can't be undone.`)) return;
        setBusy(true);
        const res = await fetch(`/api/admin/albums/${id}`, { method: "DELETE" });
        setBusy(false);
        if (res.ok) router.refresh();
        else alert("Couldn't delete — please try again.");
      }}
    >
      {busy ? "Deleting…" : "Delete album"}
    </button>
  );
}
