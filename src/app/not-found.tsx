import Link from "next/link";

export default function NieMaStrony() {
  return (
    <main className="mx-auto max-w-[90rem] px-5 pt-32 pb-20 md:px-10 md:pt-48 md:pb-32">
      <h1 className="font-naglowek text-4xl leading-tight font-bold md:text-6xl">
        Nie ma takiej strony
      </h1>
      <p className="mt-4 mb-8 max-w-md text-lg">
        Adres jest błędny albo produkt zniknął z oferty. Całą kolekcję znajdziesz w katalogu.
      </p>
      <Link href="/katalog" className="przycisk przycisk-glowny">
        Zobacz kolekcję
      </Link>
    </main>
  );
}
