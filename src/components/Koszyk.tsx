"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { sledzZmiany, useKoszyk, ustawOsobe } from "@/data/koszyk";
import { pokazCene } from "@/data/produkty";
import { useSesja } from "@/konto/klient";
import { ListaKoszyka } from "./ListaKoszyka";

const ID = "koszyk";

/** Otwiera panel z dowolnego miejsca, np. po dodaniu produktu. */
export function otworzKoszyk() {
  const panel = document.getElementById(ID) as HTMLDialogElement | null;
  if (panel && !panel.open) panel.showModal();
}

/** Koszyk w nagłówku: przycisk i panel, który wysuwa się z boku. */
export function Koszyk() {
  const { osoba, laduje } = useSesja();
  const osobaId = osoba?.id ?? null;

  // Po zalogowaniu i wylogowaniu przełącza koszyk na właściwą osobę.
  useEffect(() => {
    if (!laduje) ustawOsobe(osobaId);
  }, [laduje, osobaId]);

  useEffect(sledzZmiany, []);

  return (
    <>
      <PrzyciskKoszyka />
      <PanelKoszyka />
    </>
  );
}

/** Przycisk w nagłówku. Na telefonie ikona zamiast słowa, żeby starczyło miejsca. */
function PrzyciskKoszyka() {
  const { sztuk, wczytany } = useKoszyk();
  // Zanim poznamy koszyk z konta, lepiej nie pokazywać zera.
  const znany = wczytany || sztuk > 0;
  return (
    <button
      type="button"
      onClick={otworzKoszyk}
      aria-haspopup="dialog"
      aria-label={znany ? `Koszyk (${sztuk})` : "Koszyk"}
      className="przycisk przycisk-glowny gap-2 max-md:px-3"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-6 md:hidden"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 8h16l-1 13H5zM8.5 11V7a3.5 3.5 0 0 1 7 0v4" />
      </svg>
      <span className="min-w-[1ch] md:hidden">{znany && sztuk}</span>
      <span className="max-md:hidden">Koszyk{znany && ` (${sztuk})`}</span>
    </button>
  );
}

/** Panel z boku: po kliknięciu przycisku i po dodaniu produktu. Cały koszyk jest na /koszyk. */
function PanelKoszyka() {
  const { lista, suma, wczytany, blad } = useKoszyk();
  const panel = useRef<HTMLDialogElement>(null);
  const tytul = useRef<HTMLHeadingElement>(null);
  const zamknij = () => panel.current?.close();

  return (
    // showModal() sam pilnuje klawisza Esc i tego, żeby Tab nie wychodził poza panel.
    <dialog
      ref={panel}
      id={ID}
      aria-labelledby="koszyk-tytul"
      // Kliknięcie w sam <dialog>, a nie w jego zawartość, to kliknięcie w tło obok panelu.
      onClick={(e) => e.target === e.currentTarget && zamknij()}
      className="panel-koszyka fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md bg-panel text-base text-biel shadow-wysoki"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 px-5 py-5 md:px-7">
          <h2
            ref={tytul}
            id="koszyk-tytul"
            tabIndex={-1}
            autoFocus
            className="font-naglowek text-2xl font-bold outline-none"
          >
            {wczytany && lista.length === 0 ? "Koszyk jest pusty" : "W koszyku"}
          </h2>
          <button type="button" onClick={zamknij} className="przycisk przycisk-drugi">
            Zamknij
          </button>
        </div>

        <p role="alert" className="px-5 pb-4 font-bold text-blad empty:hidden md:px-7">
          {blad}
        </p>

        {lista.length === 0 ? (
          <div className="px-5 md:px-7">
            <p className="mb-6 text-lg">Wybierz coś z kolekcji.</p>
            <Link href="/katalog" onClick={zamknij} className="przycisk przycisk-glowny">
              Zobacz kolekcję
            </Link>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 md:px-7">
              <ListaKoszyka
                lista={lista}
                onLink={zamknij}
                poUsunieciu={() => tytul.current?.focus()}
              />
            </div>
            <div className="border-t-2 border-linia px-5 py-5 md:px-7">
              <p
                aria-live="polite"
                className="flex items-baseline justify-between gap-4 font-naglowek text-2xl font-bold"
              >
                <span>Razem</span>
                <span>{pokazCene(suma)}</span>
              </p>
              <Link
                href="/koszyk"
                onClick={zamknij}
                className="przycisk przycisk-glowny mt-4 w-full"
              >
                Przejdź do koszyka
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
