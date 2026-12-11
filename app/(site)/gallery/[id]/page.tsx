import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import GalleryGrid from "@/components/GalleryGrid";
import { ArrowLeft } from "@/components/Icons";
import { getAlbum, mediaUrl } from "@/lib/store";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getAlbum((await params).id);
  return { title: a ? `${a.title} — Gallery — Don Bosco Club Puttur` : "Album not found" };
}

const fmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function AlbumPage({ params }: Props) {
  const album = await getAlbum((await params).id);
  if (!album || album.photos.length === 0) notFound();
  const items = album.photos.map((p, i) => ({ src: mediaUrl(p.file), alt: p.title || `${album.title} — photo ${i + 1}` }));
  const meta = [album.date && fmt(album.date), `${items.length} ${items.length === 1 ? "photo" : "photos"}`].filter(Boolean).join(" · ");
  return (
    <>
      <PageHead kicker={`Gallery · ${meta}`} title={album.title} text={album.description} />
      <section className="section section--tight">
        <div className="wrap">
          <a href="/gallery" className="gal__back"><ArrowLeft size={16} /> All albums</a>
          <GalleryGrid items={items} />
        </div>
      </section>
    </>
  );
}
