type P = { size?: number; className?: string };
const s = (size = 24, className?: string) =>
  ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", className, "aria-hidden": true }) as const;

export const Cross = ({ size = 18, className }: P) => (
  <svg {...s(size, className)} strokeWidth={2}><path d="M12 2v20M6 8h12" /></svg>
);
export const Pin = ({ size = 16, className }: P) => (
  <svg {...s(size, className)}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const Laurel = ({ size = 22, className, flip }: P & { flip?: boolean }) => (
  <svg {...s(size, className)} style={flip ? { transform: "scaleX(-1)" } : undefined}>
    <path d="M16 21C9 18 6 12 8 4" />
    <path d="M8.5 7c-2-.5-3.2-1.8-3.5-3.5 1.8.2 3.2 1.3 3.5 3.5ZM8 11c-2.2 0-3.7-1-4.4-2.7 1.9-.2 3.6.7 4.4 2.7ZM9 15c-2.2.4-3.9-.3-4.9-1.8 1.8-.6 3.7 0 4.9 1.8ZM11.5 18.4c-2 .9-3.9.6-5.2-.6 1.6-1 3.6-.9 5.2.6Z" fill="currentColor" stroke="none" />
  </svg>
);
export const People = ({ size = 40, className }: P) => (
  <svg {...s(size, className)}><circle cx="12" cy="7" r="3" /><circle cx="5" cy="9" r="2.2" /><circle cx="19" cy="9" r="2.2" /><path d="M6.5 19v-1.5a5.5 5.5 0 0 1 11 0V19M1.5 18v-1a3.5 3.5 0 0 1 4.8-3.3M22.5 18v-1a3.5 3.5 0 0 0-4.8-3.3" /></svg>
);
export const House = ({ size = 40, className }: P) => (
  <svg {...s(size, className)}><path d="M2.5 11.5 12 3.5l9.5 8" /><path d="M5 9.5V21h14V9.5" /><path d="M10 21v-6h4v6" /></svg>
);
export const Book = ({ size = 40, className }: P) => (
  <svg {...s(size, className)}><path d="M2.5 5.5c3-1.3 6.2-1.3 9.5.8 3.3-2.1 6.5-2.1 9.5-.8V19c-3-1.3-6.2-1.3-9.5.8-3.3-2.1-6.5-2.1-9.5-.8Z" /><path d="M12 6.3v13.5" /></svg>
);
export const HeartHand = ({ size = 40, className }: P) => (
  <svg {...s(size, className)}><path d="M12 12.5s-4-2.4-4-5.4A2.3 2.3 0 0 1 12 6a2.3 2.3 0 0 1 4 1.1c0 3-4 5.4-4 5.4Z" /><path d="M2.5 13l3 3.5c1 1.2 2 2 3.5 2.5l3 1 3-1c1.5-.5 2.5-1.3 3.5-2.5l3-3.5" /><path d="M5.5 16.5 8 14" /><path d="M18.5 16.5 16 14" /></svg>
);
export const Calendar = ({ size = 32, className }: P) => (
  <svg {...s(size, className)}><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7 13h2M11 13h2M15 13h2M7 16.5h2M11 16.5h2" /></svg>
);
export const News = ({ size = 32, className }: P) => (
  <svg {...s(size, className)}><rect x="3" y="3.5" width="18" height="17" rx="2" /><path d="M7 8h10M7 12h10M7 16h6" /></svg>
);
export const Video = ({ size = 18, className }: P) => (
  <svg {...s(size, className)}><rect x="2.5" y="5.5" width="14" height="13" rx="2.5" /><path d="m16.5 10.5 5-3v9l-5-3" /></svg>
);
export const Camera = ({ size = 32, className }: P) => (
  <svg {...s(size, className)}><rect x="2.5" y="6" width="14" height="12" rx="2" /><path d="m16.5 10.5 5-3v9l-5-3" /><circle cx="9.5" cy="12" r="2.6" /></svg>
);
export const Play = ({ size = 14, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true"><path d="M7 4.5v15l12-7.5Z" fill="currentColor" /></svg>
);
export const Arrow = ({ size = 16, className }: P) => (
  <svg {...s(size, className)} strokeWidth={2}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const ArrowLeft = ({ size = 16, className }: P) => (
  <svg {...s(size, className)} strokeWidth={2}><path d="M20 12H5M11 6l-6 6 6 6" /></svg>
);
export const Chevron = ({ size = 12, className }: P) => (
  <svg {...s(size, className)} strokeWidth={2}><path d="m9 6 6 6-6 6" /></svg>
);
export const ChevronDown = ({ size = 12, className }: P) => (
  <svg {...s(size, className)} strokeWidth={2}><path d="m6 9 6 6 6-6" /></svg>
);

/** Line drawing of a parish church, used as decoration. */
export const Church = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 220 200" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M110 6v22M102 14h16" strokeWidth="2.4" />
    <path d="M92 52 110 28l18 24" />
    <path d="M92 52v84h36V52" />
    <path d="M102 78a8 8 0 0 1 16 0v14h-16Z" />
    <circle cx="110" cy="62" r="4" />
    <path d="M128 90 186 90 200 112H128" />
    <path d="M92 90H34L20 112h72" />
    <path d="M30 112v80h62v-56M128 136v56h62v-80" />
    <path d="M42 128a6 6 0 0 1 12 0v22H42ZM62 128a6 6 0 0 1 12 0v22H62ZM146 128a6 6 0 0 1 12 0v22h-12ZM166 128a6 6 0 0 1 12 0v22h-12Z" />
    <path d="M92 192v-38a18 18 0 0 1 36 0v38" />
    <path d="M110 136v56" />
    <path d="M4 192h212" />
  </svg>
);

export const PlayBox = ({ size = 18, className }: P) => (
  <svg {...s(size, className)} strokeWidth={1.8}><rect x="2.5" y="4.5" width="19" height="15" rx="4.5" /><path d="M10 9.2v5.6l4.6-2.8Z" fill="currentColor" /></svg>
);
