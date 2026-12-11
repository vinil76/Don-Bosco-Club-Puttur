"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, showLivestream } from "@/lib/content";
import { ChevronDown, HeartHand, PlayBox } from "./Icons";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // the phone bottom bar's "Menu" button opens this same menu
  useEffect(() => {
    const openMenu = () => setOpen(true);
    window.addEventListener("dbc:open-menu", openMenu);
    return () => window.removeEventListener("dbc:open-menu", openMenu);
  }, []);

  const close = () => setOpen(false);

  return (
    <header className={`header${scrolled ? " is-scrolled" : ""}`} id="top">
      <div className="wrap header__inner">
        <a href="/" className="brand" aria-label="Don Bosco Club Puttur, home">
          <Image src="/img/crest.png" alt="Don Bosco Club Puttur crest" width={254} height={275} priority className="brand__logo" />
          <span className="brand__text">
            <span className="brand__name">Don Bosco Club<br />Puttur <span>(Regd.)</span></span>
            <span className="brand__motto">Toil and Smile</span>
          </span>
        </a>

        {open && <button type="button" className="nav__scrim" aria-label="Close menu" onClick={close} />}
        <nav className={`nav${open ? " is-open" : ""}`} id="nav" aria-label="Main">
          <ul className="nav__list">
            {nav.map((item) => (
              <li key={item.label} className={item.children ? "has-sub" : undefined}>
                <a href={item.href} onClick={close} aria-current={item.href === pathname ? "page" : undefined}>
                  {item.label}
                  {item.children && <ChevronDown size={11} />}
                </a>
                {item.children && (
                  <ul className="nav__sub">
                    {item.children.map((c) => (
                      <li key={c.label}><a href={c.href} onClick={close}>{c.label}</a></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="nav__actions">
            {showLivestream && <a href="/#live" className="btn btn--outline btn--sm" onClick={close}><PlayBox size={19} /> Livestream</a>}
            <a href="/#contact" className="btn btn--gold btn--sm" onClick={close}><HeartHand size={16} /> Contribute</a>
          </div>
        </nav>

        <button
          className="burger"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
