"use client";

import { useEffect, useRef } from "react";
import { Logowanie } from "@/components/Logowanie";

export function OknoLogowania({
  doKoszyka,
  onZalogowano,
  onZamknij,
}: {
  /** true, gdy po zalogowaniu projekt ma trafić od razu do koszyka. */
  doKoszyka: boolean;
  onZalogowano: () => void;
  onZamknij: () => void;
}) {
  const okno = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!okno.current?.open) okno.current?.showModal();
  }, []);

  return (
    <dialog
      ref={okno}
      aria-labelledby="logowanie-tytul"
      onClose={onZamknij}
      onClick={(e) => e.target === e.currentTarget && okno.current?.close()}
      className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-lg border-2 border-linia bg-tlo text-base text-biel shadow-wysoki backdrop:bg-black/60"
    >
      <div className="p-6">
        <h2 id="logowanie-tytul" className="font-naglowek text-xl leading-snug font-bold">
          {doKoszyka ? "Zaloguj się, żeby dodać projekt" : "Zaloguj się, żeby zapisać projekt"}
        </h2>
        <p className="mt-3 mb-6">
          {doKoszyka
            ? "Własne projekty trzymamy na koncie. Po zalogowaniu projekt sam trafi do koszyka."
            : "Projekt czeka. Zapisze się od razu po zalogowaniu."}
        </p>
        <Logowanie
          powrot={doKoszyka ? "/edytor?koszyk=1" : "/edytor?zapisz=1"}
          onZalogowano={() => {
            okno.current?.close();
            onZalogowano();
          }}
        />
        <button
          type="button"
          onClick={() => okno.current?.close()}
          className="mt-3 min-h-12 w-full cursor-pointer font-bold underline decoration-2 underline-offset-4 hover:text-limonka"
        >
          Wróć do projektu
        </button>
      </div>
    </dialog>
  );
}
