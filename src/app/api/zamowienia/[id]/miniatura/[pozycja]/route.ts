import { blad, obraz } from "@/app/api/odpowiedzi";
import { miniaturaZamowienia } from "@/db/zamowienia";

/** Podgląd własnego projektu z zamówienia. Dostępny tak jak strona z podziękowaniem: po losowym id. */
export async function GET(
  _: Request,
  { params }: RouteContext<"/api/zamowienia/[id]/miniatura/[pozycja]">,
) {
  const { id, pozycja } = await params;
  const dane = await miniaturaZamowienia(id, pozycja);
  return dane ? obraz(dane, "image/jpeg") : blad(404, "Nie ma takiego podglądu.");
}
