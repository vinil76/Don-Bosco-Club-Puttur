import AlbumUploader from "@/components/admin/AlbumUploader";
import DeleteAlbumButton from "@/components/admin/DeleteAlbumButton";
import DeleteButton from "@/components/admin/DeleteButton";
import { listAlbums, listLoosePhotos, mediaUrl, type MediaItem } from "@/lib/store";

const fmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function PhotoGrid({ photos, fallback }: { photos: MediaItem[]; fallback: string }) {
  return (
    <ul className="adm-pgrid">
      {photos.map((p, i) => (
        <li key={p.id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaUrl(p.file)} alt="" loading="lazy" />
          <DeleteButton id={p.id} title={p.title || `${fallback} — photo ${i + 1}`} compact />
        </li>
      ))}
    </ul>
  );
}

export default async function AdminGallery({ searchParams }: { searchParams: Promise<{ album?: string }> }) {
  const [albums, loose, sp] = await Promise.all([listAlbums(), listLoosePhotos(), searchParams]);
  return (
    <>
      <header className="adm-head">
        <h1>Gallery</h1>
        <p>
          Create an album for each event and upload all its photos at once. The newest photos also appear in the home page carousel.{" "}
          <a href="/gallery" target="_blank" rel="noopener">See it on the website ↗</a>
        </p>
      </header>

      <AlbumUploader albums={albums.map((a) => ({ id: a.id, title: a.title, count: a.photos.length }))} initialAlbum={sp.album} />

      <section className="adm-card">
        <h2 className="adm-card__title">Albums <small>{albums.length}</small></h2>
        {albums.length === 0 ? (
          <p className="adm-empty">No albums yet. Create one above.</p>
        ) : (
          <ul className="adm-albums">
            {albums.map((a) => (
              <li key={a.id} className="adm-album">
                <details>
                  <summary>
                    <span className="adm-item__thumb">
                      {a.photos[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={mediaUrl(a.photos[0].file)} alt="" loading="lazy" />
                      ) : <span>Empty</span>}
                    </span>
                    <span className="adm-item__body">
                      <strong>{a.title}</strong>
                      <small>{[a.date && fmt(a.date), `${a.photos.length} ${a.photos.length === 1 ? "photo" : "photos"}`].filter(Boolean).join(" · ")} — click to manage photos</small>
                    </span>
                  </summary>
                  <div className="adm-album__body">
                    <div className="adm-album__actions">
                      <a className="btn btn--green btn--sm" href={`/admin/gallery?album=${a.id}#upload`}>Add photos</a>
                      {a.photos.length > 0 && <a href={`/gallery/${a.id}`} target="_blank" rel="noopener">View on website ↗</a>}
                      <DeleteAlbumButton id={a.id} title={a.title} count={a.photos.length} />
                    </div>
                    {a.photos.length ? <PhotoGrid photos={a.photos} fallback={a.title} /> : <p className="adm-empty">No photos yet.</p>}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      {loose.length > 0 && (
        <section className="adm-card">
          <h2 className="adm-card__title">Single photos <small>{loose.length}</small></h2>
          <PhotoGrid photos={loose} fallback="Photo" />
        </section>
      )}
    </>
  );
}
