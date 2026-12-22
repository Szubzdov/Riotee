import type { Metadata } from "next";
import { Anton } from "next/font/google";
import { Edytor } from "@/components/edytor/Edytor";

// Wysokie, wąskie litery tylko do nadruków, więc wczytujemy je tylko tutaj.
const anton = Anton({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-anton",
  preload: false,
});

export const metadata: Metadata = {
  title: "Zaprojektuj własne ubranie | Riotee",
  description: "Wybierz koszulkę albo bluzę, kolor i rozmiar. Dodaj napis, wzór lub własną grafikę.",
};

export default function StronaEdytora() {
  return (
    <main
      className={`${anton.variable} mx-auto max-w-[90rem] px-5 pt-24 pb-16 md:px-10 md:pt-36 md:pb-28`}
    >
      <h1 className="font-naglowek text-3xl leading-tight font-bold md:text-5xl">
        Zaprojektuj własne
      </h1>
      <p className="mt-3 mb-4 max-w-xl text-lg md:mb-10">
        Dodaj nadruk i przeciągnij go tam, gdzie ma być.
      </p>
      <Edytor />
    </main>
  );
}
