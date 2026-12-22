"use client";

import { useState } from "react";
import { dodajDoKoszyka } from "@/data/koszyk";
import { otworzKoszyk } from "./Koszyk";

export function WyborRozmiaru({
  slug,
  rozmiary,
}: {
  slug: string;
  rozmiary: readonly string[];
}) {
  // Jeden rozmiar nie wymaga wyboru, więc jest zaznaczony od razu.
  const [rozmiar, setRozmiar] = useState(rozmiary.length === 1 ? rozmiary[0] : "");
  const [blad, setBlad] = useState(false);

  function dodaj(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rozmiar) {
      setBlad(true);
      e.currentTarget.querySelector("input")?.focus();
      return;
    }
    dodajDoKoszyka(slug, rozmiar);
    otworzKoszyk();
  }

  return (
    <form onSubmit={dodaj} noValidate className="mt-8">
      <fieldset aria-describedby={blad ? "rozmiar-blad" : undefined} className="min-w-0">
        <legend className="font-bold">Rozmiar</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {rozmiary.map((r) => (
            <label
              key={r}
              className="grid h-12 min-w-13 cursor-pointer place-items-center rounded-lg border-2 border-ramka px-3 font-bold hover:border-biel has-checked:border-limonka has-checked:text-limonka has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-biel"
            >
              <input
                type="radio"
                name="rozmiar"
                value={r}
                checked={rozmiar === r}
                onChange={() => {
                  setRozmiar(r);
                  setBlad(false);
                }}
                className="sr-only"
              />
              {r}
            </label>
          ))}
        </div>
      </fieldset>
      <p id="rozmiar-blad" role="alert" className="mt-2 min-h-6 font-bold text-blad">
        {blad && "Wybierz rozmiar."}
      </p>
      <button type="submit" className="przycisk przycisk-glowny mt-2 w-full">
        Dodaj do koszyka
      </button>
    </form>
  );
}
