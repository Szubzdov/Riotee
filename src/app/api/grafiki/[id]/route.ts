import { blad, dlaZalogowanych, obraz } from "@/app/api/odpowiedzi";
import { pobierzGrafike } from "@/db/projekty";

export async function GET(_: Request, { params }: RouteContext<"/api/grafiki/[id]">) {
  const { id } = await params;
  return dlaZalogowanych(async (osoba) => {
    const plik = await pobierzGrafike(osoba.id, id);
    return plik ? obraz(plik.dane, plik.typ) : blad(404, "Nie ma takiej grafiki.");
  });
}
