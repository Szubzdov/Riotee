"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { wyslijDoSerwera } from "@/data/wyslij";

export function WyslijEmail({ id }: { id: string }) {
  const router = useRouter();
  const [trwa, rozpocznij] = useTransition();
  const [blad, setBlad] = useState<string | null>(null);

  function wyslij() {
    rozpocznij(async () => {
      const wynik = await wyslijDoSerwera(`/api/panel/emaile/${id}`, "POST");
      setBlad(wynik.ok ? null : wynik.blad);
      router.refresh();
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={wyslij}
        disabled={trwa}
        className="przycisk przycisk-glowny disabled:opacity-60"
      >
        {trwa ? "Wysyłam…" : "Wyślij"}
      </button>
      <p role="alert" className="mt-2 font-bold text-blad empty:hidden">
        {blad}
      </p>
    </div>
  );
}
