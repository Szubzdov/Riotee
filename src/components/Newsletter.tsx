"use client";

import { useState } from "react";
import { wyslijDoSerwera } from "@/data/wyslij";
import { Zygzak } from "./Logo";

export function Newsletter() {
  const [komunikat, setKomunikat] = useState("");

  const [trwa, setTrwa] = useState(false);

  async function zapisz(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formularz = e.currentTarget;
    const email = new FormData(formularz).get("email");
    setTrwa(true);
    setKomunikat("");
    const wynik = await wyslijDoSerwera<{ komunikat: string }>("/api/newsletter", "POST", { email });
    setTrwa(false);
    setKomunikat(wynik.ok ? wynik.dane.komunikat : wynik.blad);
    if (wynik.ok) formularz.reset();
  }

  return (
    <section
      aria-labelledby="newsletter-tytul"
      className="relative mt-16 overflow-hidden bg-limonka text-tlo md:mt-32"
    >
      <div className="mx-auto grid max-w-[90rem] items-center gap-8 px-5 py-12 md:grid-cols-[1.2fr_1fr] md:px-10 md:py-20">
        <div>
          <h2
            id="newsletter-tytul"
            className="font-naglowek text-3xl leading-tight font-bold lg:text-5xl lg:leading-tight"
          >
            Nowe rzeczy
            <br />
            na maila.
          </h2>
          <form onSubmit={zapisz} className="mt-6 max-w-lg">
            <label htmlFor="email" className="font-bold">
              Twój email
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="h-12 min-w-0 sm:flex-1 rounded-lg border-2 border-tlo bg-transparent px-3.5 focus-visible:outline-tlo"
              />
              <button
                type="submit"
                disabled={trwa}
                className="przycisk disabled:opacity-60 bg-tlo shadow-[2px_4px_10px_rgb(60_70_0/0.5)] text-limonka hover:text-biel focus-visible:outline-tlo"
              >
                Zapisz się
              </button>
            </div>
            <p className="mt-3 text-sm">
              Damy znać o nowych produktach i przecenach. Wypiszesz się jednym kliknięciem.
            </p>
            <p role="status" className="mt-3 min-h-6 font-bold">
              {komunikat}
            </p>
          </form>
        </div>
        <Zygzak className="w-full overflow-visible drop-shadow-[16px_26px_14px_rgb(60_70_0/0.45)] max-md:hidden" />
      </div>
    </section>
  );
}
