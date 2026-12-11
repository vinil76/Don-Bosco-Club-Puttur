import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import GalleryGrid from "@/components/GalleryGrid";
import { Calendar } from "@/components/Icons";
import { defaultGallery } from "@/lib/content";
import { listAlbums, listLoosePhotos, mediaUrl } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gallery — Don Bosco Club Puttur (Regd.)" };

const fmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function GalleryPage() {
  const [albums, loose] = await Promise.all([listAlbums(), listLoosePhotos()]);
  const shown = albums.filter((a) => a.photos.length > 0);
  const photos = [...loose.map((m) => ({ src: mediaUrl(m.file), alt: m.title || "Gallery photo" })), ...defaultGallery];
  return (
    <>
      <PageHead kicker="Gallery" title="Moments from our community" text="Events, celebrations and everyday life at Don Bosco Club Puttur." />
      {shown.length > 0 && (
        <section className="section section--tight">
          <div className="wrap">
            <h2 className="gal__heading">Albums</h2>
            <ul className="albums">
              {shown.map((a) => (
                <li key={a.id}>
                  <a className="album" href={`/gallery/${a.id}`}>
                    <span className="album__cover">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={mediaUrl(a.photos[0].file)} alt="" loading="lazy" />
                      <span className="album__count">{a.photos.length} {a.photos.length === 1 ? "photo" : "photos"}</span>
                    </span>
                    <span className="album__body">
                      <strong>{a.title}</strong>
                      {a.date && <span className="mag__date"><Calendar size={15} /> {fmt(a.date)}</span>}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section className={shown.length ? "section" : "section section--tight"}>
        <div className="wrap">
          {shown.length > 0 && <h2 className="gal__heading">More photos</h2>}
          <GalleryGrid items={photos} />
        </div>
      </section>
    </>
  );
}
