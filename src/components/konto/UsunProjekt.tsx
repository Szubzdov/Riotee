"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { odswiezZKonta } from "@/data/koszyk";

export function UsunProjekt({ id, nazwa }: { id: string; nazwa: string }) {
  const router = useRouter();
  const okno = useRef<HTMLDialogElement>(null);
  const [trwa, setTrwa] = useState(false);
  const [blad, setBlad] = useState(false);

  async function usun() {
    setTrwa(true);
    setBlad(false);
    const odpowiedz = await fetch(`/api/projekty/${id}`, { method: "DELETE" }).catch(() => null);
    setTrwa(false);
    // 404 znaczy, że projekt usunięto już w innej karcie. Cel i tak osiągnięty.
    if (!odpowiedz || (!odpowiedz.ok && odpowiedz.status !== 404)) {
      setBlad(true);
      return;
    }
    okno.current?.close();
    // Usunięty projekt znika też z koszyka.
    void odswiezZKonta();
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Usuń projekt: ${nazwa}`}
        onClick={() => okno.current?.showModal()}
        className="min-h-11 cursor-pointer font-bold underline decoration-2 underline-offset-4 hover:text-limonka"
      >
        Usuń
      </button>
      <dialog
        ref={okno}
        role="alertdialog"
        aria-labelledby={`usun-${id}`}
        onClick={(e) => e.target === e.currentTarget && okno.current?.close()}
        className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-lg border-2 border-linia bg-tlo text-base text-biel shadow-wysoki backdrop:bg-black/60"
      >
        <div className="p-6">
          <h2 id={`usun-${id}`} className="font-naglowek text-xl leading-snug font-bold break-words">
            Na pewno usunąć „{nazwa}”?
          </h2>
          <p className="mt-3">Projekt zniknie też z koszyka i nie da się go odzyskać.</p>
          <p role="alert" className="mt-3 font-bold text-blad empty:hidden">
            {blad && "Nie udało się usunąć. Spróbuj jeszcze raz."}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              autoFocus
              onClick={() => okno.current?.close()}
              className="przycisk przycisk-drugi"
            >
              Zostaw
            </button>
            <button type="button" disabled={trwa} onClick={usun} className="przycisk przycisk-glowny">
              Usuń
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
