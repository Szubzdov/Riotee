import { after } from "next/server";
import { blad, zObcejStrony } from "@/app/api/odpowiedzi";
import { oczysc } from "@/data/pozycja";
import { sprawdzDane } from "@/data/zamowienie";
import { zlozZamowienie } from "@/db/zamowienia";
import { wyslijEmail } from "@/emaile/wyslij";
import { zalogowany } from "@/konto/sesja";

/** Składa zamówienie testowe. Gość też może zamówić, dlatego nie wymagamy logowania. */
export async function POST(zadanie: Request) {
  if (zObcejStrony(zadanie)) return blad(403, "Niedozwolone żądanie.");
  const cialo = await zadanie.json().catch(() => null);
  if (typeof cialo?.klucz !== "string" || !/^[0-9a-f-]{36}$/.test(cialo.klucz)) {
    return blad(400, "Odśwież stronę i spróbuj jeszcze raz.");
  }

  const { dane: klient, bledy } = sprawdzDane(cialo.klient);
  if (Object.keys(bledy).length > 0) {
    return Response.json({ blad: "Popraw zaznaczone pola.", bledy }, { status: 400 });
  }

  const osoba = await zalogowany();
  const wynik = await zlozZamowienie({
    klucz: cialo.klucz,
    userId: osoba?.id ?? null,
    klient,
    pozycje: oczysc(cialo.pozycje),
    suma: Number(cialo.suma),
  });
  if ("problem" in wynik) {
    return wynik.problem === "za-duzo"
      ? blad(429, "Z tego adresu przyszło już kilka zamówień. Spróbuj ponownie za godzinę.")
      : blad(409, "Koszyk się zmienił. Sprawdź go i zamów jeszcze raz.");
  }

  // Klient nie czeka na email. Wysyłamy go zaraz po odpowiedzi.
  const { id, emailId } = wynik;
  if (emailId) after(() => wyslijEmail(emailId));
  return Response.json({ id }, { status: 201 });
}
