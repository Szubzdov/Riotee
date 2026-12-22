"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import biala from "@/foto/edytor-biala.jpg";
import czarna from "@/foto/edytor-czarna.jpg";
import { Napis } from "./Koszulka";
import { ulozNapis } from "./ulozNapis";

const KOLORY = [
  { id: "czarny", nazwa: "Czarny", probka: "bg-black", foto: czarna, nadruk: "text-limonka" },
  // mix-blend-multiply: przez czarny nadruk widać zagięcia białego materiału.
  { id: "bialy", nazwa: "Biały", probka: "bg-white", foto: biala, nadruk: "text-tlo mix-blend-multiply" },
];

/** Mała zapowiedź edytora: napis i kolor od razu widać na koszulce. */
export function Przymierzalnia() {
  const [tekst, setTekst] = useState("Mój napis");
  const [kolor, setKolor] = useState("czarny");
  const { linie, rozmiar } = ulozNapis(tekst);
  const wybrany = KOLORY.find((k) => k.id === kolor) ?? KOLORY[0];

  return (
    <section id="edytor" className="mx-auto max-w-[90rem] scroll-mt-6 px-5 pt-20 md:px-10 md:pt-40">
      <div className="grid items-center gap-6 rounded-lg bg-panel p-5 shadow-wysoki md:grid-cols-2 md:gap-16 md:px-14 md:py-0">
        <div
          role="img"
          aria-label={`Koszulka, kolor ${wybrany.nazwa.toLowerCase()}, napis: ${tekst.trim() || "brak"}`}
          className="relative isolate aspect-square overflow-hidden rounded-lg shadow-wysoki md:order-last md:-my-12"
        >
          {/* Oba zdjęcia są wczytane, więc zmiana koloru działa od razu. */}
          {KOLORY.map(({ id, foto }) => (
            <Image
              key={id}
              src={foto}
              alt=""
              fill
              sizes="(min-width: 768px) 45vw, 90vw"
              className={`object-cover ${id === kolor ? "" : "invisible"}`}
            />
          ))}
          <svg viewBox="0 0 1100 1100" className={`absolute inset-0 size-full ${wybrany.nadruk}`}>
            {/* Napis ma środek w (300, 280), a klatka na zdjęciu w (550, 520). */}
            <g transform="translate(550 520) scale(1.65) translate(-300 -280)">
              <Napis linie={linie} rozmiar={rozmiar} />
            </g>
          </svg>
        </div>

        <div className="md:py-10">
          <h2 className="font-naglowek text-2xl leading-tight font-bold md:text-5xl">
            Wpisz coś swojego
          </h2>
          <p className="mt-3 mb-6">Od razu zobaczysz, jak wygląda na koszulce. W edytorze dodasz wzory, własną grafikę i zmienisz ubranie.</p>

          <label htmlFor="napis" className="font-bold">
            Twój napis
          </label>
          <input
            id="napis"
            value={tekst}
            onChange={(e) => setTekst(e.target.value)}
            maxLength={24}
            autoComplete="off"
            aria-describedby="napis-limit"
            className="mt-2 block h-12 w-full rounded-lg border-2 border-ramka bg-tlo px-3.5 shadow-wglebienie outline-none focus:border-limonka"
          />
          <p id="napis-limit" className="mt-1.5 text-sm text-szary">
            Najwyżej 24 znaki
          </p>

          <fieldset className="mt-5 min-w-0">
            <legend className="font-bold">Kolor</legend>
            <div className="mt-2 flex flex-wrap gap-3">
              {KOLORY.map(({ id, nazwa, probka }) => (
                <label
                  key={id}
                  className="flex h-12 cursor-pointer items-center gap-2.5 rounded-lg border-2 border-ramka px-3.5 font-bold has-checked:border-limonka has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-biel"
                >
                  <input
                    type="radio"
                    name="kolor"
                    value={id}
                    checked={kolor === id}
                    onChange={() => setKolor(id)}
                    className="sr-only"
                  />
                  <span className={`size-5 rounded-full border border-ramka ${probka}`} />
                  {nazwa}
                </label>
              ))}
            </div>
          </fieldset>

          <Link
            href={{ pathname: "/edytor", query: { napis: tekst, kolor } }}
            className="przycisk przycisk-glowny mt-6"
          >
            Dokończ w edytorze
          </Link>
        </div>
      </div>
    </section>
  );
}
