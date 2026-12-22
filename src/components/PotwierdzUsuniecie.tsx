"use client";

import { useEffect, useRef } from "react";

/** Pytanie przed usunięciem. Otwiera się samo, gdy pojawi się na stronie. */
export function PotwierdzUsuniecie({
  nazwa,
  rozmiar,
  ilosc,
  onUsun,
  onZamknij,
}: {
  nazwa: string;
  rozmiar: string;
  ilosc: number;
  onUsun: () => void;
  onZamknij: () => void;
}) {
  const okno = useRef<HTMLDialogElement>(null);
  const zostaw = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!okno.current?.open) okno.current?.showModal();
    // Fokus na bezpiecznym przycisku, żeby przypadkowy Enter niczego nie usunął.
    zostaw.current?.focus();
  }, []);

  return (
    <dialog
      ref={okno}
      role="alertdialog"
      aria-labelledby="usun-tytul"
      aria-describedby="usun-opis"
      onClose={onZamknij}
      onClick={(e) => e.target === e.currentTarget && okno.current?.close()}
      className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-lg border-2 border-linia bg-tlo text-base text-biel shadow-wysoki backdrop:bg-black/60"
    >
      <div className="p-6">
        <h2 id="usun-tytul" className="font-naglowek text-xl leading-snug font-bold">
          Na pewno usunąć ten produkt z&nbsp;koszyka?
        </h2>
        <p id="usun-opis" className="mt-3">
          {nazwa}, rozmiar: {rozmiar}, sztuk: {ilosc}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            ref={zostaw}
            type="button"
            onClick={() => okno.current?.close()}
            className="przycisk przycisk-drugi"
          >
            Zostaw
          </button>
          <button
            type="button"
            onClick={() => {
              okno.current?.close();
              onUsun();
            }}
            className="przycisk przycisk-glowny"
          >
            Usuń
          </button>
        </div>
      </div>
    </dialog>
  );
}
