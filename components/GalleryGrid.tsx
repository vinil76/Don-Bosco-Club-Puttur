"use client";

import { useState } from "react";
import Lightbox from "./Lightbox";

export type GalleryItem = { src: string; alt: string };

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <>
      <ul className="ggrid">
        {items.map((g, i) => (
          <li key={g.src}>
            <button className="ggrid__item" onClick={() => setActive(i)} aria-label={`Open photo: ${g.alt}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.src} alt={g.alt} loading="lazy" />
              <span className="ggrid__cap">{g.alt}</span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={active} onClose={() => setActive(null)} onIndex={setActive} />
    </>
  );
}
