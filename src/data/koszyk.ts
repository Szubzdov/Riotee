import type { StaticImageData } from "next/image";
import { useSyncExternalStore } from "react";
import {
  NAJWIECEJ_SZTUK,
  idProjektu,
  oczysc,
  slugProjektu,
  taSama,
  type OpisProjektu,
  type Pozycja,
} from "./pozycja";
import { znajdzProdukt } from "./produkty";
import { opiszRodzaj, znajdzRodzaj } from "./projekt";

/*
 * Koszyk w przeglądarce. Gość ma go w localStorage, a zalogowana osoba w bazie na serwerze.
 * Po zalogowaniu koszyk gościa dołącza do koszyka na koncie.
 */

/** To, co koszyk pokazuje: gotowy produkt albo własny projekt klienta. */
export type Towar = {
  nazwa: string;
  typ: string;
  cena: number;
  /** Zdjęcie ze sklepu albo adres podglądu projektu. */
  foto: StaticImageData | string;
  /** Strona, na którą prowadzi nazwa. */
  adres: string;
};

export type PozycjaZTowarem = { pozycja: Pozycja; towar: Towar };

type Stan = {
  pozycje: Pozycja[];
  /** false, dopóki nie wiemy, czy ktoś jest zalogowany i co ma na koncie. */
  wczytany: boolean;
  /** Czy koszyk jest zapisany na koncie. */
  naKoncie: boolean;
  blad: string | null;
};

const KLUCZ = "riotee-koszyk";
const NA_SERWERZE: Stan = { pozycje: [], wczytany: false, naKoncie: false, blad: null };

let stan: Stan | null = null;
const sluchacze = new Set<() => void>();

function odczytajStan(): Stan {
  stan ??= { ...NA_SERWERZE, pozycje: odczytajGoscia() };
  return stan;
}

function zmienStan(zmiany: Partial<Stan>) {
  stan = { ...odczytajStan(), ...zmiany };
  sluchacze.forEach((powiadom) => powiadom());
}

function subskrybuj(powiadom: () => void) {
  sluchacze.add(powiadom);
  return () => {
    sluchacze.delete(powiadom);
  };
}

/* Koszyk gościa */

function odczytajGoscia(): Pozycja[] {
  try {
    return oczysc(JSON.parse(localStorage.getItem(KLUCZ) ?? "[]"));
  } catch {
    return [];
  }
}

function zapiszGoscia(pozycje: Pozycja[]) {
  try {
    if (pozycje.length === 0) localStorage.removeItem(KLUCZ);
    else localStorage.setItem(KLUCZ, JSON.stringify(pozycje));
  } catch {
    // Przeglądarka może blokować zapis. Koszyk działa wtedy do zamknięcia karty.
  }
}

/* Koszyk na koncie */

// Kto jest teraz zalogowany. Odpowiedź serwera dla poprzedniej osoby trzeba zignorować.
let osobaId: string | null = null;
// Zmiany idą na serwer po kolei, żeby starsza ilość nie nadpisała nowszej.
let kolejka: Promise<void> = Promise.resolve();
let wKolejce = 0;

const NIE_ZAPISANO = "Nie udało się zapisać zmiany w koszyku. Spróbuj jeszcze raz.";
const NIE_WCZYTANO =
  "Nie udało się wczytać koszyka z konta. Odśwież stronę, żeby spróbować jeszcze raz.";

async function wyslij(metoda: "GET" | "POST" | "PUT" | "DELETE", dane?: unknown) {
  const odpowiedz = await fetch("/api/koszyk", {
    method: metoda,
    headers: dane ? { "Content-Type": "application/json" } : undefined,
    body: dane ? JSON.stringify(dane) : undefined,
    // Zmiana ma dojść na serwer, nawet gdy klient od razu zamknie kartę.
    keepalive: metoda === "PUT" || metoda === "DELETE",
  });
  if (!odpowiedz.ok) throw new Error(`Koszyk: ${odpowiedz.status}`);
  return odpowiedz;
}

/** Wywoływane, gdy wiadomo, kto jest zalogowany. null oznacza gościa. */
export async function ustawOsobe(id: string | null) {
  osobaId = id;
  if (!id) {
    zmienStan({ pozycje: odczytajGoscia(), wczytany: true, naKoncie: false, blad: null });
    return;
  }

  zmienStan({ wczytany: false, naKoncie: false, blad: null });
  try {
    let gosc: Pozycja[];
    let zKonta: Pozycja[];
    do {
      gosc = odczytajGoscia();
      zKonta = oczysc(await (await wyslij("POST", gosc)).json());
      if (osobaId !== id) return;
      // Klient mógł coś dodać w trakcie. Wtedy dołączamy jeszcze raz.
    } while (JSON.stringify(odczytajGoscia()) !== JSON.stringify(gosc));
    zapiszGoscia([]);
    zmienStan({ pozycje: zKonta, wczytany: true, naKoncie: true });
  } catch {
    // Koszyk gościa zostaje w przeglądarce i dołączy przy następnym wczytaniu strony.
    if (osobaId === id) zmienStan({ wczytany: true, blad: NIE_WCZYTANO });
  }
}

/** Pobiera koszyk z konta jeszcze raz, bo mógł się zmienić na innym urządzeniu. */
export async function odswiezZKonta() {
  const id = osobaId;
  if (!id || !odczytajStan().naKoncie || wKolejce > 0) return;
  try {
    const pozycje = oczysc(await (await wyslij("GET")).json());
    // W międzyczasie klient mógł coś zmienić albo się wylogować.
    if (osobaId === id && wKolejce === 0) zmienStan({ pozycje });
  } catch {
    // Zostaje to, co widać. Następna próba będzie przy powrocie na stronę.
  }
}

/** Pilnuje zmian z innych kart i urządzeń. Zwraca funkcję, która to wyłącza. */
export function sledzZmiany() {
  function zInnejKarty(e: StorageEvent) {
    if (e.key !== KLUCZ && e.key !== null) return;
    if (!odczytajStan().naKoncie) zmienStan({ pozycje: odczytajGoscia() });
  }
  function poPowrocie() {
    if (document.visibilityState === "visible") odswiezZKonta();
  }
  window.addEventListener("storage", zInnejKarty);
  window.addEventListener("focus", poPowrocie);
  document.addEventListener("visibilitychange", poPowrocie);
  return () => {
    window.removeEventListener("storage", zInnejKarty);
    window.removeEventListener("focus", poPowrocie);
    document.removeEventListener("visibilitychange", poPowrocie);
  };
}

/** Pokazuje zmianę od razu, a potem ją zapisuje: u gościa w przeglądarce, na koncie w bazie. */
function zapisz(pozycje: Pozycja[], zmiana: () => Promise<unknown>) {
  zmienStan({ pozycje, blad: null });
  if (!odczytajStan().naKoncie) {
    zapiszGoscia(pozycje);
    return;
  }
  const id = osobaId;
  wKolejce++;
  kolejka = kolejka.then(async () => {
    let udane = true;
    try {
      if (osobaId === id) await zmiana();
    } catch {
      udane = false;
    }
    wKolejce--;
    if (udane || osobaId !== id) return;
    zmienStan({ blad: NIE_ZAPISANO });
    // Pokazujemy to, co naprawdę jest na koncie.
    await odswiezZKonta();
  });
}

/* Zmiany w koszyku */

/** Ten sam produkt w tym samym rozmiarze zwiększa ilość, zamiast tworzyć drugą pozycję. */
export function dodajDoKoszyka(slug: string, rozmiar: string, projekt?: OpisProjektu) {
  const { pozycje } = odczytajStan();
  const obecna = pozycje.find((p) => taSama(p, { slug, rozmiar }));
  if (obecna) {
    zmienIlosc(obecna, obecna.ilosc + 1);
    return;
  }
  const nowa: Pozycja = { slug, rozmiar, ilosc: 1, ...(projekt && { projekt }) };
  // Nowa pozycja idzie na początek, żeby było ją widać zaraz po otwarciu panelu.
  zapisz([nowa, ...pozycje], () => wyslij("PUT", nowa));
}

/** Dodaje projekt zapisany na koncie. */
export function dodajProjektDoKoszyka(id: string, rozmiar: string, opis: OpisProjektu) {
  dodajDoKoszyka(slugProjektu(id), rozmiar, opis);
}

export function zmienIlosc(pozycja: Pozycja, ilosc: number) {
  const nowa = { ...pozycja, ilosc: Math.min(Math.max(ilosc, 1), NAJWIECEJ_SZTUK) };
  zapisz(
    odczytajStan().pozycje.map((p) => (taSama(p, pozycja) ? nowa : p)),
    () => wyslij("PUT", nowa),
  );
}

export function usunZKoszyka(pozycja: Pozycja) {
  zapisz(
    odczytajStan().pozycje.filter((p) => !taSama(p, pozycja)),
    () => wyslij("DELETE", pozycja),
  );
}

/** Przed zamówieniem: czeka, aż ostatnie zmiany w koszyku dojdą na serwer. */
export const poczekajNaZapis = () => kolejka;

/** Po zamówieniu. Z konta usunął już te produkty serwer, więc niczego nie wysyłamy. */
export function oproznijPoZamowieniu() {
  if (!odczytajStan().naKoncie) zapiszGoscia([]);
  zmienStan({ pozycje: [], blad: null });
}

function znajdzTowar({ slug, projekt }: Pozycja): Towar | null {
  const id = idProjektu(slug);
  if (id) {
    if (!projekt) return null;
    return {
      nazwa: projekt.nazwa,
      typ: opiszRodzaj(projekt.rodzaj, projekt.kolor),
      cena: znajdzRodzaj(projekt.rodzaj).cena,
      foto: `/api/projekty/${id}/miniatura?v=${projekt.wersja}`,
      adres: `/edytor?projekt=${id}`,
    };
  }
  const produkt = znajdzProdukt(slug);
  return produkt ? { ...produkt, adres: `/produkt/${slug}` } : null;
}

/** Aktualny koszyk razem z danymi towarów. */
export function useKoszyk() {
  const { pozycje, ...reszta } = useSyncExternalStore(subskrybuj, odczytajStan, () => NA_SERWERZE);
  const lista: PozycjaZTowarem[] = pozycje.flatMap((pozycja) => {
    const towar = znajdzTowar(pozycja);
    return towar ? [{ pozycja, towar }] : [];
  });
  return {
    ...reszta,
    lista,
    sztuk: lista.reduce((suma, { pozycja }) => suma + pozycja.ilosc, 0),
    suma: lista.reduce((suma, { pozycja, towar }) => suma + pozycja.ilosc * towar.cena, 0),
  };
}
