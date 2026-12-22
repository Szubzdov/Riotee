import type { Metadata } from "next";
import { FormularzZamowienia } from "@/components/zamowienie/FormularzZamowienia";

export const metadata: Metadata = {
  title: "Zamówienie | Riotee",
  robots: { index: false },
};

export default function StronaZamowienia() {
  return (
    <main className="mx-auto min-h-[80svh] max-w-[90rem] px-5 pt-28 pb-16 md:px-10 md:pt-40 md:pb-28">
      <h1 className="font-naglowek text-3xl leading-tight font-bold md:text-6xl">Zamówienie</h1>
      <FormularzZamowienia />
    </main>
  );
}
