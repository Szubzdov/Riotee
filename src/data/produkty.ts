import type { StaticImageData } from "next/image";
import boisko from "@/foto/produkty/boisko.jpg";
import daszek from "@/foto/produkty/daszek.jpg";
import glosno from "@/foto/produkty/glosno.jpg";
import luz from "@/foto/produkty/luz.jpg";
import nocnyDol from "@/foto/produkty/nocny-dol.jpg";
import nocny from "@/foto/produkty/nocny.jpg";
import startNoc from "@/foto/produkty/start-noc.jpg";
import start from "@/foto/produkty/start.jpg";
import zimowa from "@/foto/produkty/zimowa.jpg";
import zygzak from "@/foto/produkty/zygzak.jpg";

const UBRANIA = ["XS", "S", "M", "L", "XL", "XXL"];
const BUTY = ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46"];
const CZAPKI = ["Uniwersalny"];

// Slug to końcówka adresu, np. /katalog/koszulki.
export const kategorie = [
  { slug: "koszulki", nazwa: "Koszulki", rozmiary: UBRANIA },
  { slug: "dresy", nazwa: "Dresy", rozmiary: UBRANIA },
  { slug: "spodenki", nazwa: "Spodenki", rozmiary: UBRANIA },
  { slug: "czapki", nazwa: "Czapki", rozmiary: CZAPKI },
  { slug: "buty", nazwa: "Buty", rozmiary: BUTY },
] as const;

export type Kategoria = (typeof kategorie)[number]["slug"];

export type Produkt = {
  slug: string;
  nazwa: string;
  kategoria: Kategoria;
  /** Krótko: co to jest i w jakim kolorze. */
  typ: string;
  opis: string;
  /** Cena w groszach, bo ułamki w JavaScripcie bywają niedokładne. Na razie ceny robocze. */
  cena: number;
  foto: StaticImageData;
  /** Co widać na zdjęciu. Czytają to czytniki ekranu. */
  alt: string;
};

// Kolejność na liście to kolejność w katalogu.
export const produkty: Produkt[] = [
  {
    slug: "zygzak",
    nazwa: "Zygzak",
    kategoria: "koszulki",
    typ: "Koszulka, czarna",
    opis: "Luźna czarna koszulka z limonkowym zygzakiem na środku. Nasz znak, bez dopisków.",
    cena: 9900,
    foto: zygzak,
    alt: "Chłopak w luźnej czarnej koszulce z limonkowym zygzakiem",
  },
  {
    slug: "glosno",
    nazwa: "Głośno",
    kategoria: "koszulki",
    typ: "Koszulka, kremowa",
    opis: "Kremowa koszulka z napisem „Zrób to głośno.” Luźny krój, czarny nadruk na piersi.",
    cena: 10900,
    foto: glosno,
    alt: "Dziewczyna w kremowej koszulce z czarnym napisem „Zrób to głośno.”",
  },
  {
    slug: "nocny",
    nazwa: "Nocny",
    kategoria: "dresy",
    typ: "Bluza z kapturem, czarna",
    opis: "Czarna bluza z kapturem i dużą kieszenią z przodu. Gładka, bez nadruku. Razem z Nocnym dołem tworzy cały dres.",
    cena: 21900,
    foto: nocny,
    alt: "Chłopak zakłada kaptur gładkiej czarnej bluzy",
  },
  {
    slug: "daszek",
    nazwa: "Daszek",
    kategoria: "czapki",
    typ: "Czapka z daszkiem, czarna",
    opis: "Czarna czapka z płaskim daszkiem i małym zygzakiem z boku. Obwód reguluje się z tyłu.",
    cena: 8900,
    foto: daszek,
    alt: "Profil chłopaka w czarnej czapce z małym limonkowym zygzakiem z boku",
  },
  {
    slug: "zimowa",
    nazwa: "Zimowa",
    kategoria: "czapki",
    typ: "Czapka zimowa, czarna",
    opis: "Czarna czapka w prążki z wywiniętym brzegiem. Limonkowa metka to jedyny kolor.",
    cena: 7900,
    foto: zimowa,
    alt: "Czarno-biały portret chłopaka w czapce z limonkową metką",
  },
  {
    slug: "luz",
    nazwa: "Luz",
    kategoria: "spodenki",
    typ: "Spodenki, czarne",
    opis: "Czarne spodenki z szeroką gumą w pasie. Krótkie, lekkie, bez nadruku.",
    cena: 12900,
    foto: luz,
    alt: "Czarne spodenki z gumą w pasie, zbliżenie z boku",
  },
  {
    slug: "boisko",
    nazwa: "Boisko",
    kategoria: "spodenki",
    typ: "Spodenki, szare",
    opis: "Szare dresowe spodenki do kolan. Szerokie nogawki i sznurek w pasie.",
    cena: 11900,
    foto: boisko,
    alt: "Szare dresowe spodenki do kolan w ruchu",
  },
  {
    slug: "start",
    nazwa: "Start",
    kategoria: "buty",
    typ: "Buty niskie, białe",
    opis: "Białe niskie buty z siateczki, na grubej beżowej podeszwie. Długie sznurówki zawiążesz po swojemu.",
    cena: 29900,
    foto: start,
    alt: "Biały sportowy but z rozwianą sznurówką na czarnym tle",
  },
  {
    slug: "nocny-dol",
    nazwa: "Nocny dół",
    kategoria: "dresy",
    typ: "Spodnie dresowe, czarne",
    opis: "Czarne spodnie dresowe z kieszeniami po bokach. Druga połowa Nocnego.",
    cena: 18900,
    foto: nocnyDol,
    alt: "Czarne spodnie dresowe i dół czarnej bluzy, zbliżenie",
  },
  {
    slug: "start-noc",
    nazwa: "Start Noc",
    kategoria: "buty",
    typ: "Buty wysokie, czarne",
    opis: "Czarne wysokie buty na masywnej podeszwie. Sznurowane, z zamkiem z boku.",
    cena: 34900,
    foto: startNoc,
    alt: "Czarne wysokie buty na grubej podeszwie, na jasnym tle",
  },
];

/** Koszulka z własnym napisem. */
export const CENA_WLASNEJ_KOSZULKI = 12900;

export function znajdzKategorie(slug: string) {
  return kategorie.find((k) => k.slug === slug);
}

export function znajdzProdukt(slug: string) {
  return produkty.find((p) => p.slug === slug);
}

export function rozmiaryProduktu(produkt: Produkt): readonly string[] {
  return znajdzKategorie(produkt.kategoria)?.rozmiary ?? [];
}

/** Najpierw reszta tej samej kategorii, potem kolejne produkty z listy. */
export function podobneProdukty(produkt: Produkt, ile = 4) {
  const inne = produkty.filter((p) => p.slug !== produkt.slug);
  return [
    ...inne.filter((p) => p.kategoria === produkt.kategoria),
    ...inne.filter((p) => p.kategoria !== produkt.kategoria),
  ].slice(0, ile);
}

const zlotowki = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  // 99 zł zamiast 99,00 zł
  trailingZeroDisplay: "stripIfInteger",
});

export function pokazCene(cena: number) {
  return zlotowki.format(cena / 100);
}
