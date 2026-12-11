"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type Kind = "magazine" | "image" | "audio";

const COPY: Record<Kind, { file: string; accept: string; hint: string; titlePh: string }> = {
  magazine: { file: "Magazine PDF", accept: ".pdf,application/pdf", hint: "PDF up to 150 MB", titlePh: "Puthurchem Neketr — January 2027" },
  image: { file: "Photo", accept: ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp", hint: "JPG, PNG or WebP up to 15 MB", titlePh: "Founders' Day 2026" },
  audio: { file: "Audio file", accept: ".mp3,.m4a,.wav,.ogg,audio/*", hint: "MP3, M4A, WAV or OGG up to 150 MB", titlePh: "Konkani hymn — choir" },
};

export default function UploadForm({ type }: { type: Kind }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<{ busy: boolean; pct: number; msg: string; err: string }>({ busy: false, pct: 0, msg: "", err: "" });
  const c = COPY[type];

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set("type", type);
    setState({ busy: true, pct: 0, msg: "", err: "" });
    // XHR (not fetch) so we can show upload progress for big PDFs and audio.
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.upload.onprogress = (ev) => ev.lengthComputable && setState((s) => ({ ...s, pct: Math.round((ev.loaded / ev.total) * 100) }));
    xhr.onload = () => {
      let body: { error?: string } = {};
      try { body = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300) {
        form.current?.reset();
        setState({ busy: false, pct: 100, msg: "Uploaded. It's now live on the website.", err: "" });
        router.refresh();
      } else {
        setState({ busy: false, pct: 0, msg: "", err: body.error || `Upload failed (${xhr.status}).` });
      }
    };
    xhr.onerror = () => setState({ busy: false, pct: 0, msg: "", err: "Network error — please try again." });
    xhr.send(data);
  };

  return (
    <form ref={form} className="adm-card adm-upload" onSubmit={submit}>
      <h2 className="adm-card__title">Add new</h2>
      <div className="adm-upload__grid">
        <label>
          Title
          <input name="title" required maxLength={160} placeholder={c.titlePh} />
        </label>
        <label>
          <span>Date <small>(optional)</small></span>
          <input name="date" type="date" />
        </label>
        <label className="adm-upload__wide">
          <span>Description <small>(optional)</small></span>
          <textarea name="description" rows={2} maxLength={1000} />
        </label>
        <label>
          {c.file}
          <input name="file" type="file" accept={c.accept} required />
          <small>{c.hint}</small>
        </label>
        {type === "magazine" && (
          <label>
            <span>Cover image <small>(optional)</small></span>
            <input name="cover" type="file" accept={COPY.image.accept} />
            <small>{COPY.image.hint}</small>
          </label>
        )}
      </div>
      <div className="adm-upload__foot">
        <button className="btn btn--green" type="submit" disabled={state.busy}>
          {state.busy ? `Uploading… ${state.pct}%` : "Upload"}
        </button>
        {state.busy && <progress max={100} value={state.pct} aria-label="Upload progress" />}
        {state.msg && <p className="adm-ok" role="status">{state.msg}</p>}
        {state.err && <p className="adm-error" role="alert">{state.err}</p>}
      </div>
    </form>
  );
}
