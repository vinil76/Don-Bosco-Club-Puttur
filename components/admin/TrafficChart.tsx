"use client";

import { useState } from "react";

type Point = { date: string; views: number; visitors: number };

const W = 720, H = 220, PAD_L = 36, PAD_B = 26, PAD_T = 12;
const fmtDay = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Daily page views, last 30 days. Single series → no legend; hover a day for exact numbers. */
export default function TrafficChart({ series }: { series: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...series.map((p) => p.views), 0);
  if (max === 0) return <p className="adm-empty">No visits recorded yet. Numbers appear here as soon as people open the website.</p>;

  // nice y-axis top
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  const top = Math.ceil(max / step) * step || 1;
  const ticks = [0, top / 2, top];
  const plotW = W - PAD_L - 4, plotH = H - PAD_T - PAD_B;
  const slot = plotW / series.length;
  const barW = Math.max(2, slot - 2); // 2px surface gap between bars
  const y = (v: number) => PAD_T + plotH - (v / top) * plotH;
  const h = hover !== null ? series[hover] : null;

  return (
    <div className="adm-chart"><div className="adm-chart__scroll">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Daily page views for the last 30 days" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD_L} x2={W - 4} y1={y(t)} y2={y(t)} className="adm-chart__grid" />
            <text x={PAD_L - 6} y={y(t) + 4} textAnchor="end" className="adm-chart__axis">{Number.isInteger(t) ? t : t.toFixed(1)}</text>
          </g>
        ))}
        {series.map((p, i) => {
          const x = PAD_L + i * slot + 1;
          const bh = Math.max(p.views ? 2 : 0, plotH - (y(p.views) - PAD_T));
          const r = Math.min(4, barW / 2, bh);
          const by = PAD_T + plotH - bh;
          return (
            <g key={p.date}>
              {bh > 0 && (
                <path
                  className={`adm-chart__bar${hover === i ? " is-hover" : ""}`}
                  d={`M${x},${by + bh} V${by + r} Q${x},${by} ${x + r},${by} H${x + barW - r} Q${x + barW},${by} ${x + barW},${by + r} V${by + bh} Z`}
                />
              )}
              {/* hit target: full column, larger than the bar */}
              <rect x={PAD_L + i * slot} y={PAD_T} width={slot} height={plotH} fill="transparent"
                onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0}
                aria-label={`${fmtDay(p.date)}: ${p.views} views, ${p.visitors} visitors`} />
              {(series.length - 1 - i) % 7 === 0 && (
                <text x={x + barW / 2} y={H - 8} textAnchor="middle" className="adm-chart__axis">{fmtDay(p.date)}</text>
              )}
            </g>
          );
        })}
      </svg>
      </div>
      {h && hover !== null && (
        <div
          className="adm-chart__tip"
          style={{
            left: `${((PAD_L + hover * slot + slot / 2) / W) * 100}%`,
            transform: `translateX(${hover > series.length * 0.8 ? "-100%" : hover < series.length * 0.2 ? "0" : "-50%"})`,
          }}
        >
          <strong>{fmtDay(h.date)}</strong>
          <span>{h.views} views</span>
          <span>{h.visitors} {h.visitors === 1 ? "visitor" : "visitors"}</span>
        </div>
      )}
    </div>
  );
}
