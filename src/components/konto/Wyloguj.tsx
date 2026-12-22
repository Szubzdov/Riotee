"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { usunSzkic } from "@/components/edytor/szkic";
import { wyloguj } from "@/konto/klient";

export function Wyloguj() {
  const router = useRouter();
  const [blad, setBlad] = useState<string | null>(null);

  async function wyjdz() {
    const wynik = await wyloguj().catch(() => "Brak połączenia. Spróbuj jeszcze raz.");
    setBlad(wynik);
    if (wynik) return;
    // Na wspólnym komputerze następna osoba nie powinna zobaczyć cudzego projektu.
    await usunSzkic();
    router.refresh();
  }

  return (
    <div>
      <button type="button" onClick={wyjdz} className="przycisk przycisk-drugi">
        Wyloguj się
      </button>
      <p role="alert" className="mt-2 font-bold text-blad empty:hidden">
        {blad}
      </p>
    </div>
  );
}
