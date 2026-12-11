import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Effects from "@/components/Effects";
import Tracker from "@/components/Tracker";
import BottomNav from "@/components/BottomNav";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Effects />
      <Tracker />
      <TopBar />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <BottomNav />
    </>
  );
}
