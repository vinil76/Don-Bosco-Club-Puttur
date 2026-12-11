import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { Calendar } from "@/components/Icons";
import { listMedia, mediaUrl } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Audios — Don Bosco Club Puttur (Regd.)" };

const fmt = (d?: string) =>
  d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";

export default async function AudiosPage() {
  const audios = await listMedia("audio");
  return (
    <>
      <PageHead kicker="Audios" title="Listen to our recordings" text="Songs, talks and programmes from Don Bosco Club Puttur." />
      <section className="section section--tight">
        <div className="wrap">
          {audios.length === 0 ? (
            <p className="empty">No recordings yet. Please check back soon.</p>
          ) : (
            <ul className="audios">
              {audios.map((a) => (
                <li key={a.id} className="audio">
                  <div className="audio__meta">
                    <h2>{a.title}</h2>
                    {a.date && <p className="mag__date"><Calendar size={15} /> {fmt(a.date)}</p>}
                    {a.description && <p className="mag__text">{a.description}</p>}
                  </div>
                  <audio controls preload="none" src={mediaUrl(a.file)} className="audio__player">
                    Your browser does not support audio playback.
                  </audio>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
