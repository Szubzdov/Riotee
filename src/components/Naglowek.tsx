import Link from "next/link";
import { Koszyk } from "./Koszyk";
import { Logo } from "./Logo";

export function Naglowek() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-[90rem] items-center justify-between gap-2 px-5 py-5 md:gap-4 md:px-10 max-[359px]:text-sm">
      <Link href="/" className="shrink-0 text-limonka">
        <Logo className="w-14 min-[360px]:w-18 md:w-28" />
      </Link>

      <nav aria-label="Główna" className="flex font-bold md:gap-4">
        <Link href="/katalog" className="px-1 py-3 hover:text-limonka min-[380px]:px-1.5">
          Kolekcja
        </Link>
        <Link href="/edytor" className="px-1 py-3 hover:text-limonka min-[380px]:px-1.5">
          Edytor
        </Link>
      </nav>

      <div className="flex items-center gap-1 md:gap-3">
        <Link
          href="/konto"
          aria-label="Konto"
          className="grid h-11 w-9 shrink-0 place-items-center hover:text-limonka min-[380px]:w-11"
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <circle cx="12" cy="8" r="4.2" />
            <path d="M3.8 21c.7-4.4 4-6.8 8.2-6.8s7.5 2.4 8.2 6.8" strokeLinecap="round" />
          </svg>
        </Link>
        <Koszyk />
      </div>
    </header>
  );
}
