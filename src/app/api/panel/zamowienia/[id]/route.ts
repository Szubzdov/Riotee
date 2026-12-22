import { blad, zObcejStrony } from "@/app/api/odpowiedzi";
import { STATUSY } from "@/data/zamowienie";
import { zmienStatus } from "@/db/zamowienia";
import { czyAdmin } from "@/konto/admin";

/** Zmienia status zamówienia. */
export async function PATCH(
  zadanie: Request,
  { params }: RouteContext<"/api/panel/zamowienia/[id]">,
) {
  if (zObcejStrony(zadanie) || !(await czyAdmin())) return blad(403, "Brak dostępu.");
  const cialo = await zadanie.json().catch(() => null);
  const status = STATUSY.find((s) => s.id === cialo?.status);
  if (!status) return blad(400, "Nie ma takiego statusu.");
  const { id } = await params;
  return (await zmienStatus(id, status.id))
    ? new Response(null, { status: 204 })
    : blad(404, "Nie ma takiego zamówienia.");
}
