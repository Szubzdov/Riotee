"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { odswiezZKonta, oproznijPoZamowieniu, poczekajNaZapis, useKoszyk } from "@/data/koszyk";
import { pokazCene } from "@/data/produkty";
import { wyslijDoSerwera } from "@/data/wyslij";
import { DOSTAWA, NAJDLUZSZE, sprawdzDane, type Bledy } from "@/data/zamowienie";
import { useSesja } from "@/konto/klient";
import { Pole } from "./Pole";

export function FormularzZamowienia() {
  const router = useRouter();
  const { osoba } = useSesja();
  const { lista, suma, wczytany, blad: bladKoszyka } = useKoszyk();
  const formularz = useRef<HTMLFormElement>(null);
  // Jeden klucz na cały formularz, więc ponowna próba nie utworzy drugiego zamówienia.
  const klucz = useRef<string | null>(null);
  const [bledy, setBledy] = useState<Bledy>({});
  const [blad, setBlad] = useState<string | null>(null);
  const [trwa, setTrwa] = useState(false);

  // Next.js pamięta ukryte strony razem z ich stanem. Po wyjściu z formularza następne
  // zamówienie musi zacząć od nowa, z nowym kluczem.
  useEffect(
    () => () => {
      klucz.current = null;
      setTrwa(false);
    },
    [],
  );

  const razem = suma + DOSTAWA.cena;

  function pokazBledy(nowe: Bledy) {
    setBledy(nowe);
    const pierwsze = Object.keys(nowe)[0];
    if (pierwsze) (formularz.current?.elements.namedItem(pierwsze) as HTMLElement | null)?.focus();
    return Boolean(pierwsze);
  }

  async function zamow(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (trwa) return;
    setBlad(null);
    const { dane, bledy } = sprawdzDane(Object.fromEntries(new FormData(e.currentTarget)));
    if (pokazBledy(bledy)) return;

    setTrwa(true);
    await poczekajNaZapis();
    klucz.current ??= crypto.randomUUID();
    const wynik = await wyslijDoSerwera<{ id: string; bledy: Bledy }>("/api/zamowienia", "POST", {
      klucz: klucz.current,
      klient: dane,
      pozycje: lista.map(({ pozycja }) => pozycja),
      suma: razem,
    });
    if (!wynik.ok) {
      setTrwa(false);
      setBlad(wynik.blad);
      pokazBledy(wynik.dane.bledy ?? {});
      odswiezZKonta();
      return;
    }
    // "trwa" zostaje włączone, żeby przed zmianą strony nie mignął pusty koszyk.
    router.push(`/zamowienie/${wynik.dane.id}`);
    oproznijPoZamowieniu();
  }

  if (!wczytany) return <p className="mt-6 text-lg text-szary">Wczytuję koszyk…</p>;

  if (lista.length === 0) {
    if (trwa) return <p className="mt-6 text-lg text-szary">Zapisuję zamówienie…</p>;
    return (
      <>
        <p role="alert" className="mt-4 font-bold text-blad empty:hidden">
          {blad ?? bladKoszyka}
        </p>
        <p className="mt-4 mb-8 text-lg">Koszyk jest pusty, więc nie ma czego zamówić.</p>
        <Link href="/katalog" className="przycisk przycisk-glowny">
          Zobacz kolekcję
        </Link>
      </>
    );
  }

  return (
    // Błędy pokazujemy sami, po polsku i pod polami, dlatego noValidate.
    <form
      ref={formularz}
      onSubmit={zamow}
      // Komunikat przy polu znika, gdy klient zaczyna je poprawiać.
      onInput={(e) => {
        const { name } = e.target as HTMLInputElement;
        setBledy((obecne) => ({ ...obecne, [name]: undefined }));
      }}
      noValidate
      className="mt-8 grid gap-10 md:mt-12 lg:grid-cols-[1.7fr_1fr] lg:gap-20"
    >
      <div className="grid gap-10">
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-5 font-naglowek text-xl font-bold">Kontakt</legend>
          <Pole name="imie" etykieta="Imię i nazwisko" autoComplete="name" blad={bledy.imie} className="sm:col-span-2" />
          <Pole
            name="email"
            etykieta="Email"
            type="email"
            autoComplete="email"
            defaultValue={osoba?.email}
            blad={bledy.email}
          />
          <Pole name="telefon" etykieta="Telefon" type="tel" autoComplete="tel" blad={bledy.telefon} />
        </fieldset>

        <fieldset className="grid gap-5 sm:grid-cols-[1fr_2fr]">
          <legend className="mb-5 font-naglowek text-xl font-bold">Adres dostawy</legend>
          <Pole
            name="ulica"
            etykieta="Ulica i numer"
            autoComplete="street-address"
            blad={bledy.ulica}
            className="sm:col-span-2"
          />
          <Pole
            name="kod"
            etykieta="Kod pocztowy"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00-000"
            blad={bledy.kod}
          />
          <Pole name="miasto" etykieta="Miasto" autoComplete="address-level2" blad={bledy.miasto} />
          <div className="sm:col-span-2">
            <label htmlFor="uwagi" className="font-bold">
              Uwagi (nieobowiązkowe)
            </label>
            <textarea
              id="uwagi"
              name="uwagi"
              rows={3}
              maxLength={NAJDLUZSZE.uwagi}
              className="mt-2 w-full rounded-lg border-2 border-ramka bg-transparent px-3.5 py-3"
            />
          </div>
        </fieldset>
      </div>

      <section
        aria-labelledby="podsumowanie"
        className="rounded-lg bg-panel p-5 shadow-sredni md:p-8 lg:sticky lg:top-10 lg:self-start"
      >
        <h2 id="podsumowanie" className="font-naglowek text-xl font-bold">
          Zamawiasz
        </h2>
        <ul className="mt-5 grid gap-4">
          {lista.map(({ pozycja, towar }) => (
            <li key={`${pozycja.slug}-${pozycja.rozmiar}`} className="flex gap-4">
              <Image
                src={towar.foto}
                alt=""
                width={480}
                height={600}
                unoptimized={typeof towar.foto === "string"}
                sizes="64px"
                className="aspect-[4/5] w-16 shrink-0 self-start rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold break-words">{towar.nazwa}</p>
                <p className="text-sm text-szary">
                  Rozmiar: {pozycja.rozmiar}, sztuk: {pozycja.ilosc}
                </p>
              </div>
              <p className="font-bold">{pokazCene(towar.cena * pozycja.ilosc)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-5 border-t-2 border-linia pt-5">
          <div className="flex justify-between gap-4">
            <dt>Dostawa: {DOSTAWA.nazwa}</dt>
            <dd className="font-bold">{pokazCene(DOSTAWA.cena)}</dd>
          </div>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 font-naglowek text-2xl font-bold">
            <dt>Razem</dt>
            <dd>{pokazCene(razem)}</dd>
          </div>
        </dl>
        <p className="mt-5 text-szary">
          To zamówienie testowe. Niczego nie zapłacisz i nic do Ciebie nie wyślemy.
        </p>
        <p role="alert" className="mt-4 font-bold text-blad empty:hidden">
          {blad}
        </p>
        <button
          type="submit"
          disabled={trwa}
          className="przycisk przycisk-glowny mt-5 w-full disabled:opacity-60"
        >
          {trwa ? "Zapisuję…" : "Złóż zamówienie testowe"}
        </button>
        <Link href="/koszyk" className="przycisk przycisk-drugi mt-3 w-full">
          Wróć do koszyka
        </Link>
      </section>
    </form>
  );
}
