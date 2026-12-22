"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { wyslijDoSerwera } from "@/data/wyslij";
import { STATUSY, type StatusZamowienia } from "@/data/zamowienie";

export function WyborStatusu({
  id,
  numer,
  status,
}: {
  id: string;
  numer: string;
  status: StatusZamowienia;
}) {
  const router = useRouter();
  const [trwa, rozpocznij] = useTransition();
  const [blad, setBlad] = useState<string | null>(null);

  function zmien(nowy: string) {
    rozpocznij(async () => {
      const wynik = await wyslijDoSerwera(`/api/panel/zamowienia/${id}`, "PATCH", { status: nowy });
      setBlad(wynik.ok ? null : wynik.blad);
      router.refresh();
    });
  }

  return (
    <div>
      <select
        aria-label={`Status zamówienia ${numer}`}
        value={status}
        disabled={trwa}
        onChange={(e) => zmien(e.target.value)}
        className="h-12 rounded-lg border-2 border-ramka bg-panel px-3 font-bold disabled:opacity-60"
      >
        {STATUSY.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nazwa}
          </option>
        ))}
      </select>
      <p role="alert" className="mt-2 text-sm font-bold text-blad empty:hidden">
        {blad}
      </p>
    </div>
  );
}
