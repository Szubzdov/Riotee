import { CENA_WLASNEJ_KOSZULKI } from "./produkty";
import { WZORY } from "./wzory";

/** Wszystkie położenia liczymy w punktach zdjęcia ubrania, niezależnie od wielkości ekranu. */
export const SZEROKOSC = 1200;
export const WYSOKOSC = 1500;

export const STRONY = [
  { id: "przod", nazwa: "Przód" },
  { id: "tyl", nazwa: "Tył" },
] as const;

export const ROZMIARY = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export const RODZAJE = [
  {
    id: "koszulka",
    nazwa: "Koszulka",
    cena: CENA_WLASNEJ_KOSZULKI,
    /** Miejsce na ubraniu, na którym da się drukować. */
    pola: {
      przod: { x: 360, y: 430, w: 480, h: 700 },
      tyl: { x: 360, y: 340, w: 480, h: 790 },
    },
  },
  {
    id: "bluza",
    nazwa: "Bluza z kapturem",
    cena: 24900,
    pola: {
      przod: { x: 360, y: 640, w: 480, h: 500 },
      tyl: { x: 360, y: 640, w: 480, h: 500 },
    },
  },
] as const;

/** "zlewaSie" to kolory nadruku, których na tym materiale prawie nie widać. */
export const KOLORY_UBRANIA = [
  { id: "czarny", nazwa: "Czarny", probka: "#202022", nadruk: "limonka", zlewaSie: ["czarny"] },
  { id: "bialy", nazwa: "Biały", probka: "#ffffff", nadruk: "czarny", zlewaSie: ["bialy", "kremowy"] },
  { id: "kremowy", nazwa: "Kremowy", probka: "#f0e6d0", nadruk: "czarny", zlewaSie: ["bialy", "kremowy"] },
  { id: "szary", nazwa: "Szary", probka: "#98999d", nadruk: "czarny", zlewaSie: [] },
  { id: "limonka", nazwa: "Limonkowy", probka: "#d9f529", nadruk: "czarny", zlewaSie: ["limonka"] },
  { id: "granatowy", nazwa: "Granatowy", probka: "#202d55", nadruk: "limonka", zlewaSie: ["czarny"] },
] as const;

export const KOLORY_NADRUKU = [
  { id: "limonka", nazwa: "Limonkowy", hex: "#d9f529" },
  { id: "czarny", nazwa: "Czarny", hex: "#202022" },
  { id: "bialy", nazwa: "Biały", hex: "#ffffff" },
  { id: "kremowy", nazwa: "Kremowy", hex: "#f5f1e8" },
  { id: "koralowy", nazwa: "Koralowy", hex: "#ff6a5a" },
  { id: "niebieski", nazwa: "Niebieski", hex: "#4f7cff" },
] as const;

export const FONTY = [
  { id: "unbounded", nazwa: "Szeroki", zmienna: "--font-unbounded", grubosc: "700" },
  { id: "anton", nazwa: "Wysoki", zmienna: "--font-anton", grubosc: "400" },
  { id: "manrope", nazwa: "Prosty", zmienna: "--font-manrope", grubosc: "700" },
] as const;

export type Strona = (typeof STRONY)[number]["id"];
export type Rodzaj = (typeof RODZAJE)[number]["id"];
export type KolorUbrania = (typeof KOLORY_UBRANIA)[number]["id"];
export type KolorNadruku = (typeof KOLORY_NADRUKU)[number]["id"];
export type Font = (typeof FONTY)[number]["id"];
export type Rozmiar = (typeof ROZMIARY)[number];

type Polozenie = {
  id: string;
  strona: Strona;
  /** Środek elementu. */
  x: number;
  y: number;
  skala: number;
  /** W stopniach. */
  obrot: number;
};

export type Element = Polozenie &
  (
    | { typ: "napis"; tekst: string; font: Font; kolor: KolorNadruku }
    | { typ: "wzor"; wzor: string; kolor: KolorNadruku }
    /** Sam plik leży osobno, pod tym samym id co element. */
    | { typ: "grafika"; nazwa: string }
  );

export type Projekt = {
  rodzaj: Rodzaj;
  kolor: KolorUbrania;
  rozmiar: Rozmiar | null;
  /** Kolejność od spodu do wierzchu. */
  elementy: Element[];
};

export const NAJWIECEJ_ELEMENTOW = 12;
export const NAJWIECEJ_GRAFIK = 3;
export const NAJDLUZSZY_NAPIS = 60;
export const NAJDLUZSZA_NAZWA = 40;
export const NAJWIEKSZA_GRAFIKA = 4 * 1024 * 1024;
export const NAJMNIEJSZA_SKALA = 0.1;
export const NAJWIEKSZA_SKALA = 3;

export const PUSTY_PROJEKT: Projekt = {
  rodzaj: "koszulka",
  kolor: "czarny",
  rozmiar: null,
  elementy: [],
};

function zListy<T extends { id: string }>(lista: readonly T[], id: string): T {
  return lista.find((p) => p.id === id) ?? lista[0];
}

export const znajdzRodzaj = (id: Rodzaj) => zListy(RODZAJE, id);
export const znajdzKolor = (id: KolorUbrania) => zListy(KOLORY_UBRANIA, id);
export const znajdzKolorNadruku = (id: KolorNadruku) => zListy(KOLORY_NADRUKU, id);
export const znajdzFont = (id: Font) => zListy(FONTY, id);

/** Np. "Twój projekt. Koszulka, czarny". */
export function opiszRodzaj(rodzaj: Rodzaj, kolor: KolorUbrania) {
  return `Twój projekt. ${znajdzRodzaj(rodzaj).nazwa}, ${znajdzKolor(kolor).nazwa.toLowerCase()}`;
}

/** Strona, którą pokazujemy na małym podglądzie: przód, chyba że nadruk jest tylko z tyłu. */
export function glownaStrona(elementy: Element[]): Strona {
  return elementy.length > 0 && elementy.every((e) => e.strona === "tyl") ? "tyl" : "przod";
}

export function ogranicz(liczba: number, od: number, doIlu: number) {
  return Math.min(Math.max(liczba, od), doIlu);
}

const jest = (lista: readonly { id: string }[], id: unknown) => lista.some((p) => p.id === id);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Sprawdza dane z przeglądarki i zwraca czysty projekt albo null.
 * Serwer nie może ufać temu, co dostaje: każdy może wysłać do niego dowolny tekst.
 */
export function sprawdzProjekt(dane: unknown): Projekt | null {
  const p = dane as Partial<Projekt> | null;
  if (!p || typeof p !== "object") return null;
  if (!jest(RODZAJE, p.rodzaj) || !jest(KOLORY_UBRANIA, p.kolor)) return null;
  if (p.rozmiar !== null && !ROZMIARY.includes(p.rozmiar as Rozmiar)) return null;
  if (!Array.isArray(p.elementy) || p.elementy.length > NAJWIECEJ_ELEMENTOW) return null;

  const elementy: Element[] = [];
  for (const surowy of p.elementy) {
    const e = sprawdzElement(surowy);
    if (!e || elementy.some((inny) => inny.id === e.id)) return null;
    elementy.push(e);
  }
  if (elementy.filter((e) => e.typ === "grafika").length > NAJWIECEJ_GRAFIK) return null;

  return {
    rodzaj: p.rodzaj as Rodzaj,
    kolor: p.kolor as KolorUbrania,
    rozmiar: p.rozmiar as Rozmiar | null,
    elementy,
  };
}

function sprawdzElement(e: Element | null | undefined): Element | null {
  if (!e || typeof e !== "object" || typeof e.id !== "string" || !UUID.test(e.id)) return null;
  if (![e.x, e.y, e.skala, e.obrot].every(Number.isFinite)) return null;

  const polozenie = {
    id: e.id,
    // Pierwsze projekty powstały, zanim edytor miał tył, więc wszystko jest w nich z przodu.
    strona: e.strona === "tyl" ? ("tyl" as const) : ("przod" as const),
    x: ogranicz(e.x, 0, SZEROKOSC),
    y: ogranicz(e.y, 0, WYSOKOSC),
    skala: ogranicz(e.skala, NAJMNIEJSZA_SKALA, NAJWIEKSZA_SKALA),
    obrot: e.obrot % 360,
  };

  switch (e.typ) {
    case "napis":
      if (typeof e.tekst !== "string" || e.tekst.length > NAJDLUZSZY_NAPIS) return null;
      if (!jest(FONTY, e.font) || !jest(KOLORY_NADRUKU, e.kolor)) return null;
      return { ...polozenie, typ: "napis", tekst: e.tekst, font: e.font, kolor: e.kolor };
    case "wzor":
      if (!jest(WZORY, e.wzor) || !jest(KOLORY_NADRUKU, e.kolor)) return null;
      return { ...polozenie, typ: "wzor", wzor: e.wzor, kolor: e.kolor };
    case "grafika":
      if (typeof e.nazwa !== "string") return null;
      return { ...polozenie, typ: "grafika", nazwa: e.nazwa.slice(0, 80) };
    default:
      return null;
  }
}
