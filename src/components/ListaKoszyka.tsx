"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { usunZKoszyka, zmienIlosc, type PozycjaZTowarem } from "@/data/koszyk";
import { NAJWIECEJ_SZTUK } from "@/data/pozycja";
import { pokazCene } from "@/data/produkty";
import { PotwierdzUsuniecie } from "./PotwierdzUsuniecie";

/** Produkty w koszyku. Ta sama lista jest w wysuwanym panelu i na stronie /koszyk. */
export function ListaKoszyka({
  lista,
  duza = false,
  onLink,
  poUsunieciu,
}: {
  lista: PozycjaZTowarem[];
  /** Większe zdjęcia na stronie koszyka. */
  duza?: boolean;
  onLink?: () => void;
  /** Przycisk „Usuń” znika razem z pozycją, więc trzeba przenieść fokus gdzie indziej. */
  poUsunieciu: () => void;
}) {
  // Pozycja, o której usunięcie właśnie pytamy.
  const [doUsuniecia, setDoUsuniecia] = useState<PozycjaZTowarem | null>(null);

  return (
    <>
      <ul>
        {lista.map(({ pozycja, towar }) => {
          const opis = `${towar.nazwa}, rozmiar ${pozycja.rozmiar}`;
          return (
            <li
              key={`${pozycja.slug}-${pozycja.rozmiar}`}
              className={`flex gap-4 border-t-2 border-linia py-5 ${duza ? "md:gap-7 md:py-7" : ""}`}
            >
              <Image
                src={towar.foto}
                alt=""
                width={480}
                height={600}
                // Podgląd projektu widzi tylko jego właściciel, więc serwer obrazów go nie pobierze.
                unoptimized={typeof towar.foto === "string"}
                sizes={duza ? "(min-width: 768px) 160px, 96px" : "96px"}
                className={`aspect-[4/5] w-24 shrink-0 self-start rounded-lg object-cover ${
                  duza ? "md:w-40" : ""
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className={`font-naglowek font-bold ${duza ? "md:text-2xl" : ""}`}>
                    <Link
                      href={towar.adres}
                      onClick={onLink}
                      className="break-words hover:text-limonka"
                    >
                      {towar.nazwa}
                    </Link>
                  </p>
                  <p className={`font-bold ${duza ? "md:text-xl" : ""}`}>
                    {pokazCene(towar.cena * pozycja.ilosc)}
                  </p>
                </div>
                {duza && <p className="text-sm text-szary md:text-base">{towar.typ}</p>}
                <p className={`text-sm text-szary ${duza ? "md:text-base" : ""}`}>
                  Rozmiar: {pozycja.rozmiar}
                </p>

                <div
                  className={`mt-3 flex flex-wrap items-center justify-between gap-x-2 ${
                    duza ? "md:mt-6" : ""
                  }`}
                >
                  <div
                    role="group"
                    aria-label={`Ilość: ${opis}`}
                    className="flex items-center rounded-lg border-2 border-ramka font-bold"
                  >
                    <button
                      type="button"
                      aria-label="Mniej"
                      disabled={pozycja.ilosc === 1}
                      onClick={() => zmienIlosc(pozycja, pozycja.ilosc - 1)}
                      className="size-11 cursor-pointer text-xl hover:text-limonka disabled:cursor-default disabled:text-linia"
                    >
                      −
                    </button>
                    <span aria-live="polite" className="w-6 text-center">
                      {pozycja.ilosc}
                    </span>
                    <button
                      type="button"
                      aria-label="Więcej"
                      disabled={pozycja.ilosc === NAJWIECEJ_SZTUK}
                      onClick={() => zmienIlosc(pozycja, pozycja.ilosc + 1)}
                      className="size-11 cursor-pointer text-xl hover:text-limonka disabled:cursor-default disabled:text-linia"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label={`Usuń: ${opis}`}
                    onClick={() => setDoUsuniecia({ pozycja, towar })}
                    className="min-h-11 cursor-pointer px-1 font-bold underline decoration-2 underline-offset-4 hover:text-limonka"
                  >
                    Usuń
                  </button>
                </div>
                {pozycja.ilosc === NAJWIECEJ_SZTUK && (
                  <p className="mt-2 text-sm text-szary">
                    Najwyżej {NAJWIECEJ_SZTUK} sztuk w jednym rozmiarze.
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {doUsuniecia && (
        <PotwierdzUsuniecie
          nazwa={doUsuniecia.towar.nazwa}
          rozmiar={doUsuniecia.pozycja.rozmiar}
          ilosc={doUsuniecia.pozycja.ilosc}
          onZamknij={() => setDoUsuniecia(null)}
          onUsun={() => {
            usunZKoszyka(doUsuniecia.pozycja);
            poUsunieciu();
          }}
        />
      )}
    </>
  );
}
