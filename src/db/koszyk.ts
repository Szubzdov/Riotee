import "server-only";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { idProjektu, oczysc, opiszProjekt, type Pozycja } from "@/data/pozycja";
import { baza } from ".";
import { pozycjaKoszyka, projekt } from "./schemat";

/* Każda funkcja bierze id zalogowanej osoby i rusza tylko jej koszyk. */

const KLUCZ = [pozycjaKoszyka.userId, pozycjaKoszyka.slug, pozycjaKoszyka.rozmiar];

/** Ostatnio dodane są pierwsze. Produkty, których już nie ma w sklepie, pomijamy. */
export async function pobierzKoszyk(userId: string): Promise<Pozycja[]> {
  const db = await baza();
  const wiersze = await db
    .select({
      slug: pozycjaKoszyka.slug,
      rozmiar: pozycjaKoszyka.rozmiar,
      ilosc: pozycjaKoszyka.ilosc,
      nazwa: projekt.nazwa,
      dane: projekt.dane,
      zmieniono: projekt.zmieniono,
    })
    .from(pozycjaKoszyka)
    .leftJoin(projekt, eq(projekt.id, pozycjaKoszyka.projektId))
    .where(eq(pozycjaKoszyka.userId, userId))
    .orderBy(desc(pozycjaKoszyka.dodano), pozycjaKoszyka.slug, pozycjaKoszyka.rozmiar);
  return oczysc(
    wiersze.map(({ nazwa, dane, zmieniono, ...pozycja }) => ({
      ...pozycja,
      projekt: nazwa !== null && dane && zmieniono ? opiszProjekt(nazwa, dane, zmieniono) : undefined,
    })),
  );
}

/** Zamienia pozycje na wiersze tabeli. Projekty, które nie należą do tej osoby, odpadają. */
async function naWiersze(userId: string, pozycje: Pozycja[]) {
  const id = pozycje.flatMap((p) => idProjektu(p.slug) ?? []);
  const db = await baza();
  const moje =
    id.length === 0
      ? []
      : await db
          .select({ id: projekt.id })
          .from(projekt)
          .where(and(eq(projekt.userId, userId), inArray(projekt.id, id)));

  return pozycje.flatMap(({ slug, rozmiar, ilosc }) => {
    const projektId = idProjektu(slug);
    if (projektId && !moje.some((p) => p.id === projektId)) return [];
    return [{ userId, slug, rozmiar, ilosc, projektId }];
  });
}

/**
 * Dołącza koszyk sprzed zalogowania. Gdy coś jest w obu, zostaje większa ilość, a nie suma,
 * więc powtórzone żądanie niczego nie podwoi.
 */
export async function dolaczDoKoszyka(userId: string, pozycje: Pozycja[]) {
  const wiersze = await naWiersze(userId, pozycje);
  if (wiersze.length === 0) return;
  const db = await baza();
  // Pierwsza pozycja jest najnowsza, więc dostaje najpóźniejszy czas.
  const teraz = Date.now();
  await db
    .insert(pozycjaKoszyka)
    .values(wiersze.map((w, i) => ({ ...w, dodano: new Date(teraz - i) })))
    .onConflictDoUpdate({
      target: KLUCZ,
      set: { ilosc: sql`greatest(${pozycjaKoszyka.ilosc}, excluded.ilosc)` },
    });
}

/** Zwraca false, gdy ta osoba nie ma takiego projektu. */
export async function ustawPozycje(userId: string, pozycja: Pozycja) {
  const [wiersz] = await naWiersze(userId, [pozycja]);
  if (!wiersz) return false;
  const db = await baza();
  await db
    .insert(pozycjaKoszyka)
    .values(wiersz)
    .onConflictDoUpdate({ target: KLUCZ, set: { ilosc: pozycja.ilosc } });
  return true;
}

export async function usunPozycje(userId: string, slug: string, rozmiar: string) {
  const db = await baza();
  await db
    .delete(pozycjaKoszyka)
    .where(
      and(
        eq(pozycjaKoszyka.userId, userId),
        eq(pozycjaKoszyka.slug, slug),
        eq(pozycjaKoszyka.rozmiar, rozmiar),
      ),
    );
}
