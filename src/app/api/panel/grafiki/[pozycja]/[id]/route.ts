import { blad, obraz } from "@/app/api/odpowiedzi";
import { grafikaZZamowienia } from "@/db/zamowienia";
import { czyAdmin } from "@/konto/admin";

/** Grafika klienta w pełnym rozmiarze, do druku. */
export async function GET(
  _: Request,
  { params }: RouteContext<"/api/panel/grafiki/[pozycja]/[id]">,
) {
  if (!(await czyAdmin())) return blad(403, "Brak dostępu.");
  const { pozycja, id } = await params;
  const plik = await grafikaZZamowienia(pozycja, id);
  return plik ? obraz(plik.dane, plik.typ) : blad(404, "Nie ma takiej grafiki.");
}
