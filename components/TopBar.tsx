import { club } from "@/lib/content";
import { Cross, Laurel, Pin } from "./Icons";

export default function TopBar() {
  return (
    <div className="topbar">
      <div className="wrap topbar__inner">
        <span className="topbar__item"><Cross className="gold" /> A Catholic Service Organisation</span>
        <span className="topbar__item topbar__center">
          <Laurel className="gold" /> Serving the community since {club.founded} <Laurel className="gold" flip />
        </span>
        <span className="topbar__item"><Pin className="gold" /> {club.location}</span>
      </div>
    </div>
  );
}
