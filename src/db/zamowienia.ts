import "server-only";
import { and, asc, count, desc, eq, gt, inArray, sql } from "drizzle-orm";
import { idProjektu, type Pozycja } from "@/data/pozycja";
import { znajdzProdukt } from "@/data/produkty";
import { opiszRodzaj, znajdzRodzaj } from "@/data/projekt";
import { DOSTAWA, type DaneKlienta, type StatusZamowienia } from "@/data/zamowienie";
import { emailZamowienia } from "@/emaile/zamowienie";
import { baza } from ".";
import {
  email,
  grafika,
  grafikaZamowienia,
  pozycjaKoszyka,
  pozycjaZamowienia,
  projekt,
  zamowienie,
} from "./schemat";

const NAJWIECEJ_NA_GODZINE = 5;

type Nowe = {
  klucz: string;
  userId: string | null;
  klient: DaneKlienta;
  pozycje: Pozycja[];
  /** Kwota, którą klient widział w formularzu. */
  suma: number;
};

type Wynik =
  | { id: string; emailId: string | null }
  | { problem: "koszyk-zmieniony" | "za-duzo" };

/** Zapisuje zamówienie razem z emailem. Ceny liczy z danych sklepu, a nie z przeglądarki. */
export async function zlozZamowienie(nowe: Nowe): Promise<Wynik> {
  const db = await baza();

  const [wczesniejsze] = await db
    .select({ id: zamowienie.id })
    .from(zamowienie)
    .where(eq(zamowienie.klucz, nowe.klucz));
  if (wczesniejsze) return { id: wczesniejsze.id, emailId: null };

  // Ktoś mógłby zamawiać w kółko na cudzy adres i zasypać go emailami.
  const [{ ile }] = await db
    .select({ ile: count() })
    .from(zamowienie)
    .where(
      and(
        eq(zamowienie.email, nowe.klient.email),
        gt(zamowienie.utworzono, new Date(Date.now() - 60 * 60 * 1000)),
      ),
    );
  if (ile >= NAJWIECEJ_NA_GODZINE) return { problem: "za-duzo" };

  const pozycje = await wycen(nowe.userId, nowe.pozycje);
  const suma = pozycje.reduce((razem, p) => razem + p.cena * p.ilosc, DOSTAWA.cena);
  if (pozycje.length === 0 || suma !== nowe.suma) return { problem: "koszyk-zmieniony" };

  const id = crypto.randomUUID();
  const emailId = crypto.randomUUID();
  // Transakcja: zamówienie, email i pusty koszyk zapisują się razem albo wcale.
  return db.transaction(async (tx) => {
    const [wstawione] = await tx
      .insert(zamowienie)
      .values({ id, klucz: nowe.klucz, userId: nowe.userId, suma, ...nowe.klient })
      .onConflictDoNothing({ target: zamowienie.klucz })
      .returning({ numer: zamowienie.numer });
    if (!wstawione) {
      // To samo zamówienie zapisało się w międzyczasie, np. po podwójnym kliknięciu.
      const [drugie] = await tx
        .select({ id: zamowienie.id })
        .from(zamowienie)
        .where(eq(zamowienie.klucz, nowe.klucz));
      return { id: drugie.id, emailId: null };
    }

    await tx.insert(pozycjaZamowienia).values(pozycje.map((p) => ({ ...p, zamowienieId: id })));
    for (const p of pozycje) {
      const projektId = idProjektu(p.slug);
      if (!projektId) continue;
      // Baza kopiuje grafiki sama, więc duże pliki nie przechodzą przez aplikację.
      await tx.insert(grafikaZamowienia).select(
        tx
          .select({
            pozycjaId: sql<string>`${p.id}::text`.as("pozycja_id"),
            id: grafika.id,
            typ: grafika.typ,
            dane: grafika.dane,
          })
          .from(grafika)
          .where(eq(grafika.projektId, projektId)),
      );
    }

    await tx.insert(email).values({
      id: emailId,
      rodzaj: "zamowienie",
      adres: nowe.klient.email,
      ...emailZamowienia({ id, numer: wstawione.numer, suma, klient: nowe.klient, pozycje }),
    });

    if (nowe.userId) {
      for (const p of pozycje) {
        await tx
          .delete(pozycjaKoszyka)
          .where(
            and(
              eq(pozycjaKoszyka.userId, nowe.userId),
              eq(pozycjaKoszyka.slug, p.slug),
              eq(pozycjaKoszyka.rozmiar, p.rozmiar),
            ),
          );
      }
    }
    return { id, emailId };
  });
}

type Wyceniona = Omit<typeof pozycjaZamowienia.$inferInsert, "zamowienieId">;

/** Dopisuje nazwy i ceny. Cudze projekty i produkty, których już nie ma, odpadają. */
async function wycen(userId: string | null, pozycje: Pozycja[]): Promise<Wyceniona[]> {
  const projektyId = pozycje.flatMap((p) => idProjektu(p.slug) ?? []);
  const db = await baza();
  const projekty =
    userId && projektyId.length > 0
      ? await db
          .select()
          .from(projekt)
          .where(and(eq(projekt.userId, userId), inArray(projekt.id, projektyId)))
      : [];

  return pozycje.flatMap(({ slug, rozmiar, ilosc }, kolejnosc): Wyceniona[] => {
    const wspolne = { id: crypto.randomUUID(), kolejnosc, slug, rozmiar, ilosc };
    const projektId = idProjektu(slug);
    if (projektId) {
      const p = projekty.find((inny) => inny.id === projektId);
      if (!p) return [];
      return [
        {
          ...wspolne,
          nazwa: p.nazwa,
          typ: opiszRodzaj(p.dane.rodzaj, p.dane.kolor),
          cena: znajdzRodzaj(p.dane.rodzaj).cena,
          projekt: p.dane,
          miniatura: p.miniatura,
        },
      ];
    }
    const produkt = znajdzProdukt(slug);
    if (!produkt) return [];
    const { nazwa, typ, cena } = produkt;
    return [{ ...wspolne, nazwa, typ, cena, projekt: null, miniatura: null }];
  });
}

const KOLUMNY_POZYCJI = {
  id: pozycjaZamowienia.id,
  zamowienieId: pozycjaZamowienia.zamowienieId,
  slug: pozycjaZamowienia.slug,
  nazwa: pozycjaZamowienia.nazwa,
  typ: pozycjaZamowienia.typ,
  rozmiar: pozycjaZamowienia.rozmiar,
  ilosc: pozycjaZamowienia.ilosc,
  cena: pozycjaZamowienia.cena,
};

/** Dla strony z podziękowaniem. Każdy, kto zna losowe id, widzi produkty, ale nie adres. */
export async function pobierzZamowienie(id: string) {
  const db = await baza();
  const [glowne] = await db
    .select({ numer: zamowienie.numer, email: zamowienie.email, suma: zamowienie.suma })
    .from(zamowienie)
    .where(eq(zamowienie.id, id));
  if (!glowne) return null;
  const pozycje = await db
    .select(KOLUMNY_POZYCJI)
    .from(pozycjaZamowienia)
    .where(eq(pozycjaZamowienia.zamowienieId, id))
    .orderBy(asc(pozycjaZamowienia.kolejnosc));
  return { ...glowne, pozycje };
}

export type PozycjaZamowienia = NonNullable<
  Awaited<ReturnType<typeof pobierzZamowienie>>
>["pozycje"][number];

export async function miniaturaZamowienia(zamowienieId: string, pozycjaId: string) {
  const db = await baza();
  const [wynik] = await db
    .select({ dane: pozycjaZamowienia.miniatura })
    .from(pozycjaZamowienia)
    .where(
      and(eq(pozycjaZamowienia.id, pozycjaId), eq(pozycjaZamowienia.zamowienieId, zamowienieId)),
    );
  return wynik?.dane ?? null;
}

/* Tylko dla panelu. Kto może tu zajrzeć, sprawdza src/konto/admin.ts. */

export async function listaZamowien() {
  const db = await baza();
  const lista = await db.select().from(zamowienie).orderBy(desc(zamowienie.numer)).limit(100);
  if (lista.length === 0) return [];
  const id = lista.map((z) => z.id);
  const pozycje = await db
    .select(KOLUMNY_POZYCJI)
    .from(pozycjaZamowienia)
    .where(inArray(pozycjaZamowienia.zamowienieId, id))
    .orderBy(asc(pozycjaZamowienia.kolejnosc));
  const grafiki = await db
    .select({ id: grafikaZamowienia.id, pozycjaId: grafikaZamowienia.pozycjaId })
    .from(grafikaZamowienia)
    .innerJoin(pozycjaZamowienia, eq(pozycjaZamowienia.id, grafikaZamowienia.pozycjaId))
    .where(inArray(pozycjaZamowienia.zamowienieId, id));
  return lista.map((z) => ({
    ...z,
    pozycje: pozycje
      .filter((p) => p.zamowienieId === z.id)
      .map((p) => ({ ...p, grafiki: grafiki.filter((g) => g.pozycjaId === p.id) })),
  }));
}

export async function zmienStatus(id: string, status: StatusZamowienia) {
  const db = await baza();
  const zmienione = await db
    .update(zamowienie)
    .set({ status })
    .where(eq(zamowienie.id, id))
    .returning({ id: zamowienie.id });
  return zmienione.length > 0;
}

export async function grafikaZZamowienia(pozycjaId: string, id: string) {
  const db = await baza();
  const [wynik] = await db
    .select({ typ: grafikaZamowienia.typ, dane: grafikaZamowienia.dane })
    .from(grafikaZamowienia)
    .where(and(eq(grafikaZamowienia.pozycjaId, pozycjaId), eq(grafikaZamowienia.id, id)));
  return wynik ?? null;
}
