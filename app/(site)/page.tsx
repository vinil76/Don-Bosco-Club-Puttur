import Image from "next/image";
import GalleryGrid from "@/components/GalleryGrid";
import { Arrow, Book, Calendar, Camera, Church, House, Laurel, Play } from "@/components/Icons";
import { club, showLivestream, livestreamUrl, work, updates, defaultGallery } from "@/lib/content";
import { listAlbums, listMedia, mediaUrl } from "@/lib/store";

export const dynamic = "force-dynamic";

const workIcons = { calendar: Calendar, house: House, book: Book };

export default async function Home() {
  const [uploaded, albums] = await Promise.all([listMedia("image"), listAlbums()]);
  const albumName = new Map(albums.map((a) => [a.id, a.title]));
  // newest 12 uploads (album photos take the album's name as caption)
  const latest = [...uploaded].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 12);
  const galleryItems = [
    ...latest.map((m) => ({ src: mediaUrl(m.file), alt: m.title || albumName.get(m.album || "") || "Gallery photo" })),
    ...defaultGallery,
  ];
  return (
    <>
        {/* ---------- Hero ---------- */}
        <section className="hero">
          {/* served as-is (unoptimized) so the group photo isn't re-compressed */}
          <div className="hero__art">
            <Image src="/img/hero-art.jpg" alt="Members of Don Bosco Club Puttur with the statue of St. John Bosco and Mai De Deus Church" fill priority unoptimized className="hero__bg" />
          </div>
          <svg className="hero__wave hero__wave--top" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0h1440v8C1100 40 760 2 470 22 280 34 120 30 0 18Z" className="fill-cream" />
          </svg>
          <div className="hero__mart">
            <Image src="/img/hero-art-mobile.jpg" alt="" width={900} height={396} priority unoptimized className="hero__bg-mobile" />
          </div>

          <div className="hero__inner">
            <div className="hero__copy">
              <p className="hero__kicker">Don Bosco Club Puttur</p>
              <h1 className="hero__title">Service, Fellowship and <em>Community</em></h1>
              <p className="hero__lede">
                A Catholic Service Organization founded in {club.founded}, committed to the holistic development
                of our community through service, housing, education and meaningful fellowship.
              </p>
              <div className="hero__actions">
                <a href="#about" className="btn btn--gold btn--hero">Our Story <Arrow size={18} /></a>
                {showLivestream && <a href="#live" className="btn btn--outline-light btn--hero"><Play className="gold" size={15} /> Watch Livestream</a>}
              </div>
            </div>
          </div>

          <svg className="hero__wave hero__wave--bottom" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 52C260 20 520 18 760 40s520 46 680 8v42H0Z" className="fill-cream" />
            <path d="M0 52C260 20 520 18 760 40s520 46 680 8" className="stroke-gold stroke-gold--thick" />
          </svg>
        </section>

        {/* ---------- What's new: updates + gallery (large, clear, easy to tap) ---------- */}
        <section className="section news" aria-labelledby="updates-title">
          <div className="wrap">
            <div className="news__head" id="updates">
              <div>
                <p className="kicker">What&apos;s new</p>
                <h2 className="h2" id="updates-title">Latest Updates</h2>
              </div>
              <p className="news__intro">News, reports and announcements from Don Bosco Club Puttur.</p>
            </div>
            <div className="news__updates">
              {updates.map((u) => (
                <article key={u.title} className="ucard reveal">
                  <div className="ucard__img"><Image src={u.image} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
                  <div className="ucard__body">
                    <p className="ucard__date"><Calendar size={20} /> {u.date}</p>
                    <h3 className="ucard__title">{u.title}</h3>
                    <p className="ucard__text">{u.text}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="news__head news__head--gallery" id="gallery">
              <div>
                <p className="kicker">Memories</p>
                <h2 className="h2">Photo Gallery</h2>
              </div>
              <p className="news__intro">Tap any photo to see it bigger.</p>
            </div>
            <GalleryGrid items={galleryItems.slice(0, galleryItems.length >= 8 ? 8 : 4)} />
            <div className="news__more">
              <a href="/gallery" className="btn btn--green btn--big"><Camera size={22} /> See all photos <Arrow size={18} /></a>
            </div>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section className="section about" id="about">
          <div className="wrap about__grid">
            <div className="about__copy reveal">
              <p className="kicker">About Us</p>
              <h2 className="h2">The Don Bosco Story</h2>
              <p>
                Don Bosco Club Puttur is a Catholic Service Organisation founded in {club.founded} by a group of
                committed youth of {club.parish}, Puttur, under the guidance of Rev. Fr. Cyprian M. A. Lasrado,
                Asst. Parish Priest, and with the support of Very Rev. Msgr. Antony Patrao, the then Parish Priest.
              </p>
              <p className="about__more">
                Today the club has {club.members} members, {club.lifeMembers} of them life members, and lives by its
                motto: <em>{club.motto}.</em>
              </p>
              <a href="#work" className="btn btn--green">Know More About Us <Arrow /></a>
            </div>

            <div className="story reveal">
              <div className="story__paper story__paper--back" aria-hidden="true" />
              <figure className="story__photo">
                {/* TODO: replace with an archival photo of the club */}
                <Image src="/img/slider-2.jpg" alt="Don Bosco Club Puttur members gathered together" width={680} height={300} sizes="(max-width: 900px) 90vw, 520px" />
              </figure>
              <div className="story__tag">
                <span>Est.</span>
                <strong>{club.founded}</strong>
                <Laurel size={34} className="story__laurel" />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Our Work ---------- */}
        <section className="section work" id="work">
          <div className="wrap">
            <div className="title-rule">
              <h2 className="h2">Our Work &amp; Initiatives</h2>
            </div>
            <p className="work__intro">Programmes and projects that bring our community together and create meaningful impact.</p>

            <div className="work__grid">
              {work.map((w) => {
                const Icon = workIcons[w.icon];
                return (
                  <a key={w.title} href={w.href} className="work__card reveal">
                    <div className="work__img">
                      {w.image ? (
                        <Image src={w.image.src} alt={w.image.alt} fill sizes="(max-width: 900px) 100vw, 33vw" style={{ objectPosition: w.image.position }} />
                      ) : (
                        <div className="work__placeholder"><House size={64} /></div>
                      )}
                    </div>
                    <div className="work__body">
                      <Icon size={34} className="work__icon" />
                      <div>
                        <h3>{w.title}</h3>
                        <p>{w.text}</p>
                      </div>
                      <span className="circle-arrow" aria-hidden="true"><Arrow size={14} /></span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- Livestream band (hidden while showLivestream is false) ---------- */}
        {showLivestream && <section className="live" id="live">
          <Church className="live__church" />
          <div className="wrap live__inner">
            <span className="live__icon" aria-hidden="true"><span className="live__screen"><Play size={18} /></span><span className="live__dot" /></span>
            <div className="live__copy">
              <h2>Join Our Livestream</h2>
              <p>Watch our important events, celebrations and programmes live.</p>
            </div>
            <a href={livestreamUrl} className="btn btn--gold"><Play /> Go to Livestream <Arrow /></a>
          </div>
        </section>}
    </>
  );
}
