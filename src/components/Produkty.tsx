import Image from "next/image";
import Link from "next/link";
import { pokazCene, type Produkt } from "@/data/produkty";

/** Siatka produktów. Wyróżnione zajmują na komputerze cztery pola zamiast jednego. */
export function Produkty({
  lista,
  wyroznione = [],
  duze = false,
  naglowek: Naglowek = "h2",
}: {
  lista: Produkt[];
  wyroznione?: string[];
  /** Krótka lista, np. jedna kategoria: mniej kolumn, większe zdjęcia. */
  duze?: boolean;
  naglowek?: "h2" | "h3";
}) {
  return (
    <ul
      className={`grid grid-flow-dense gap-x-3 gap-y-8 md:gap-x-5 md:gap-y-10 ${
        duze ? "md:grid-cols-2" : "grid-cols-2 md:grid-cols-4"
      }`}
    >
      {lista.map((produkt, i) => {
        const duzy = wyroznione.includes(produkt.slug);
        // Drugi wyróżniony staje po prawej, żeby siatka nie była symetryczna.
        const uklad = duzy
          ? `col-span-2 md:row-span-2 ${produkt.slug === wyroznione[1] ? "md:col-start-3" : ""}`
          : "";
        return (
          <li key={produkt.slug} className={`group relative flex flex-col ${uklad}`}>
            <div
              className={`relative aspect-[4/5] overflow-hidden rounded-lg bg-panel shadow-sredni ${
                duzy ? "md:aspect-auto md:flex-1" : ""
              }`}
            >
              <Image
                src={produkt.foto}
                alt={produkt.alt}
                fill
                sizes={duzy || duze ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                placeholder="blur"
                loading={i < 2 ? "eager" : "lazy"}
                className="object-cover"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3">
              <Naglowek className="font-naglowek font-bold md:text-lg">
                {/* after:inset-0 rozciąga link na cały kafelek, razem ze zdjęciem. */}
                <Link
                  href={`/produkt/${produkt.slug}`}
                  className="group-hover:text-limonka after:absolute after:inset-0"
                >
                  {produkt.nazwa}
                </Link>
              </Naglowek>
              <p className="font-bold">{pokazCene(produkt.cena)}</p>
            </div>
            <p className="text-sm text-szary">{produkt.typ}</p>
          </li>
        );
      })}
    </ul>
  );
}
