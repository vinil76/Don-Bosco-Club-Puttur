import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { Book, Calendar } from "@/components/Icons";
import { defaultMagazines } from "@/lib/content";
import { listMedia, mediaUrl } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Magazines — Don Bosco Club Puttur (Regd.)" };

const fmt = (d?: string) =>
  d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "";

export default async function MagazinesPage() {
  const uploaded = await listMedia("magazine");
  const issues = [
    ...uploaded.map((m) => ({
      key: m.id, title: m.title, date: m.date, text: m.description,
      cover: m.cover ? mediaUrl(m.cover) : null, pdf: mediaUrl(m.file),
    })),
    ...defaultMagazines.map((m) => ({ key: m.title, title: m.title, date: m.date, text: undefined, cover: m.cover, pdf: null })),
  ];

  return (
    <>
      <PageHead kicker="Magazines" title="Puthurchem Neketr" text="Our publications that inform, inspire and keep our community connected." />
      <section className="section section--tight">
        <div className="wrap">
          <ul className="mags">
            {issues.map((m) => (
              <li key={m.key} className="mag">
                <div className="mag__cover">
                  {m.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.cover} alt={`Cover: ${m.title}`} loading="lazy" />
                  ) : (
                    <span className="mag__placeholder"><Book size={56} /></span>
                  )}
                </div>
                <div className="mag__body">
                  <h2>{m.title}</h2>
                  {m.date && <p className="mag__date"><Calendar size={15} /> {fmt(m.date)}</p>}
                  {m.text && <p className="mag__text">{m.text}</p>}
                  {m.pdf ? (
                    <a className="btn btn--green btn--sm" href={m.pdf} target="_blank" rel="noopener">Read issue (PDF)</a>
                  ) : (
                    <span className="mag__soon">PDF coming soon</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
