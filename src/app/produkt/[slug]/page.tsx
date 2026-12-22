import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Produkty } from "@/components/Produkty";
import { WyborRozmiaru } from "@/components/WyborRozmiaru";
import {
  CENA_WLASNEJ_KOSZULKI,
  podobneProdukty,
  pokazCene,
  produkty,
  rozmiaryProduktu,
  znajdzKategorie,
  znajdzProdukt,
} from "@/data/produkty";

// Next.js zbuduje z tej listy gotową stronę dla każdego produktu.
export function generateStaticParams() {
  return produkty.map(({ slug }) => ({ slug }));
}

// Strona pojawia się od razu w całości, bez ekranu ładowania.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/produkt/[slug]">): Promise<Metadata> {
  const produkt = znajdzProdukt((await params).slug);
  if (!produkt) return { title: "Nie ma takiej strony | Riotee" };
  return { title: `${produkt.nazwa} | Riotee`, description: produkt.opis };
}

export default async function StronaProduktu({ params }: PageProps<"/produkt/[slug]">) {
  const produkt = znajdzProdukt((await params).slug);
  if (!produkt) notFound();
  const kategoria = znajdzKategorie(produkt.kategoria);

  return (
    <main className="mx-auto max-w-[90rem] pt-24 pb-16 md:px-10 md:pt-36 md:pb-28">
      <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden bg-panel md:rounded-lg md:shadow-wysoki">
          <Image
            src={produkt.foto}
            alt={produkt.alt}
            fill
            sizes="(min-width: 768px) 55vw, 100vw"
            placeholder="blur"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        </div>

        <div className="px-5 md:sticky md:top-10 md:self-start md:px-0 md:pt-6">
          <Link
            href={`/katalog/${produkt.kategoria}`}
            className="inline-block py-2 font-bold underline decoration-2 underline-offset-4 hover:text-limonka"
          >
            {kategoria?.nazwa}
          </Link>
          <h1 className="mt-1 font-naglowek text-4xl leading-tight font-bold lg:text-6xl lg:leading-tight">
            {produkt.nazwa}
          </h1>
          <p className="mt-1 text-lg text-szary">{produkt.typ}</p>
          <p className="mt-4 font-naglowek text-2xl font-bold">{pokazCene(produkt.cena)}</p>
          <p className="mt-6 max-w-md text-lg text-pretty">{produkt.opis}</p>

          {/* key: po przejściu do innego produktu wybór rozmiaru zaczyna się od nowa. */}
          <WyborRozmiaru
            key={produkt.slug}
            slug={produkt.slug}
            rozmiary={rozmiaryProduktu(produkt)}
          />

          {produkt.kategoria === "koszulki" && (
            <p className="mt-8 border-t-2 border-linia pt-6">
              Wolisz własny napis?{" "}
              <Link
                href="/edytor"
                className="font-bold underline decoration-2 underline-offset-4 hover:text-limonka"
              >
                Zaprojektuj koszulkę
              </Link>{" "}
              za {pokazCene(CENA_WLASNEJ_KOSZULKI)}.
            </p>
          )}
        </div>
      </div>

      <section aria-labelledby="podobne" className="mt-16 px-5 md:mt-28 md:px-0">
        <h2 id="podobne" className="mb-6 font-naglowek text-2xl font-bold md:mb-10 md:text-4xl">
          Zobacz też
        </h2>
        <Produkty lista={podobneProdukty(produkt)} naglowek="h3" />
      </section>
    </main>
  );
}
