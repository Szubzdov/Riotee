import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Katalog } from "@/components/Katalog";
import { kategorie, znajdzKategorie } from "@/data/produkty";

// Next.js zbuduje z tej listy gotową stronę dla każdej kategorii.
export function generateStaticParams() {
  return kategorie.map(({ slug }) => ({ kategoria: slug }));
}

// Strona pojawia się od razu w całości, bez ekranu ładowania.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/katalog/[kategoria]">): Promise<Metadata> {
  const kategoria = znajdzKategorie((await params).kategoria);
  return { title: kategoria ? `${kategoria.nazwa} | Riotee` : "Nie ma takiej strony | Riotee" };
}

export default async function StronaKategorii({ params }: PageProps<"/katalog/[kategoria]">) {
  const kategoria = znajdzKategorie((await params).kategoria);
  if (!kategoria) notFound();
  return <Katalog kategoria={kategoria.slug} />;
}
