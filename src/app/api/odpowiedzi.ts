import { zalogowany, type Osoba } from "@/konto/sesja";

export function blad(status: number, komunikat: string) {
  return Response.json({ blad: komunikat }, { status });
}

/** Wykonuje "co" tylko dla zalogowanej osoby. */
export async function dlaZalogowanych(co: (osoba: Osoba) => Promise<Response>) {
  const osoba = await zalogowany();
  if (!osoba) return blad(401, "Zaloguj się, żeby to zrobić.");
  return co(osoba);
}

/** Inna strona nie może wysłać formularza w imieniu klienta, który jest u nas zalogowany. */
export function zObcejStrony(zadanie: Request) {
  const skad = zadanie.headers.get("sec-fetch-site");
  return skad !== null && skad !== "same-origin";
}

export function obraz(dane: Uint8Array, typ: string) {
  return new Response(new Uint8Array(dane), {
    headers: {
      "Content-Type": typ,
      "X-Content-Type-Options": "nosniff",
      // To prywatne pliki klienta, więc nie wolno ich trzymać na serwerach pośrednich.
      "Cache-Control": "private, no-cache",
    },
  });
}
