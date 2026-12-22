import "server-only";
import { and, count, desc, eq } from "drizzle-orm";
import {
  NAJDLUZSZA_NAZWA,
  NAJWIEKSZA_GRAFIKA,
  sprawdzProjekt,
  type Projekt,
} from "@/data/projekt";
import { baza } from ".";
import { grafika, projekt } from "./schemat";

/* Każda funkcja bierze id zalogowanej osoby i szuka tylko wśród jej projektów. */

const NAJWIECEJ_PROJEKTOW = 50;
const NAJWIEKSZA_MINIATURA = 300 * 1024;

type Zapis = {
  nazwa: string;
  dane: Projekt;
  miniatura: Uint8Array;
  grafiki: { id: string; typ: string; dane: Uint8Array }[];
};

/** Czyta i sprawdza formularz z edytora. Zwraca komunikat, gdy coś się nie zgadza. */
export async function odczytajZapis(formularz: FormData): Promise<Zapis | string> {
  let dane: Projekt | null = null;
  try {
    dane = sprawdzProjekt(JSON.parse(String(formularz.get("dane"))));
  } catch {
    // Zepsuty JSON traktujemy tak samo jak zły projekt.
  }
  if (!dane) return "Ten projekt jest uszkodzony i nie da się go zapisać.";
  if (!dane.rozmiar) return "Wybierz rozmiar.";
  if (dane.elementy.length === 0) return "Dodaj napis, wzór albo grafikę.";

  const miniatura = await odczytajObraz(formularz.get("miniatura"), NAJWIEKSZA_MINIATURA);
  if (miniatura?.typ !== "image/jpeg") return "Nie udało się przygotować podglądu projektu.";

  const grafiki: Zapis["grafiki"] = [];
  for (const { id, typ } of dane.elementy) {
    if (typ !== "grafika") continue;
    const obraz = await odczytajObraz(formularz.get(`grafika-${id}`), NAJWIEKSZA_GRAFIKA);
    if (!obraz) return "Jedna z grafik się nie wczytała. Usuń ją i wgraj jeszcze raz.";
    grafiki.push({ id, ...obraz });
  }

  const nazwa = String(formularz.get("nazwa") ?? "").trim().slice(0, NAJDLUZSZA_NAZWA);
  return { nazwa: nazwa || "Mój projekt", dane, miniatura: miniatura.dane, grafiki };
}

/** Typ poznajemy po pierwszych bajtach, bo nazwę i typ pliku można podać dowolnie. */
async function odczytajObraz(plik: FormDataEntryValue | null, limit: number) {
  if (!(plik instanceof File) || plik.size === 0 || plik.size > limit) return null;
  const dane = new Uint8Array(await plik.arrayBuffer());
  const poczatek = Buffer.from(dane.subarray(0, 12)).toString("latin1");
  if (poczatek.startsWith("\x89PNG\r\n\x1a\n")) return { typ: "image/png", dane };
  if (poczatek.startsWith("\xff\xd8\xff")) return { typ: "image/jpeg", dane };
  if (poczatek.startsWith("RIFF") && poczatek.endsWith("WEBP")) return { typ: "image/webp", dane };
  return null;
}

export async function listaProjektow(userId: string) {
  const db = await baza();
  return db
    .select({
      id: projekt.id,
      nazwa: projekt.nazwa,
      dane: projekt.dane,
      zmieniono: projekt.zmieniono,
    })
    .from(projekt)
    .where(eq(projekt.userId, userId))
    .orderBy(desc(projekt.zmieniono));
}

export async function pobierzProjekt(userId: string, id: string) {
  const db = await baza();
  const [wynik] = await db
    .select({ id: projekt.id, nazwa: projekt.nazwa, dane: projekt.dane })
    .from(projekt)
    .where(moj(userId, id));
  return wynik ?? null;
}

export async function pobierzMiniature(userId: string, id: string) {
  const db = await baza();
  const [wynik] = await db
    .select({ dane: projekt.miniatura })
    .from(projekt)
    .where(moj(userId, id));
  return wynik?.dane ?? null;
}

export async function pobierzGrafike(userId: string, id: string) {
  const db = await baza();
  const [wynik] = await db
    .select({ typ: grafika.typ, dane: grafika.dane })
    .from(grafika)
    .innerJoin(projekt, eq(projekt.id, grafika.projektId))
    .where(and(eq(grafika.id, id), eq(projekt.userId, userId)));
  return wynik ?? null;
}

/** Zwraca nowy projekt albo null, gdy konto ma już komplet. */
export async function dodajProjekt(userId: string, zapis: Zapis) {
  const db = await baza();
  const [{ ile }] = await db
    .select({ ile: count() })
    .from(projekt)
    .where(eq(projekt.userId, userId));
  if (ile >= NAJWIECEJ_PROJEKTOW) return null;

  const id = crypto.randomUUID();
  const zmieniono = new Date();
  const { grafiki, ...reszta } = zapis;
  // Transakcja: albo zapisze się wszystko, albo nic.
  await db.transaction(async (tx) => {
    await tx.insert(projekt).values({ id, userId, ...reszta, zmieniono });
    await wstawGrafiki(tx, id, grafiki);
  });
  return { id, zmieniono };
}

/** Zwraca null, gdy ta osoba nie ma takiego projektu. */
export async function zmienProjekt(userId: string, id: string, zapis: Zapis) {
  const db = await baza();
  const zmieniono = new Date();
  const { grafiki, ...reszta } = zapis;
  return db.transaction(async (tx) => {
    const zmienione = await tx
      .update(projekt)
      .set({ ...reszta, zmieniono })
      .where(moj(userId, id))
      .returning({ id: projekt.id });
    if (zmienione.length === 0) return null;
    await tx.delete(grafika).where(eq(grafika.projektId, id));
    await wstawGrafiki(tx, id, grafiki);
    return { id, zmieniono };
  });
}

export async function usunProjekt(userId: string, id: string) {
  const db = await baza();
  const usuniete = await db
    .delete(projekt)
    .where(moj(userId, id))
    .returning({ id: projekt.id });
  return usuniete.length > 0;
}

const moj = (userId: string, id: string) => and(eq(projekt.id, id), eq(projekt.userId, userId));

type Transakcja = Parameters<Parameters<Awaited<ReturnType<typeof baza>>["transaction"]>[0]>[0];

async function wstawGrafiki(tx: Transakcja, projektId: string, grafiki: Zapis["grafiki"]) {
  if (grafiki.length === 0) return;
  await tx
    .insert(grafika)
    .values(grafiki.map((g) => ({ ...g, projektId, bajty: g.dane.byteLength })));
}
