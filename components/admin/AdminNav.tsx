"use client";

import { usePathname } from "next/navigation";
import LogoutButton from "./LogoutButton";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/magazines", label: "Magazines" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/audios", label: "Audios" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="adm-nav" aria-label="Admin">
      {LINKS.map((l) => (
        <a key={l.href} href={l.href} className="adm-nav__link" aria-current={pathname === l.href ? "page" : undefined}>
          {l.label}
        </a>
      ))}
      <span className="adm-nav__sep" />
      <a href="/" className="adm-nav__link" target="_blank" rel="noopener">View website ↗</a>
      <LogoutButton />
    </nav>
  );
}
