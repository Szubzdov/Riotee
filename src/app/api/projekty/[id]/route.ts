import { blad, dlaZalogowanych, zObcejStrony } from "@/app/api/odpowiedzi";
import { opiszProjekt } from "@/data/pozycja";
import { odczytajZapis, pobierzProjekt, usunProjekt, zmienProjekt } from "@/db/projekty";

const NIE_MA = "Nie ma takiego projektu na Twoim koncie.";

export async function GET(_: Request, { params }: RouteContext<"/api/projekty/[id]">) {
  const { id } = await params;
  return dlaZalogowanych(async (osoba) => {
    const projekt = await pobierzProjekt(osoba.id, id);
    return projekt ? Response.json(projekt) : blad(404, NIE_MA);
  });
}

export async function PUT(zadanie: Request, { params }: RouteContext<"/api/projekty/[id]">) {
  if (zObcejStrony(zadanie)) return blad(403, "Niedozwolone żądanie.");
  const { id } = await params;
  return dlaZalogowanych(async (osoba) => {
    const zapis = await odczytajZapis(await zadanie.formData());
    if (typeof zapis === "string") return blad(400, zapis);
    const projekt = await zmienProjekt(osoba.id, id, zapis);
    if (!projekt) return blad(404, NIE_MA);
    return Response.json({ id, opis: opiszProjekt(zapis.nazwa, zapis.dane, projekt.zmieniono) });
  });
}

export async function DELETE(zadanie: Request, { params }: RouteContext<"/api/projekty/[id]">) {
  if (zObcejStrony(zadanie)) return blad(403, "Niedozwolone żądanie.");
  const { id } = await params;
  return dlaZalogowanych(async (osoba) =>
    (await usunProjekt(osoba.id, id)) ? new Response(null, { status: 204 }) : blad(404, NIE_MA),
  );
}
