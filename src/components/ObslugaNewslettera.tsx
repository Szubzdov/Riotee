"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { wyslijDoSerwera } from "@/data/wyslij";

const TEKSTY = {
  potwierdz: {
    tytul: "Potwierdź zapis",
    opis: "Jedno kliknięcie i będziemy dawać Ci znać o nowych produktach i przecenach.",
    przycisk: "Potwierdzam zapis",
    udane: "Gotowe, jesteś na liście.",
  },
  wypisz: {
    tytul: "Wypisz się",
    opis: "Po kliknięciu nie dostaniesz od nas więcej newslettera.",
    przycisk: "Wypisz mnie",
    udane: "Gotowe, nie będziemy już pisać.",
  },
};

export type Akcja = keyof typeof TEKSTY;

/**
 * Strona, na którą prowadzi link z emaila. Potrzebne jest kliknięcie, bo skrzynki pocztowe
 * same otwierają linki, żeby je sprawdzić, i zapisywałyby ludzi bez ich wiedzy.
 */
export function ObslugaNewslettera({ akcja }: { akcja: Akcja }) {
  const token = useSearchParams().get("token") ?? "";
  const [stan, setStan] = useState<"czeka" | "trwa" | "udane">("czeka");
  const [blad, setBlad] = useState<string | null>(null);
  const teksty = TEKSTY[akcja];

  async function wykonaj() {
    setStan("trwa");
    setBlad(null);
    const wynik = await wyslijDoSerwera(
      `/api/newsletter/${akcja}?token=${encodeURIComponent(token)}`,
      "POST",
    );
    setStan(wynik.ok ? "udane" : "czeka");
    if (!wynik.ok) setBlad(wynik.blad);
  }

  return (
    <>
      <h1 className="font-naglowek text-3xl leading-tight font-bold md:text-5xl">{teksty.tytul}</h1>
      <p role="status" className="mt-5 mb-8 text-lg">
        {stan === "udane" ? teksty.udane : teksty.opis}
      </p>
      <p role="alert" className="mb-6 font-bold text-blad empty:hidden">
        {blad}
      </p>
      {stan === "udane" ? (
        <Link href="/katalog" className="przycisk przycisk-glowny">
          Zobacz kolekcję
        </Link>
      ) : (
        <button
          type="button"
          onClick={wykonaj}
          disabled={stan === "trwa"}
          className="przycisk przycisk-glowny disabled:opacity-60"
        >
          {teksty.przycisk}
        </button>
      )}
    </>
  );
}
