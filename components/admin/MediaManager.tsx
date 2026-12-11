import UploadForm from "./UploadForm";
import DeleteButton from "./DeleteButton";
import { listMedia, mediaUrl, type MediaType } from "@/lib/store";

const size = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Shared admin screen: upload form + list of existing items for one content type. */
export default async function MediaManager({ type, title, intro, publicHref }: { type: MediaType; title: string; intro: string; publicHref: string }) {
  const items = await listMedia(type);
  return (
    <>
      <header className="adm-head">
        <h1>{title}</h1>
        <p>{intro} <a href={publicHref} target="_blank" rel="noopener">See it on the website ↗</a></p>
      </header>

      <UploadForm type={type} />

      <section className="adm-card">
        <h2 className="adm-card__title">Published <small>{items.length}</small></h2>
        {items.length === 0 ? (
          <p className="adm-empty">Nothing uploaded yet.</p>
        ) : (
          <ul className="adm-items">
            {items.map((m) => {
              const thumb = type === "image" ? mediaUrl(m.file) : m.cover ? mediaUrl(m.cover) : null;
              return (
                <li key={m.id} className="adm-item">
                  <div className="adm-item__thumb">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt="" loading="lazy" />
                    ) : (
                      <span>{type === "audio" ? "♪" : "PDF"}</span>
                    )}
                  </div>
                  <div className="adm-item__body">
                    <strong>{m.title}</strong>
                    <small>
                      {m.date ? `${m.date} · ` : ""}{size(m.size)} · added {new Date(m.createdAt).toLocaleDateString("en-IN")}
                    </small>
                    {type === "audio" && <audio controls preload="none" src={mediaUrl(m.file)} />}
                  </div>
                  <div className="adm-item__actions">
                    <a href={mediaUrl(m.file)} target="_blank" rel="noopener">Open</a>
                    <DeleteButton id={m.id} title={m.title} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
