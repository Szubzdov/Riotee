import Image from "next/image";
import type { ReactNode } from "react";
import { idProjektu } from "@/data/pozycja";
import { pokazCene, znajdzProdukt } from "@/data/produkty";
import type { PozycjaZamowienia } from "@/db/zamowienia";

/** Zamówione rzeczy. Używa ich strona z podziękowaniem i panel. */
export function PozycjeZamowienia<T extends PozycjaZamowienia>({
  pozycje,
  dodatek,
}: {
  pozycje: T[];
  /** Coś pod opisem pozycji, np. grafiki do pobrania w panelu. */
  dodatek?: (pozycja: T) => ReactNode;
}) {
  return (
    <ul>
      {pozycje.map((p) => {
        const wlasny = idProjektu(p.slug) !== null;
        const foto = wlasny
          ? `/api/zamowienia/${p.zamowienieId}/miniatura/${p.id}`
          : znajdzProdukt(p.slug)?.foto;
        return (
          <li key={p.id} className="flex gap-4 border-t-2 border-linia py-4">
            {/* Produktu może już nie być w sklepie, wtedy zostaje sam opis. */}
            {foto && (
              <Image
                src={foto}
                alt=""
                width={480}
                height={600}
                unoptimized={wlasny}
                sizes="80px"
                className="aspect-[4/5] w-20 shrink-0 self-start rounded-lg object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-naglowek font-bold break-words">{p.nazwa}</p>
              <p className="text-sm text-szary">{p.typ}</p>
              <p className="text-sm text-szary">
                Rozmiar: {p.rozmiar}, sztuk: {p.ilosc}
              </p>
              {dodatek?.(p)}
            </div>
            <p className="font-bold">{pokazCene(p.cena * p.ilosc)}</p>
          </li>
        );
      })}
    </ul>
  );
}
