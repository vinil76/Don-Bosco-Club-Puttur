export default function PageHead({ kicker, title, text }: { kicker: string; title: string; text?: string }) {
  return (
    <section className="pagehead">
      <div className="wrap">
        <p className="hero__kicker">{kicker}</p>
        <h1 className="pagehead__title">{title}</h1>
        {text && <p className="pagehead__text">{text}</p>}
      </div>
      <svg className="pagehead__wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 34C260 8 520 6 760 24s520 36 680 6v30H0Z" className="fill-cream" />
        <path d="M0 34C260 8 520 6 760 24s520 36 680 6" className="stroke-gold" />
      </svg>
    </section>
  );
}
