import type { Metadata } from "next";
import { Suspense } from "react";
import { ObslugaNewslettera } from "@/components/ObslugaNewslettera";

export const metadata: Metadata = {
  title: "Potwierdź zapis | Riotee",
  robots: { index: false },
  // Adres zawiera tajny token, więc nie przekazujemy go innym stronom.
  referrer: "no-referrer",
};

export default function Potwierdzenie() {
  return (
    <main className="mx-auto min-h-[70svh] max-w-3xl px-5 pt-28 pb-16 md:pt-40 md:pb-28">
      <Suspense>
        <ObslugaNewslettera akcja="potwierdz" />
      </Suspense>
    </main>
  );
}
