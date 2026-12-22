import { after } from "next/server";
import { blad, zObcejStrony } from "@/app/api/odpowiedzi";
import { sprawdzEmail } from "@/data/zamowienie";
import { zapiszAdres } from "@/db/newsletter";
import { wysylkaDziala, wyslijEmail } from "@/emaile/wyslij";

export async function POST(zadanie: Request) {
  if (zObcejStrony(zadanie)) return blad(403, "Niedozwolone żądanie.");
  const cialo = await zadanie.json().catch(() => null);
  const email = sprawdzEmail(cialo?.email);
  if (!email) return blad(400, "Wpisz poprawny email, np. ola@example.com.");

  const emailId = await zapiszAdres(email);
  if (emailId) after(() => wyslijEmail(emailId));

  // Odpowiedź jest zawsze taka sama, żeby nikt nie sprawdził, czyj adres mamy na liście.
  return Response.json({
    komunikat: wysylkaDziala()
      ? "Sprawdź skrzynkę i kliknij link. Nic nie przyszło? Zajrzyj do spamu albo spróbuj za 5 minut."
      : "Adres zapisany, ale wysyłka emaili nie jest jeszcze włączona.",
  });
}
