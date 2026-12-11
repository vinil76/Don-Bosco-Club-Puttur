import TrafficChart from "@/components/admin/TrafficChart";
import { getStats } from "@/lib/analytics";
import { listMedia } from "@/lib/store";

const nf = new Intl.NumberFormat("en-IN");

function Delta({ now, before }: { now: number; before: number }) {
  if (!before) return <span className="adm-kpi__delta">No earlier data</span>;
  const pct = Math.round(((now - before) / before) * 100);
  const up = pct >= 0;
  return (
    <span className={`adm-kpi__delta ${up ? "is-up" : "is-down"}`}>
      {up ? "▲" : "▼"} {Math.abs(pct)}% vs previous 30 days
    </span>
  );
}

function RankList({ rows, empty, label }: { rows: [string, number][]; empty: string; label: (k: string) => string }) {
  if (!rows.length) return <p className="adm-empty">{empty}</p>;
  const max = rows[0][1];
  return (
    <ol className="adm-rank">
      {rows.map(([k, v]) => (
        <li key={k}>
          <span className="adm-rank__label" title={k}>{label(k)}</span>
          <span className="adm-rank__val">{nf.format(v)}</span>
          <span className="adm-rank__bar" style={{ width: `${(v / max) * 100}%` }} />
        </li>
      ))}
    </ol>
  );
}

const pageName = (p: string) =>
  ({ "/": "Home", "/gallery": "Gallery", "/magazines": "Magazines", "/audios": "Audios" } as Record<string, string>)[p] || p;

export default async function Dashboard() {
  const [s, media] = await Promise.all([getStats(), listMedia()]);
  const count = (t: string) => media.filter((m) => m.type === t).length;
  const devTotal = s.devices.reduce((a, [, v]) => a + v, 0);

  return (
    <>
      <header className="adm-head">
        <h1>Dashboard</h1>
        <p>Website traffic and content at a glance. Visitors are counted anonymously; no personal data is stored.</p>
      </header>

      <section className="adm-kpis" aria-label="Key numbers">
        <div className="adm-kpi"><span>Views today</span><strong>{nf.format(s.today.views)}</strong><small>{nf.format(s.today.visitors)} {s.today.visitors === 1 ? "visitor" : "visitors"}</small></div>
        <div className="adm-kpi"><span>Views, last 7 days</span><strong>{nf.format(s.last7.views)}</strong><small>{nf.format(s.last7.visitors)} {s.last7.visitors === 1 ? "visitor" : "visitors"}</small></div>
        <div className="adm-kpi"><span>Views, last 30 days</span><strong>{nf.format(s.last30.views)}</strong><Delta now={s.last30.views} before={s.prev30.views} /></div>
        <div className="adm-kpi"><span>Visitors, last 30 days</span><strong>{nf.format(s.last30.visitors)}</strong><Delta now={s.last30.visitors} before={s.prev30.visitors} /></div>
      </section>

      <section className="adm-card">
        <h2 className="adm-card__title">Daily page views <small>last 30 days</small></h2>
        <TrafficChart series={s.series} />
        <details className="adm-table">
          <summary>Show as table</summary>
          <table>
            <thead><tr><th>Date</th><th>Views</th><th>Visitors</th></tr></thead>
            <tbody>
              {[...s.series].reverse().map((p) => (
                <tr key={p.date}><td>{p.date}</td><td>{p.views}</td><td>{p.visitors}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      <div className="adm-grid3">
        <section className="adm-card">
          <h2 className="adm-card__title">Top pages <small>30 days</small></h2>
          <RankList rows={s.topPages} empty="No page views yet." label={pageName} />
        </section>
        <section className="adm-card">
          <h2 className="adm-card__title">Where visitors come from <small>30 days</small></h2>
          <RankList rows={s.topRefs} empty="No visitors yet." label={(k) => k} />
        </section>
        <section className="adm-card">
          <h2 className="adm-card__title">Devices <small>30 days</small></h2>
          {devTotal ? (
            <RankList rows={s.devices.map(([k, v]) => [`${k} · ${Math.round((v / devTotal) * 100)}%`, v] as [string, number])} empty="" label={(k) => k} />
          ) : (
            <p className="adm-empty">No visitors yet.</p>
          )}
        </section>
      </div>

      <section className="adm-card">
        <h2 className="adm-card__title">Export visitor data</h2>
        <form className="adm-export" action="/api/admin/export" method="get">
          <label>
            Period
            <select name="range" defaultValue="30">
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last 12 months</option>
              <option value="all">Everything recorded</option>
            </select>
          </label>
          <button className="btn btn--green" type="submit" name="format" value="xlsx">Download Excel (.xlsx)</button>
          <button className="btn btn--outline-dark" type="submit" name="format" value="csv">Download CSV</button>
        </form>
        <p className="adm-note">Daily page views and visitors, plus top pages, traffic sources and devices. Counts only — no personal data.</p>
      </section>

      <section className="adm-card">
        <h2 className="adm-card__title">Content</h2>
        <div className="adm-content">
          <a href="/admin/magazines"><strong>{count("magazine")}</strong> magazines <span>Manage →</span></a>
          <a href="/admin/gallery"><strong>{count("image")}</strong> gallery photos <span>Manage →</span></a>
          <a href="/admin/audios"><strong>{count("audio")}</strong> audio recordings <span>Manage →</span></a>
        </div>
      </section>
    </>
  );
}
