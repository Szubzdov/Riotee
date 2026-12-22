"use client";

import Link from "next/link";
import { useRef } from "react";
import { useKoszyk } from "@/data/koszyk";
import { pokazCene } from "@/data/produkty";
import { ListaKoszyka } from "./ListaKoszyka";

export function StronaKoszyka() {
  const { lista, sztuk, suma, wczytany, naKoncie, blad } = useKoszyk();
  const tytul = useRef<HTMLHeadingElement>(null);

  return (
    <main className="mx-auto min-h-[80svh] max-w-[90rem] px-5 pt-28 pb-16 md:px-10 md:pt-40 md:pb-28">
      <h1
        ref={tytul}
        tabIndex={-1}
        className="font-naglowek text-4xl leading-tight font-bold outline-none md:text-6xl"
      >
        Koszyk
      </h1>

      <p role="alert" className="mt-4 font-bold text-blad empty:hidden">
        {blad}
      </p>

      {/* Serwer nie zna koszyka, więc do czasu wczytania nie piszemy, że jest pusty. */}
      {wczytany && lista.length === 0 && (
        <>
          <p className="mt-4 mb-8 text-lg">Nic tu jeszcze nie ma. Wybierz coś z kolekcji.</p>
          <Link href="/katalog" className="przycisk przycisk-glowny">
            Zobacz kolekcję
          </Link>
        </>
      )}

      {lista.length > 0 && (
        <div className="mt-8 grid gap-10 md:mt-12 lg:grid-cols-[1.7fr_1fr] lg:gap-20">
          <section aria-label="Produkty w koszyku" className="border-b-2 border-linia">
            <ListaKoszyka lista={lista} duza poUsunieciu={() => tytul.current?.focus()} />
          </section>

          <section
            aria-labelledby="podsumowanie"
            className="rounded-lg bg-panel p-5 shadow-sredni md:p-8 lg:sticky lg:top-10 lg:self-start"
          >
            <h2 id="podsumowanie" className="font-naglowek text-xl font-bold">
              Podsumowanie
            </h2>
            <dl aria-live="polite" className="mt-5">
              <div className="flex justify-between gap-4">
                <dt>Liczba sztuk</dt>
                <dd className="font-bold">{sztuk}</dd>
              </div>
              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 border-t-2 border-linia pt-5 font-naglowek text-2xl font-bold">
                <dt>Razem</dt>
                <dd>{pokazCene(suma)}</dd>
              </div>
            </dl>
            <Link href="/zamowienie" className="przycisk przycisk-glowny mt-6 w-full">
              Przejdź do zamówienia
            </Link>
            <p className="mt-5 text-szary">
              {naKoncie
                ? "Koszyk jest zapisany na Twoim koncie."
                : "Koszyk zostaje zapisany w tej przeglądarce."}
            </p>
            {wczytany && !naKoncie && !blad && (
              <p className="mt-3">
                <Link
                  href="/konto"
                  className="font-bold underline decoration-2 underline-offset-4 hover:text-limonka"
                >
                  Zaloguj się
                </Link>
                , żeby mieć go na każdym urządzeniu.
              </p>
            )}
            <Link href="/katalog" className="przycisk przycisk-drugi mt-6 w-full">
              Wróć do kolekcji
            </Link>
          </section>
        </div>
      )}
    </main>
  );
}
