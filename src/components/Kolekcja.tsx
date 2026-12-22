import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { Kategoria } from "@/data/produkty";
import buty from "@/foto/buty.jpg";
import czapki from "@/foto/czapki.jpg";
import dresy from "@/foto/dresy.jpg";
import koszulki from "@/foto/koszulki.jpg";
import spodenki from "@/foto/spodenki.jpg";

type Kafelek = {
  /** Końcówka adresu, np. /katalog/dresy. */
  slug: Kategoria;
  nazwa: string;
  foto: StaticImageData;
  opis: string;
  /** Miejsce kafelka w siatce. */
  uklad: string;
  /** Punkt zdjęcia, który zawsze ma być widoczny. */
  kadr: string;
  jasne?: boolean;
  sizes: string;
};

const KATEGORIE: Kafelek[] = [
  {
    slug: "dresy",
    nazwa: "Dresy",
    foto: dresy,
    opis: "Dziewczyna w czarnej bluzie dresowej i jasnych spodniach na moście nocą",
    uklad: "col-span-2 aspect-[4/3] md:col-span-8 md:aspect-auto md:h-[min(46vw,42rem)]",
    kadr: "object-[38%_60%]",
    sizes: "(min-width: 768px) 66vw, 100vw",
  },
  {
    slug: "koszulki",
    nazwa: "Koszulki",
    foto: koszulki,
    opis: "Chłopak w czarnej koszulce z limonkowym zygzakiem",
    uklad: "aspect-[3/4] md:col-span-4 md:aspect-auto md:h-[min(46vw,42rem)]",
    kadr: "object-[50%_70%]",
    sizes: "(min-width: 768px) 34vw, 50vw",
  },
  {
    slug: "czapki",
    nazwa: "Czapki",
    foto: czapki,
    opis: "Profil chłopaka w czarnej czapce z daszkiem",
    uklad: "aspect-[3/4] md:col-span-3 md:aspect-auto md:h-[min(34vw,31rem)]",
    kadr: "object-[50%_25%]",
    jasne: true,
    sizes: "(min-width: 768px) 25vw, 50vw",
  },
  {
    slug: "buty",
    nazwa: "Buty",
    foto: buty,
    opis: "Sportowe buty na asfalcie w niebieskim świetle",
    uklad: "col-span-2 aspect-[4/3] md:col-span-5 md:aspect-auto md:h-[min(34vw,31rem)]",
    kadr: "object-[45%_40%]",
    sizes: "(min-width: 768px) 42vw, 100vw",
  },
  {
    slug: "spodenki",
    nazwa: "Spodenki",
    foto: spodenki,
    opis: "Chłopak w szarych dresowych spodenkach i białej koszulce",
    uklad: "col-span-2 aspect-[4/3] md:col-span-4 md:aspect-auto md:h-[min(34vw,31rem)]",
    kadr: "object-[45%_90%]",
    sizes: "(min-width: 768px) 33vw, 100vw",
  },
];

export function Kolekcja() {
  return (
    <section
      id="kolekcja"
      className="mx-auto max-w-[90rem] scroll-mt-6 px-5 pt-16 md:px-10 md:pt-28"
    >
      <h2 className="font-naglowek text-3xl leading-tight font-bold md:text-5xl">
        Od czapki po buty
      </h2>
      <p className="mt-3 max-w-xl text-lg">
        Pięć kategorii, jeden styl. Wybierz, od czego zaczynasz.
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-3 md:mt-12 md:grid-cols-12 md:gap-5">
        {KATEGORIE.map(({ slug, nazwa, foto, opis, uklad, kadr, jasne, sizes }) => (
          <li
            key={slug}
            className={`relative overflow-hidden rounded-lg shadow-wysoki ${uklad}`}
          >
            <Image
              src={foto}
              alt={opis}
              fill
              sizes={sizes}
              placeholder="blur"
              className={`object-cover ${kadr}`}
            />
            {!jasne && (
              <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent to-45%" />
            )}
            <h3
              className={`absolute inset-0 font-naglowek text-lg font-bold md:text-3xl ${
                jasne ? "text-tlo" : ""
              }`}
            >
              {/* Link wypełnia cały kafelek, więc zdjęcie też jest klikalne. */}
              <Link
                href={`/katalog/${slug}`}
                className={`flex size-full px-4 py-3 decoration-3 underline-offset-6 hover:underline focus-visible:-outline-offset-6 focus-visible:outline-current md:px-6 md:py-5 ${
                  jasne ? "items-start" : "items-end"
                }`}
              >
                {nazwa}
              </Link>
            </h3>
          </li>
        ))}
      </ul>
    </section>
  );
}
