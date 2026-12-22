"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Logowanie } from "@/components/Logowanie";

export function StronaLogowania() {
  const router = useRouter();
  // Gdy logowanie w Google się nie uda, wraca się tutaj z dopiskiem ?error=...
  const nieudane = useSearchParams().has("error");

  return (
    <div className="max-w-md">
      <h1 className="font-naglowek text-3xl leading-tight font-bold md:text-5xl">Zaloguj się</h1>
      <p className="mt-3 mb-8 text-lg">Na koncie zapiszesz swoje projekty i wrócisz do nich później.</p>
      {nieudane && (
        <p role="alert" className="mb-4 font-bold text-blad">
          Logowanie nie doszło do skutku. Spróbuj jeszcze raz.
        </p>
      )}
      <Logowanie powrot="/konto" onZalogowano={() => router.refresh()} />
    </div>
  );
}
