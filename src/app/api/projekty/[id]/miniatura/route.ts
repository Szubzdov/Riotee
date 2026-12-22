import { blad, dlaZalogowanych, obraz } from "@/app/api/odpowiedzi";
import { pobierzMiniature } from "@/db/projekty";

export async function GET(_: Request, { params }: RouteContext<"/api/projekty/[id]/miniatura">) {
  const { id } = await params;
  return dlaZalogowanych(async (osoba) => {
    const dane = await pobierzMiniature(osoba.id, id);
    return dane ? obraz(dane, "image/jpeg") : blad(404, "Nie ma takiego podglądu.");
  });
}
