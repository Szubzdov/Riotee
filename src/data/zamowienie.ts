/* Wspólne dla przeglądarki i serwera: dane w formularzu zamówienia. */

export const DOSTAWA = { nazwa: "Kurier", cena: 0 };

export const STATUSY = [
  { id: "nowe", nazwa: "Nowe" },
  { id: "w-realizacji", nazwa: "W realizacji" },
  { id: "wyslane", nazwa: "Wysłane" },
  { id: "anulowane", nazwa: "Anulowane" },
] as const;

export type StatusZamowienia = (typeof STATUSY)[number]["id"];

export type DaneKlienta = {
  imie: string;
  email: string;
  telefon: string;
  ulica: string;
  kod: string;
  miasto: string;
  uwagi: string;
};

export type Bledy = Partial<Record<keyof DaneKlienta, string>>;

export const NAJDLUZSZE: Record<keyof DaneKlienta, number> = {
  imie: 80,
  email: 254,
  telefon: 20,
  ulica: 120,
  kod: 6,
  miasto: 80,
  uwagi: 500,
};

export const pokazNumer = (numer: number) => `R-${numer}`;

/** Adres małymi literami albo null, gdy nie wygląda na email. */
export function sprawdzEmail(dane: unknown): string | null {
  if (typeof dane !== "string") return null;
  const email = dane.trim().toLowerCase();
  if (email.length > NAJDLUZSZE.email) return null;
  return /^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"().]{2,}$/.test(email) ? email : null;
}

/** Porządkuje dane z formularza i mówi, co trzeba poprawić. */
export function sprawdzDane(surowe: unknown): { dane: DaneKlienta; bledy: Bledy } {
  const zrodlo = (surowe ?? {}) as Record<string, unknown>;
  const pole = (nazwa: keyof DaneKlienta) => {
    const wartosc = zrodlo[nazwa];
    return typeof wartosc === "string" ? wartosc.trim().slice(0, NAJDLUZSZE[nazwa]) : "";
  };

  const email = sprawdzEmail(zrodlo.email);
  const cyfryKodu = pole("kod").replace(/\D/g, "");
  // Numer bez spacji, myślników i polskiego kierunkowego.
  const telefon = pole("telefon").replace(/[\s-]/g, "").replace(/^(\+|00)48/, "");

  const dane: DaneKlienta = {
    imie: pole("imie"),
    email: email ?? pole("email"),
    telefon,
    ulica: pole("ulica"),
    kod: cyfryKodu.length === 5 ? `${cyfryKodu.slice(0, 2)}-${cyfryKodu.slice(2)}` : pole("kod"),
    miasto: pole("miasto"),
    uwagi: pole("uwagi"),
  };

  const bledy: Bledy = {};
  if (dane.imie.length < 3) bledy.imie = "Wpisz imię i nazwisko.";
  if (!email) bledy.email = "Wpisz poprawny email, np. ola@example.com.";
  if (!/^\d{9}$/.test(telefon)) bledy.telefon = "Numer telefonu ma mieć 9 cyfr.";
  if (dane.ulica.length < 3) bledy.ulica = "Wpisz ulicę i numer domu.";
  if (!/^\d{2}-\d{3}$/.test(dane.kod)) bledy.kod = "Kod ma wyglądać tak: 00-001.";
  if (dane.miasto.length < 2) bledy.miasto = "Wpisz miasto.";
  return { dane, bledy };
}
