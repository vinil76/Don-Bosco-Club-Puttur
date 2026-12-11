"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

const MAX = 15 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];
const OK_EXT = /\.(jpe?g|png|webp)$/i;
const NEW = "__new__";
const NONE = "__none__";

type AlbumRef = { id: string; title: string; count: number };
type Status = { busy: boolean; done: number; total: number; pct: number; current: string; msg: string; failed: string[] };

/** Upload one photo with progress; resolves to an error message or null. */
function uploadOne(file: File, album: string | null, caption: string, onProgress: (f: number) => void): Promise<string | null> {
  return new Promise((resolve) => {
    const data = new FormData();
    data.set("type", "image");
    if (album) data.set("album", album);
    if (caption) data.set("title", caption);
    data.set("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve(null);
      try { resolve(JSON.parse(xhr.responseText).error || `error ${xhr.status}`); } catch { resolve(`error ${xhr.status}`); }
    };
    xhr.onerror = () => resolve("network error");
    xhr.send(data);
  });
}

const fmtSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default function AlbumUploader({ albums, initialAlbum }: { albums: AlbumRef[]; initialAlbum?: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState(initialAlbum && albums.some((a) => a.id === initialAlbum) ? initialAlbum : NEW);
  const [files, setFiles] = useState<File[]>([]);
  const [drag, setDrag] = useState(false);
  const [st, setSt] = useState<Status>({ busy: false, done: 0, total: 0, pct: 0, current: "", msg: "", failed: [] });

  useEffect(() => { if (initialAlbum) document.getElementById("upload")?.scrollIntoView({ behavior: "smooth" }); }, [initialAlbum]);


  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    setFiles((cur) => {
      const seen = new Set(cur.map((f) => `${f.name}|${f.size}`));
      return [...cur, ...incoming.filter((f) => !seen.has(`${f.name}|${f.size}`))];
    });
  };

  const valid = files.filter((f) => (OK_TYPES.includes(f.type) || OK_EXT.test(f.name)) && f.size <= MAX);
  const rejected = files.filter((f) => !valid.includes(f));

  // previews for the first few valid photos
  const previews = useMemo(
    () => files.filter((f) => (OK_TYPES.includes(f.type) || OK_EXT.test(f.name)) && f.size <= MAX).slice(0, 18).map((f) => ({ name: f.name, url: URL.createObjectURL(f) })),
    [files],
  );
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!valid.length) return;
    const f = new FormData(e.currentTarget);
    let albumId: string | null = null;
    let albumTitle = "";
    setSt({ busy: true, done: 0, total: valid.length, pct: 0, current: "", msg: "", failed: [] });

    if (target === NEW) {
      albumTitle = String(f.get("albumTitle") || "").trim();
      const res = await fetch("/api/admin/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: albumTitle, date: f.get("albumDate") || "", description: f.get("albumDescription") || "" }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return setSt((s) => ({ ...s, busy: false, msg: "", failed: [body.error || "Couldn't create the album."] }));
      albumId = body.album.id;
    } else if (target !== NONE) {
      albumId = target;
      albumTitle = albums.find((a) => a.id === target)?.title || "";
    }
    const caption = target === NONE ? String(f.get("caption") || "").trim() : "";

    const failed: string[] = rejected.map((r) => `${r.name}: must be JPG, PNG or WebP up to 15 MB`);
    let ok = 0;
    // one at a time: keeps each request small and lets us show clear progress
    for (let i = 0; i < valid.length; i++) {
      const file = valid[i];
      setSt((s) => ({ ...s, current: file.name, done: i, pct: Math.round((i / valid.length) * 100) }));
      const err = await uploadOne(file, albumId, caption, (p) =>
        setSt((s) => ({ ...s, pct: Math.round(((i + p) / valid.length) * 100) })));
      if (err) failed.push(`${file.name}: ${err}`);
      else ok++;
    }
    setSt({
      busy: false, done: valid.length, total: valid.length, pct: 100, current: "", failed,
      msg: `${ok} ${ok === 1 ? "photo" : "photos"} uploaded${albumTitle ? ` to “${albumTitle}”` : ""}. ${ok ? "They're live on the website." : ""}`,
    });
    setFiles([]);
    if (target === NEW) { formRef.current?.reset(); if (albumId) setTarget(albumId); }
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  };

  return (
    <form ref={formRef} id="upload" className="adm-card adm-upload" onSubmit={submit}>
      <h2 className="adm-card__title">Upload photos</h2>

      <div className="adm-upload__grid">
        <label className="adm-upload__wide">
          Add to
          <select value={target} onChange={(e) => setTarget(e.target.value)} disabled={st.busy}>
            <option value={NEW}>➕ A new album…</option>
            {albums.length > 0 && (
              <optgroup label="Existing albums">
                {albums.map((a) => <option key={a.id} value={a.id}>{a.title} ({a.count})</option>)}
              </optgroup>
            )}
            <option value={NONE}>No album (single photos)</option>
          </select>
        </label>

        {target === NEW && (
          <>
            <label>
              Album name
              <input name="albumTitle" required maxLength={160} placeholder="Founders' Day 2026" disabled={st.busy} />
            </label>
            <label>
              <span>Event date <small>(optional)</small></span>
              <input name="albumDate" type="date" disabled={st.busy} />
            </label>
            <label className="adm-upload__wide">
              <span>Description <small>(optional)</small></span>
              <textarea name="albumDescription" rows={2} maxLength={1000} disabled={st.busy} />
            </label>
          </>
        )}
        {target === NONE && (
          <label className="adm-upload__wide">
            Caption
            <input name="caption" required maxLength={160} placeholder="Christmas carols, Mai De Deus Church" disabled={st.busy} />
          </label>
        )}
      </div>

      <div
        className={`adm-drop${drag ? " is-drag" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (!st.busy) addFiles(e.dataTransfer.files); }}
      >
        <input ref={inputRef} id="photos" type="file" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={(e) => addFiles(e.target.files)} disabled={st.busy} className="adm-drop__input" />
        <label htmlFor="photos" className="adm-drop__label">
          <strong>Choose photos</strong> or drag them here
          <small>Select as many as you like · JPG, PNG or WebP · up to 15 MB each</small>
        </label>
      </div>

      {files.length > 0 && (
        <div className="adm-picked">
          <p>
            <strong>{valid.length}</strong> {valid.length === 1 ? "photo" : "photos"} ready ({fmtSize(valid.reduce((a, f) => a + f.size, 0))})
            {rejected.length > 0 && <span className="adm-error"> · {rejected.length} can&apos;t be uploaded (wrong type or over 15 MB)</span>}
            {!st.busy && <button type="button" className="adm-linkbtn" onClick={() => { setFiles([]); if (inputRef.current) inputRef.current.value = ""; }}>Clear</button>}
          </p>
          <ul className="adm-thumbs">
            {previews.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <li key={p.url}><img src={p.url} alt={p.name} title={p.name} /></li>
            ))}
            {valid.length > previews.length && <li className="adm-thumbs__more">+{valid.length - previews.length}</li>}
          </ul>
        </div>
      )}

      <div className="adm-upload__foot">
        <button className="btn btn--green" type="submit" disabled={st.busy || valid.length === 0}>
          {st.busy ? `Uploading ${Math.min(st.done + 1, st.total)} of ${st.total}…` : valid.length > 1 ? `Upload ${valid.length} photos` : "Upload"}
        </button>
        {st.busy && <progress max={100} value={st.pct} aria-label="Upload progress" />}
        {st.busy && <small className="adm-note">{st.current}</small>}
        {st.msg && <p className="adm-ok" role="status">{st.msg}</p>}
      </div>
      {st.failed.length > 0 && (
        <ul className="adm-failed" role="alert">
          {st.failed.map((f) => <li key={f}>{f}</li>)}
        </ul>
      )}
    </form>
  );
}
