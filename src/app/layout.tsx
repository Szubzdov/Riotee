import type { Metadata, Viewport } from "next";
import { Manrope, Unbounded } from "next/font/google";
import { Naglowek } from "@/components/Naglowek";
import { Stopka } from "@/components/Stopka";
import "./globals.css";

// latin-ext zawiera polskie znaki: ą, ę, ł, ś...
const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
});

const unbounded = Unbounded({
  subsets: ["latin", "latin-ext"],
  variable: "--font-unbounded",
});

export const metadata: Metadata = {
  title: "Riotee | Ubrania gotowe i według Twojego projektu",
  description:
    "Koszulki, czapki, buty, spodenki i dresy Riotee. Gotowe albo według Twojego projektu.",
};

export const viewport: Viewport = {
  themeColor: "#202022",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pl"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${unbounded.variable}`}
    >
      <body className="relative font-sans antialiased">
        <Naglowek />
        {children}
        <Stopka />
      </body>
    </html>
  );
}
