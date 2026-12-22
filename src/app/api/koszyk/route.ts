import { blad, dlaZalogowanych, zObcejStrony } from "@/app/api/odpowiedzi";
import { oczysc } from "@/data/pozycja";
import { dolaczDoKoszyka, pobierzKoszyk, ustawPozycje, usunPozycje } from "@/db/koszyk";

/** Koszyk zalogowanej osoby. */
export async function GET() {
  return dlaZalogowanych(async (osoba) => Response.json(await pobierzKoszyk(osoba.id)));
}

/** Dołącza koszyk sprzed zalogowania i zwraca całość. */
export async function POST(zadanie: Request) {
  if (zObcejStrony(zadanie)) return blad(403, "Niedozwolone żądanie.");
  return dlaZalogowanych(async (osoba) => {
    await dolaczDoKoszyka(osoba.id, oczysc(await odczytajJson(zadanie)));
    return Response.json(await pobierzKoszyk(osoba.id));
  });
}

/** Ustawia ilość jednej pozycji. Dodaje ją, jeśli jeszcze jej nie ma. */
export async function PUT(zadanie: Request) {
  if (zObcejStrony(zadanie)) return blad(403, "Niedozwolone żądanie.");
  return dlaZalogowanych(async (osoba) => {
    const [pozycja] = oczysc([await odczytajJson(zadanie)]);
    if (!pozycja) return blad(400, "Nie ma takiego produktu albo rozmiaru.");
    return (await ustawPozycje(osoba.id, pozycja))
      ? new Response(null, { status: 204 })
      : blad(404, "Nie ma takiego projektu na Twoim koncie.");
  });
}

/** Usuwa jedną pozycję. */
export async function DELETE(zadanie: Request) {
  if (zObcejStrony(zadanie)) return blad(403, "Niedozwolone żądanie.");
  return dlaZalogowanych(async (osoba) => {
    const dane = await odczytajJson(zadanie);
    await usunPozycje(osoba.id, String(dane?.slug), String(dane?.rozmiar));
    return new Response(null, { status: 204 });
  });
}

/** Zepsuty JSON traktujemy tak samo jak brak danych. */
async function odczytajJson(zadanie: Request) {
  return zadanie.json().catch(() => null);
}
