import Link from "next/link";
import { kategorie, produkty, znajdzKategorie, type Kategoria } from "@/data/produkty";
import { Produkty } from "./Produkty";

/** Lista produktów z filtrem. Bez kategorii pokazuje wszystko. */
export function Katalog({ kategoria }: { kategoria?: Kategoria }) {
  const lista = kategoria ? produkty.filter((p) => p.kategoria === kategoria) : produkty;
  const filtry = [
    { href: "/katalog", nazwa: "Wszystko", wybrany: !kategoria },
    ...kategorie.map(({ slug, nazwa }) => ({
      href: `/katalog/${slug}`,
      nazwa,
      wybrany: slug === kategoria,
    })),
  ];

  return (
    <main className="mx-auto max-w-[90rem] px-5 pt-28 pb-16 md:px-10 md:pt-40 md:pb-28">
      <h1 className="font-naglowek text-4xl leading-tight font-bold md:text-6xl">
        {kategoria ? znajdzKategorie(kategoria)?.nazwa : "Cała kolekcja"}
      </h1>

      {/* Każdy filtr to osobny adres, więc można go wysłać komuś albo cofnąć w przeglądarce. */}
      <nav aria-label="Kategorie" className="mt-6 mb-8 md:mt-8 md:mb-12">
        <ul className="flex flex-wrap gap-2 md:gap-3">
          {filtry.map(({ href, nazwa, wybrany }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={wybrany ? "page" : undefined}
                className="flex h-12 items-center rounded-lg border-2 border-ramka px-3.5 font-bold hover:border-biel aria-[current=page]:border-limonka aria-[current=page]:text-limonka md:px-5"
              >
                {nazwa}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Produkty
        lista={lista}
        duze={Boolean(kategoria)}
        wyroznione={kategoria ? [] : ["zygzak", "start"]}
      />
    </main>
  );
}
