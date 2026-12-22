import {
  KOLORY_UBRANIA,
  RODZAJE,
  ROZMIARY,
  type KolorUbrania,
  type Projekt,
  type Rodzaj,
} from "./projekt";
import { rozmiaryProduktu, znajdzProdukt } from "./produkty";

/* Wspólne dla przeglądarki i serwera: co może być w koszyku. */

/**
 * W koszyku trzymamy tylko to, co wybrał klient. Nazwę i cenę produktu zawsze bierzemy
 * z produkty.ts. Własny projekt ma slug "projekt-<id>".
 */
export type Pozycja = {
  slug: string;
  rozmiar: string;
  ilosc: number;
  /** Tylko do pokazania własnego projektu. Serwer czyta te dane z bazy, a nie z przeglądarki. */
  projekt?: OpisProjektu;
};

export type OpisProjektu = {
  nazwa: string;
  rodzaj: Rodzaj;
  kolor: KolorUbrania;
  /** Zmienia się przy każdym zapisie projektu, więc podgląd zawsze jest aktualny. */
  wersja: number;
};

export const NAJWIECEJ_SZTUK = 10;

const POCZATEK = "projekt-";

export const slugProjektu = (id: string) => POCZATEK + id;

/** Id projektu albo null, gdy to zwykły produkt. */
export const idProjektu = (slug: string) =>
  slug.startsWith(POCZATEK) ? slug.slice(POCZATEK.length) : null;

export function opiszProjekt(nazwa: string, dane: Projekt, zmieniono: Date): OpisProjektu {
  return { nazwa, rodzaj: dane.rodzaj, kolor: dane.kolor, wersja: zmieniono.getTime() };
}

export function taSama(a: Pozycja, b: Pick<Pozycja, "slug" | "rozmiar">) {
  return a.slug === b.slug && a.rozmiar === b.rozmiar;
}

/**
 * Dane z przeglądarki mogą być stare albo zmienione ręcznie, więc sprawdzamy każdą pozycję.
 * Czy projekt należy do danej osoby, sprawdza dopiero serwer, w src/db/koszyk.ts.
 */
export function oczysc(dane: unknown): Pozycja[] {
  if (!Array.isArray(dane)) return [];
  const wynik: Pozycja[] = [];
  for (const p of dane) {
    if (typeof p?.slug !== "string" || !dozwoloneRozmiary(p.slug).includes(p.rozmiar)) continue;
    if (!Number.isInteger(p.ilosc) || p.ilosc < 1) continue;
    if (wynik.some((w) => taSama(w, p))) continue;
    const projekt = idProjektu(p.slug) ? sprawdzOpis(p.projekt) : undefined;
    wynik.push({
      slug: p.slug,
      rozmiar: p.rozmiar,
      ilosc: Math.min(p.ilosc, NAJWIECEJ_SZTUK),
      ...(projekt && { projekt }),
    });
  }
  return wynik;
}

function dozwoloneRozmiary(slug: string): readonly string[] {
  if (idProjektu(slug)) return ROZMIARY;
  const produkt = znajdzProdukt(slug);
  return produkt ? rozmiaryProduktu(produkt) : [];
}

function sprawdzOpis(opis: Partial<OpisProjektu> | undefined): OpisProjektu | undefined {
  if (typeof opis?.nazwa !== "string" || typeof opis.wersja !== "number") return undefined;
  if (!RODZAJE.some((r) => r.id === opis.rodzaj)) return undefined;
  if (!KOLORY_UBRANIA.some((k) => k.id === opis.kolor)) return undefined;
  return opis as OpisProjektu;
}
