import { blad, dlaZalogowanych, zObcejStrony } from "@/app/api/odpowiedzi";
import { opiszProjekt } from "@/data/pozycja";
import { dodajProjekt, odczytajZapis } from "@/db/projekty";

/** Zapisuje nowy projekt. */
export async function POST(zadanie: Request) {
  if (zObcejStrony(zadanie)) return blad(403, "Niedozwolone żądanie.");
  return dlaZalogowanych(async (osoba) => {
    const zapis = await odczytajZapis(await zadanie.formData());
    if (typeof zapis === "string") return blad(400, zapis);
    const projekt = await dodajProjekt(osoba.id, zapis);
    if (!projekt) return blad(409, "Masz już 50 projektów. Usuń któryś w zakładce Konto.");
    return Response.json(
      { id: projekt.id, opis: opiszProjekt(zapis.nazwa, zapis.dane, projekt.zmieniono) },
      { status: 201 },
    );
  });
}
