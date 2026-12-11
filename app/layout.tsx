import type { Metadata } from "next";
import { Crimson_Pro, Lato } from "next/font/google";
import "./globals.css";

const serif = Crimson_Pro({ subsets: ["latin"], style: ["normal", "italic"], weight: ["500", "600", "700"], variable: "--font-serif" });
const sans = Lato({ subsets: ["latin"], weight: ["400", "700", "900"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Don Bosco Club Puttur (Regd.) — Service, Fellowship and Community",
  description:
    "Don Bosco Club Puttur (Regd.) is a Catholic service organisation founded in 1967 by the youth of Mai De Deus Parish, Puttur — serving the community through service, housing, education and fellowship.",
  icons: { icon: "/img/crest.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
