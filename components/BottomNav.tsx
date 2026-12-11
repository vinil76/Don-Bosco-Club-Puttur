"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Book, Camera, House, News, PlayBox } from "./Icons";
import { showLivestream } from "@/lib/content";

/** Phone-only bar at the bottom of the screen: the most used places, always within thumb reach. */
export default function BottomNav() {
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, [pathname]);

  const items = [
    { href: "/", label: "Home", Icon: House, active: pathname === "/" && !["#updates", "#live"].includes(hash) },
    { href: "/#updates", label: "Updates", Icon: News, active: pathname === "/" && hash === "#updates" },
    { href: "/gallery", label: "Photos", Icon: Camera, active: pathname.startsWith("/gallery") },
    showLivestream
      ? { href: "/#live", label: "Live", Icon: PlayBox, active: pathname === "/" && hash === "#live" }
      : { href: "/magazines", label: "Magazines", Icon: Book, active: pathname.startsWith("/magazines") },
  ];

  return (
    <nav className="bnav" aria-label="Quick links">
      {items.map(({ href, label, Icon, active }) => (
        <a key={label} href={href} className="bnav__item" aria-current={active ? "page" : undefined}>
          <Icon size={26} />
          <span>{label}</span>
        </a>
      ))}
      <button type="button" className="bnav__item" onClick={() => window.dispatchEvent(new Event("dbc:open-menu"))} aria-controls="nav">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span>Menu</span>
      </button>
    </nav>
  );
}
