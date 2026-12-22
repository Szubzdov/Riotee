import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DoKoszyka } from "@/components/konto/DoKoszyka";
import { StronaLogowania } from "@/components/konto/StronaLogowania";
import { UsunProjekt } from "@/components/konto/UsunProjekt";
import { Wyloguj } from "@/components/konto/Wyloguj";
import { opiszProjekt } from "@/data/pozycja";
import { STRONY, znajdzKolor, znajdzRodzaj } from "@/data/projekt";
import { pokazCene } from "@/data/produkty";
import { listaProjektow } from "@/db/projekty";
import { zalogowany, type Osoba } from "@/konto/sesja";

export const metadata: Metadata = {
  title: "Konto | Riotee",
  description: "Twoje zapisane projekty ubrań.",
};

export default function StronaKonta() {
  return (
    <main className="mx-auto min-h-[70svh] max-w-[90rem] px-5 pt-24 pb-16 md:px-10 md:pt-36 md:pb-28">
      {/* Zawartość zależy od tego, kto jest zalogowany, więc dochodzi chwilę po reszcie strony. */}
      <Suspense fallback={<p className="text-lg text-szary">Wczytuję konto…</p>}>
        <Zawartosc />
      </Suspense>
    </main>
  );
}

async function Zawartosc() {
  const osoba = await zalogowany();
  return osoba ? <MojeProjekty osoba={osoba} /> : <StronaLogowania />;
}

async function MojeProjekty({ osoba }: { osoba: Osoba }) {
  const projekty = await listaProjektow(osoba.id);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <h1 className="font-naglowek text-3xl leading-tight font-bold md:text-5xl">
            Moje projekty
          </h1>
          <p className="mt-3 break-words text-szary">{osoba.email}</p>
        </div>
        <Wyloguj />
      </div>

      {projekty.length === 0 ? (
        <div className="mt-10">
          <p className="mb-6 text-lg">Nie masz jeszcze żadnego projektu.</p>
          <Link href="/edytor" className="przycisk przycisk-glowny">
            Zaprojektuj pierwszy
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-12 md:grid-cols-4 md:gap-x-5">
          {projekty.map(({ id, nazwa, dane, zmieniono }, i) => {
            const rodzaj = znajdzRodzaj(dane.rodzaj);
            return (
              <li key={id} className="min-w-0">
                <Link href={`/edytor?projekt=${id}`} className="group block">
                  <Image
                    // Po zmianie projektu zmienia się adres, więc przeglądarka nie pokaże starego podglądu.
                    src={`/api/projekty/${id}/miniatura?v=${zmieniono.getTime()}`}
                    alt=""
                    width={480}
                    height={600}
                    unoptimized
                    loading={i < 4 ? "eager" : "lazy"}
                    className="aspect-[4/5] w-full rounded-lg bg-panel object-cover shadow-sredni"
                  />
                  <h2 className="mt-3 truncate font-naglowek font-bold group-hover:text-limonka md:text-lg">
                    {nazwa}
                  </h2>
                </Link>
                <p className="text-sm text-szary">
                  {rodzaj.nazwa}, {znajdzKolor(dane.kolor).nazwa.toLowerCase()}, {dane.rozmiar}
                  {STRONY.every((s) => dane.elementy.some((e) => e.strona === s.id)) &&
                    ", nadruk z obu stron"}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
                  <p className="font-bold">{pokazCene(rodzaj.cena)}</p>
                  <UsunProjekt id={id} nazwa={nazwa} />
                </div>
                {dane.rozmiar && (
                  <DoKoszyka
                    id={id}
                    rozmiar={dane.rozmiar}
                    opis={opiszProjekt(nazwa, dane, zmieniono)}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
