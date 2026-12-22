"use client";

import { otworzKoszyk } from "@/components/Koszyk";
import { dodajProjektDoKoszyka } from "@/data/koszyk";
import type { OpisProjektu } from "@/data/pozycja";

export function DoKoszyka({
  id,
  rozmiar,
  opis,
}: {
  id: string;
  rozmiar: string;
  opis: OpisProjektu;
}) {
  return (
    <button
      type="button"
      aria-label={`Dodaj do koszyka: ${opis.nazwa}`}
      onClick={() => {
        dodajProjektDoKoszyka(id, rozmiar, opis);
        otworzKoszyk();
      }}
      className="przycisk przycisk-glowny mt-3 w-full max-md:px-2"
    >
      Do koszyka
    </button>
  );
}
