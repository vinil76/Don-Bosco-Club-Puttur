"use client";

import { useEffect, useRef } from "react";
import { Arrow, ArrowLeft } from "./Icons";

type Item = { src: string; alt: string };

export default function Lightbox({
  items, index, onClose, onIndex,
}: { items: Item[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex(((index ?? 0) + 1) % items.length);
      if (e.key === "ArrowLeft") onIndex(((index ?? 0) - 1 + items.length) % items.length);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, index, items.length, onClose, onIndex]);

  if (index === null) return null;
  const item = items[index];

  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true" aria-label={item.alt}>
      <button ref={closeRef} className="lightbox__close" aria-label="Close">×</button>
      {items.length > 1 && (
        <>
          <button className="lightbox__nav lightbox__nav--prev" aria-label="Previous photo"
            onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + items.length) % items.length); }}><ArrowLeft size={22} /></button>
          <button className="lightbox__nav lightbox__nav--next" aria-label="Next photo"
            onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % items.length); }}><Arrow size={22} /></button>
        </>
      )}
      <figure className="lightbox__figure" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.src} alt={item.alt} />
        <figcaption>{item.alt}</figcaption>
      </figure>
    </div>
  );
}
