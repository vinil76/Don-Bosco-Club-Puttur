import Image from "next/image";
import { club, footerLinks } from "@/lib/content";
import { Chevron, Church } from "./Icons";

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <Church className="footer__church" />
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <span className="footer__logo"><Image src="/img/crest.png" alt="" width={254} height={275} /></span>
          <div>
            <p className="footer__name">Don Bosco Club<br />Puttur <span>(Regd.)</span></p>
            <p className="footer__motto">Toil and Smile</p>
          </div>
        </div>

        {footerLinks.map((col) => (
          <div key={col.title} className="footer__col">
            <h3>{col.title}</h3>
            <ul>
              {col.links.map(([href, label]) => (
                <li key={label}><a href={href}><Chevron /> {label}</a></li>
              ))}
            </ul>
          </div>
        ))}

        <address className="footer__contact">
          <h3>Reach Us</h3>
          {club.address.map((l) => <span key={l}>{l}</span>)}
          <a href={`mailto:${club.email}`}>{club.email}</a>
        </address>
      </div>
      <div className="wrap footer__bottom">
        <span>© {new Date().getFullYear()} {club.legalName}. All rights reserved.</span>
        <span>{club.location}</span>
      </div>
    </footer>
  );
}
