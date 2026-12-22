import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PozycjeZamowienia } from "@/components/zamowienie/PozycjeZamowienia";
import { pokazCene } from "@/data/produkty";
import { pokazNumer } from "@/data/zamowienie";
import { pobierzZamowienie } from "@/db/zamowienia";
import { wysylkaDziala } from "@/emaile/wyslij";

export const metadata: Metadata = {
  title: "Dziękujemy | Riotee",
  robots: { index: false },
};

export default function StronaPodziekowania({ params }: PageProps<"/zamowienie/[id]">) {
  return (
    <main className="mx-auto min-h-[80svh] max-w-3xl px-5 pt-28 pb-16 md:pt-40 md:pb-28">
      <Suspense fallback={<p className="text-lg text-szary">Wczytuję zamówienie…</p>}>
        <Podziekowanie params={params} />
      </Suspense>
    </main>
  );
}

async function Podziekowanie({ params }: Pick<PageProps<"/zamowienie/[id]">, "params">) {
  // Zamówienie czytamy dopiero, gdy ktoś otworzy stronę, a nie przy budowaniu aplikacji.
  await connection();
  const zamowienie = await pobierzZamowienie((await params).id);
  if (!zamowienie) notFound();
  const { numer, email, suma, pozycje } = zamowienie;

  return (
    <>
      <h1 className="font-naglowek text-3xl leading-tight font-bold md:text-5xl">
        Dzięki! Mamy Twoje zamówienie.
      </h1>
      <p className="mt-5 text-lg">
        Numer: <b>{pokazNumer(numer)}</b>
      </p>
      <p className="mt-1 text-lg break-words">
        {wysylkaDziala()
          ? `Potwierdzenie wysyłamy na ${email}.`
          : "Potwierdzenie jest gotowe, ale wysyłka emaili nie jest jeszcze włączona."}
      </p>
      <p className="mt-6 rounded-lg bg-limonka p-5 font-bold text-tlo">
        To zamówienie testowe. Nie pobraliśmy żadnej płatności i nic do Ciebie nie wyślemy.
      </p>

      <section aria-label="Zamówione rzeczy" className="mt-10">
        <PozycjeZamowienia pozycje={pozycje} />
        <p className="flex flex-wrap items-baseline justify-between gap-x-4 border-t-2 border-linia pt-5 font-naglowek text-2xl font-bold">
          <span>Razem</span>
          <span>{pokazCene(suma)}</span>
        </p>
      </section>

      <Link href="/katalog" className="przycisk przycisk-glowny mt-10">
        Wróć do kolekcji
      </Link>
    </>
  );
}
