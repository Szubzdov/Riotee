import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { czyAdmin } from "@/konto/admin";

/** Pokazuje zawartość tylko właścicielowi sklepu. U innych nawet nie pobiera danych. */
export function TylkoAdmin({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="text-lg text-szary">Wczytuję panel…</p>}>
      <Sprawdz>{children}</Sprawdz>
    </Suspense>
  );
}

async function Sprawdz({ children }: { children: ReactNode }) {
  if (await czyAdmin()) return children;
  return (
    <>
      <h1 className="font-naglowek text-3xl font-bold md:text-5xl">Panel</h1>
      <p className="mt-4 mb-8 text-lg">Ta strona jest tylko dla właściciela sklepu.</p>
      <Link href="/konto" className="przycisk przycisk-glowny">
        Zaloguj się
      </Link>
    </>
  );
}
